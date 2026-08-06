import { createHash, randomBytes } from "crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { getDb } from "@/lib/db/client";
import {
  platformAdminSessions,
  platformAdmins,
  type PlatformAdmin,
} from "@/lib/db/schema/admin";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_DAYS,
  adminSessionCookieOptions,
} from "./cookies";
import { clientIpFromHeaders } from "@/lib/security/rate-limit";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export type AdminSessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  totpEnabled: boolean;
};

export async function createAdminSession(
  adminId: string,
  meta?: { ip?: string; userAgent?: string | null },
  options?: { setCookie?: boolean },
): Promise<string> {
  const db = await getDb();
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(
    Date.now() + ADMIN_SESSION_DAYS * 24 * 60 * 60 * 1000,
  );
  await db.insert(platformAdminSessions).values({
    adminId,
    tokenHash: hashToken(token),
    ip: meta?.ip ?? null,
    userAgent: meta?.userAgent ?? null,
    expiresAt,
  });

  if (options?.setCookie !== false) {
    const store = await cookies();
    store.set(
      ADMIN_SESSION_COOKIE,
      token,
      adminSessionCookieOptions(ADMIN_SESSION_DAYS * 24 * 60 * 60),
    );
  }
  return token;
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  if (token) {
    await destroyAdminSessionToken(token);
  }
  store.delete(ADMIN_SESSION_COOKIE);
}

export async function destroyAdminSessionToken(
  token: string | null | undefined,
): Promise<void> {
  if (!token?.trim()) return;
  const db = await getDb();
  await db
    .update(platformAdminSessions)
    .set({ revokedAt: new Date() })
    .where(eq(platformAdminSessions.tokenHash, hashToken(token)));
}

export async function revokeAllAdminSessions(adminId: string): Promise<number> {
  const db = await getDb();
  const result = await db
    .update(platformAdminSessions)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(platformAdminSessions.adminId, adminId),
        isNull(platformAdminSessions.revokedAt),
      ),
    );
  void result;
  const store = await cookies();
  store.delete(ADMIN_SESSION_COOKIE);
  return 1;
}

export async function getAdminSessionUserFromToken(
  token: string | null | undefined,
): Promise<AdminSessionUser | null> {
  if (!token?.trim()) return null;

  const db = await getDb();
  const rows = await db
    .select({
      id: platformAdmins.id,
      email: platformAdmins.email,
      name: platformAdmins.name,
      role: platformAdmins.role,
      totpEnabled: platformAdmins.totpEnabled,
      isActive: platformAdmins.isActive,
      expiresAt: platformAdminSessions.expiresAt,
      revokedAt: platformAdminSessions.revokedAt,
    })
    .from(platformAdminSessions)
    .innerJoin(
      platformAdmins,
      eq(platformAdminSessions.adminId, platformAdmins.id),
    )
    .where(
      and(
        eq(platformAdminSessions.tokenHash, hashToken(token)),
        gt(platformAdminSessions.expiresAt, new Date()),
        isNull(platformAdminSessions.revokedAt),
      ),
    )
    .limit(1);

  const row = rows[0];
  if (!row || !row.isActive) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    totpEnabled: row.totpEnabled,
  };
}

export async function getAdminSessionUser(): Promise<AdminSessionUser | null> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  return getAdminSessionUserFromToken(token);
}

export async function requireAdmin(): Promise<AdminSessionUser> {
  const admin = await getAdminSessionUser();
  if (!admin) throw new Error("unauthorized");
  return admin;
}

export async function getAdminByEmail(
  email: string,
): Promise<PlatformAdmin | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(platformAdmins)
    .where(eq(platformAdmins.email, email.trim().toLowerCase()))
    .limit(1);
  return rows[0] ?? null;
}

export async function requestMeta() {
  const hdrs = await headers();
  return {
    ip: clientIpFromHeaders(hdrs),
    userAgent: hdrs.get("user-agent"),
  };
}
