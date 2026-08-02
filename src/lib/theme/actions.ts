"use server";

import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import {
  THEME_COOKIE,
  isTheme,
  themeCookieOptions,
  type Theme,
} from "./cookies";

export async function setThemeAction(theme: Theme): Promise<{ ok: boolean }> {
  if (!isTheme(theme)) return { ok: false };

  const cookieStore = await cookies();
  cookieStore.set(THEME_COOKIE, theme, themeCookieOptions());

  const user = await getSessionUser();
  if (user) {
    try {
      const db = await getDb();
      await db
        .update(users)
        .set({ theme, updatedAt: new Date() })
        .where(eq(users.id, user.id));
    } catch {
      // Cookie still applied even if DB write fails
    }
  }

  return { ok: true };
}
