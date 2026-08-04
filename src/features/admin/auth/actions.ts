"use server";

import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { platformAdmins } from "@/lib/db/schema/admin";
import { users } from "@/lib/db/schema/users";
import { writeAuditLog } from "../audit";
import { can } from "../rbac";
import { ensureBootstrapAdmin } from "./bootstrap";
import { isAdminLoginLocked, recordLoginAttempt } from "./brute-force";
import {
  createPending2faTicket,
  readPending2faTicket,
} from "./pending-2fa";
import {
  ADMIN_IMPERSONATE_COOKIE,
  ADMIN_PENDING_2FA_COOKIE,
  adminSessionCookieOptions,
} from "./cookies";
import {
  createAdminSession,
  destroyAdminSession,
  getAdminByEmail,
  getAdminSessionUser,
  requestMeta,
  revokeAllAdminSessions,
} from "./session";
import { generateTotpSecret, totpUri, verifyTotp } from "./totp";

export type AdminActionState = {
  ok: boolean;
  error?: string;
  needs2fa?: boolean;
  totpSetupUri?: string;
  totpSecret?: string;
};

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  locale: z.string().default("en"),
});

export async function adminLoginAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await ensureBootstrapAdmin();
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    locale: formData.get("locale") || "en",
  });
  if (!parsed.success) return { ok: false, error: "validation" };

  const meta = await requestMeta();
  const email = parsed.data.email.trim().toLowerCase();
  const lock = await isAdminLoginLocked(email, meta.ip);
  if (lock.locked) return { ok: false, error: "rate_limited" };

  const admin = await getAdminByEmail(email);
  if (
    !admin ||
    !admin.isActive ||
    !(await verifyPassword(parsed.data.password, admin.passwordHash))
  ) {
    await recordLoginAttempt({ email, ip: meta.ip, success: false });
    return { ok: false, error: "invalid_credentials" };
  }

  if (admin.totpEnabled && admin.totpSecret) {
    const store = await cookies();
    store.set(
      ADMIN_PENDING_2FA_COOKIE,
      createPending2faTicket(admin.id),
      adminSessionCookieOptions(10 * 60),
    );
    // Login is not complete until TOTP passes — do not clear failure counters.
    return { ok: false, needs2fa: true };
  }

  await createAdminSession(admin.id, meta);
  const db = await getDb();
  await db
    .update(platformAdmins)
    .set({ lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(platformAdmins.id, admin.id));
  await recordLoginAttempt({ email, ip: meta.ip, success: true });
  await writeAuditLog({
    adminId: admin.id,
    action: "admin.login",
    ip: meta.ip,
  });
  redirect(`/${parsed.data.locale}/admin`);
}

export async function adminVerify2faAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const code = String(formData.get("code") || "");
  const locale = String(formData.get("locale") || "en");
  const store = await cookies();
  const adminId = readPending2faTicket(
    store.get(ADMIN_PENDING_2FA_COOKIE)?.value,
  );
  if (!adminId) return { ok: false, error: "session_expired" };

  const meta = await requestMeta();
  const db = await getDb();
  const rows = await db
    .select()
    .from(platformAdmins)
    .where(eq(platformAdmins.id, adminId))
    .limit(1);
  const admin = rows[0];
  if (!admin) return { ok: false, error: "session_expired" };

  // Without this, a stolen pending ticket allows unlimited 6-digit guesses.
  const lock = await isAdminLoginLocked(admin.email, meta.ip);
  if (lock.locked) {
    store.delete(ADMIN_PENDING_2FA_COOKIE);
    return { ok: false, error: "rate_limited" };
  }

  if (!admin.totpSecret || !verifyTotp(admin.totpSecret, code)) {
    await recordLoginAttempt({
      email: admin.email,
      ip: meta.ip,
      success: false,
    });
    return { ok: false, error: "invalid_2fa" };
  }

  store.delete(ADMIN_PENDING_2FA_COOKIE);
  await recordLoginAttempt({ email: admin.email, ip: meta.ip, success: true });
  await createAdminSession(admin.id, meta);
  await db
    .update(platformAdmins)
    .set({ lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(platformAdmins.id, admin.id));
  await writeAuditLog({
    adminId: admin.id,
    action: "admin.login_2fa",
    ip: meta.ip,
  });
  redirect(`/${locale}/admin`);
}

export async function adminLogoutAction(locale: string) {
  const admin = await getAdminSessionUser();
  const meta = await requestMeta();
  await destroyAdminSession();
  if (admin) {
    await writeAuditLog({
      adminId: admin.id,
      action: "admin.logout",
      ip: meta.ip,
    });
  }
  redirect(`/${locale}/admin/login`);
}

export async function adminLogoutFormAction(formData: FormData) {
  const locale = String(formData.get("locale") || "en");
  await adminLogoutAction(locale);
}

export async function adminLogoutAllAction(locale: string) {
  const admin = await getAdminSessionUser();
  if (!admin) redirect(`/${locale}/admin/login`);
  const meta = await requestMeta();
  await revokeAllAdminSessions(admin.id);
  await writeAuditLog({
    adminId: admin.id,
    action: "admin.logout_all",
    ip: meta.ip,
  });
  redirect(`/${locale}/admin/login`);
}

export async function adminLogoutAllFormAction(formData: FormData) {
  const locale = String(formData.get("locale") || "en");
  await adminLogoutAllAction(locale);
}

export async function adminEnable2faStartAction(): Promise<AdminActionState> {
  const admin = await getAdminSessionUser();
  if (!admin) return { ok: false, error: "unauthorized" };
  const secret = generateTotpSecret();
  const db = await getDb();
  await db
    .update(platformAdmins)
    .set({ totpSecret: secret, totpEnabled: false, updatedAt: new Date() })
    .where(eq(platformAdmins.id, admin.id));
  return {
    ok: true,
    totpSecret: secret,
    totpSetupUri: totpUri(secret, admin.email),
  };
}

export async function adminEnable2faConfirmAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await getAdminSessionUser();
  if (!admin) return { ok: false, error: "unauthorized" };
  const code = String(formData.get("code") || "");
  const db = await getDb();
  const rows = await db
    .select()
    .from(platformAdmins)
    .where(eq(platformAdmins.id, admin.id))
    .limit(1);
  const row = rows[0];
  if (!row?.totpSecret || !verifyTotp(row.totpSecret, code)) {
    return { ok: false, error: "invalid_2fa" };
  }
  await db
    .update(platformAdmins)
    .set({ totpEnabled: true, updatedAt: new Date() })
    .where(eq(platformAdmins.id, admin.id));
  const meta = await requestMeta();
  await writeAuditLog({
    adminId: admin.id,
    action: "admin.2fa_enabled",
    ip: meta.ip,
  });
  return { ok: true };
}

export async function adminImpersonateAction(userId: string, locale: string) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "users:impersonate")) {
    redirect(`/${locale}/admin/login`);
  }
  const db = await getDb();
  const rows = await db
    .select({
      id: users.id,
      locale: users.locale,
      deletedAt: users.deletedAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  const user = rows[0];
  if (!user || user.deletedAt) {
    redirect(`/${locale}/admin/users`);
  }
  await createSession(user.id);
  const store = await cookies();
  store.set(
    ADMIN_IMPERSONATE_COOKIE,
    admin.id,
    adminSessionCookieOptions(60 * 60),
  );
  const meta = await requestMeta();
  await writeAuditLog({
    adminId: admin.id,
    action: "user.impersonate",
    entityType: "user",
    entityId: userId,
    ip: meta.ip,
  });
  redirect(`/${user.locale || locale}/app`);
}

export async function adminImpersonateFormAction(formData: FormData) {
  const userId = String(formData.get("userId") || "");
  const locale = String(formData.get("locale") || "en");
  await adminImpersonateAction(userId, locale);
}

export async function adminStopImpersonateAction(locale: string) {
  const store = await cookies();
  store.delete(ADMIN_IMPERSONATE_COOKIE);
  // Destroy user session only — keep admin session
  const { destroySession } = await import("@/lib/auth/session");
  await destroySession();
  redirect(`/${locale}/admin/users`);
}

export async function hashAdminPassword(password: string) {
  return hashPassword(password);
}
