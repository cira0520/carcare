"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { hashPassword, verifyPassword } from "./password";
import {
  createSession,
  destroySession,
  getSessionUser,
} from "./session";
import {
  loginSchema,
  profileSchema,
  registerSchema,
} from "./validators";
import {
  THEME_COOKIE,
  themeCookieOptions,
} from "@/lib/theme/cookies";
import { cookies, headers } from "next/headers";
import { rateLimit, clientIpFromHeaders } from "@/lib/security/rate-limit";

/** Site is dark-only — keep cookie in sync so old light values cannot resurface. */
async function applyDarkThemeCookie() {
  const cookieStore = await cookies();
  cookieStore.set(THEME_COOKIE, "dark", themeCookieOptions());
}

export type AuthActionState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

function mapZodErrors(error: {
  flatten: () => { fieldErrors: Record<string, string[] | undefined> };
}): AuthActionState {
  const flat = error.flatten().fieldErrors;
  const fieldErrors: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(flat)) {
    if (value?.length) fieldErrors[key] = value;
  }
  return { ok: false, error: "validation", fieldErrors };
}

/** Only allow same-origin relative paths (open-redirect safe). */
function safeNextPath(raw: FormDataEntryValue | null, locale: string): string {
  const value = String(raw || "").trim();
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("://")) {
    return `/${locale}/app`;
  }
  if (value.startsWith(`/${locale}/`) || value === `/${locale}`) {
    return value;
  }
  return `/${locale}${value.startsWith("/") ? value : `/${value}`}`;
}

export async function registerAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const hdrs = await headers();
  const ip = clientIpFromHeaders(hdrs);
  const limited = rateLimit(`auth:register:${ip}`, 8, 15 * 60_000);
  if (!limited.ok) {
    return { ok: false, error: "rate_limited" };
  }

  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    locale: formData.get("locale"),
    name: formData.get("name") || undefined,
  });

  if (!parsed.success) {
    return mapZodErrors(parsed.error);
  }

  const { email, password, locale, name } = parsed.data;
  const normalizedEmail = email.toLowerCase();
  const intent = String(formData.get("intent") || "driver");
  const nextRaw =
    formData.get("next") ||
    (intent === "workshop" ? "/workshop/onboarding" : "/app");

  try {
    const db = await getDb();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existing[0]) {
      return { ok: false, error: "email_taken" };
    }

    const passwordHash = await hashPassword(password);
    const inserted = await db
      .insert(users)
      .values({
        email: normalizedEmail,
        passwordHash,
        locale,
        name: name || null,
        theme: "dark",
      })
      .returning({ id: users.id, locale: users.locale });

    const user = inserted[0];
    if (!user) {
      return { ok: false, error: "server" };
    }

    await createSession(user.id);
    await applyDarkThemeCookie();
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      typeof (error as { digest?: string }).digest === "string" &&
      (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
    return { ok: false, error: "server" };
  }

  redirect(safeNextPath(nextRaw, locale));
}

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const hdrs = await headers();
  const ip = clientIpFromHeaders(hdrs);
  const limited = rateLimit(`auth:login:${ip}`, 20, 15 * 60_000);
  if (!limited.ok) {
    return { ok: false, error: "rate_limited" };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return mapZodErrors(parsed.error);
  }

  const normalizedEmail = parsed.data.email.toLowerCase();

  try {
    const db = await getDb();
    const found = await db
      .select({
        id: users.id,
        email: users.email,
        passwordHash: users.passwordHash,
        locale: users.locale,
        theme: users.theme,
        status: users.status,
        deletedAt: users.deletedAt,
      })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    const user = found[0];
    if (!user) {
      return { ok: false, error: "invalid_credentials" };
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return { ok: false, error: "invalid_credentials" };
    }

    if (user.deletedAt || user.status !== "active") {
      return { ok: false, error: "invalid_credentials" };
    }

    await createSession(user.id);
    await applyDarkThemeCookie();
    redirect(safeNextPath(formData.get("next"), user.locale));
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      typeof (error as { digest?: string }).digest === "string" &&
      (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
    console.error("[auth:login]", error);
    return { ok: false, error: "server" };
  }
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}

/** Clear web session without redirect — safe to call from the login page. */
export async function clearWebSessionAction(): Promise<{ ok: true }> {
  await destroySession();
  return { ok: true };
}

export async function updateProfileAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return { ok: false, error: "unauthorized" };
  }

  const flag = (name: string) => {
    const raw = formData.get(name);
    return raw === "on" || raw === "true" || raw === "1";
  };

  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    locale: formData.get("locale"),
    phone: formData.get("phone") || "",
    preferredReminderChannel:
      formData.get("preferredReminderChannel") || "email",
    notifyEmail: flag("notifyEmail"),
    notifyWhatsapp: flag("notifyWhatsapp"),
    notifyViber: flag("notifyViber"),
  });

  if (!parsed.success) {
    return mapZodErrors(parsed.error);
  }

  const name = parsed.data.name?.trim() ? parsed.data.name.trim() : null;
  const locale = parsed.data.locale;
  const phone = parsed.data.phone?.trim() ? parsed.data.phone.trim() : null;

  try {
    const db = await getDb();
    try {
      await db
        .update(users)
        .set({
          name,
          locale,
          theme: "dark",
          phone,
          preferredReminderChannel: parsed.data.preferredReminderChannel,
          notifyEmail: parsed.data.notifyEmail,
          notifyWhatsapp: parsed.data.notifyWhatsapp,
          notifyViber: parsed.data.notifyViber,
          updatedAt: new Date(),
        })
        .where(eq(users.id, sessionUser.id));
    } catch {
      // Schema without reminder-channel columns — save core profile only.
      await db
        .update(users)
        .set({
          name,
          locale,
          theme: "dark",
          updatedAt: new Date(),
        })
        .where(eq(users.id, sessionUser.id));
    }
    await applyDarkThemeCookie();
  } catch {
    return { ok: false, error: "server" };
  }

  if (locale !== sessionUser.locale) {
    redirect(`/${locale}/app/profile`);
  }

  return { ok: true };
}
