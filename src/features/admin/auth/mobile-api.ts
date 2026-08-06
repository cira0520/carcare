import { eq } from "drizzle-orm";
import { verifyPassword } from "@/lib/auth/password";
import { getDb } from "@/lib/db/client";
import { platformAdmins } from "@/lib/db/schema/admin";
import { writeAuditLog } from "../audit";
import { ensureBootstrapAdmin } from "./bootstrap";
import { isAdminLoginLocked, recordLoginAttempt } from "./brute-force";
import {
  createPending2faTicket,
  readPending2faTicket,
} from "./pending-2fa";
import {
  createAdminSession,
  destroyAdminSessionToken,
  getAdminByEmail,
  getAdminSessionUserFromToken,
} from "./session";
import { verifyTotp } from "./totp";

export type AdminLoginResult =
  | {
      ok: true;
      token: string;
      adminId: string;
      email: string;
    }
  | {
      ok: false;
      error: string;
      needs2fa?: boolean;
      pending2faTicket?: string;
    };

export type AdminVerify2faResult =
  | { ok: true; token: string; adminId: string; email: string }
  | { ok: false; error: string };

export async function adminApiLogin(
  email: string,
  password: string,
  meta: { ip?: string; userAgent?: string | null },
): Promise<AdminLoginResult> {
  await ensureBootstrapAdmin();
  const normalized = email.trim().toLowerCase();
  const ip = meta.ip || "unknown";
  const lock = await isAdminLoginLocked(normalized, ip);
  if (lock.locked) return { ok: false, error: "rate_limited" };

  const admin = await getAdminByEmail(normalized);
  if (
    !admin ||
    !admin.isActive ||
    !(await verifyPassword(password, admin.passwordHash))
  ) {
    await recordLoginAttempt({ email: normalized, ip, success: false });
    return { ok: false, error: "invalid_credentials" };
  }

  if (admin.totpEnabled && admin.totpSecret) {
    return {
      ok: false,
      error: "needs_2fa",
      needs2fa: true,
      pending2faTicket: createPending2faTicket(admin.id),
    };
  }

  const token = await createAdminSession(admin.id, meta, { setCookie: false });
  const db = await getDb();
  await db
    .update(platformAdmins)
    .set({ lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(platformAdmins.id, admin.id));
  await recordLoginAttempt({ email: normalized, ip, success: true });
  await writeAuditLog({
    adminId: admin.id,
    action: "admin.login_mobile",
    ip: meta.ip,
  });

  return { ok: true, token, adminId: admin.id, email: admin.email };
}

export async function adminApiVerify2fa(
  pending2faTicket: string,
  code: string,
  meta: { ip?: string; userAgent?: string | null },
): Promise<AdminVerify2faResult> {
  const ip = meta.ip || "unknown";
  const adminId = readPending2faTicket(pending2faTicket);
  if (!adminId) return { ok: false, error: "session_expired" };

  const db = await getDb();
  const rows = await db
    .select()
    .from(platformAdmins)
    .where(eq(platformAdmins.id, adminId))
    .limit(1);
  const admin = rows[0];
  if (!admin) return { ok: false, error: "session_expired" };

  const lock = await isAdminLoginLocked(admin.email, ip);
  if (lock.locked) return { ok: false, error: "rate_limited" };

  if (!admin.totpSecret || !verifyTotp(admin.totpSecret, code)) {
    await recordLoginAttempt({
      email: admin.email,
      ip,
      success: false,
    });
    return { ok: false, error: "invalid_2fa" };
  }

  await recordLoginAttempt({ email: admin.email, ip, success: true });
  const token = await createAdminSession(admin.id, meta, { setCookie: false });
  await db
    .update(platformAdmins)
    .set({ lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(platformAdmins.id, admin.id));
  await writeAuditLog({
    adminId: admin.id,
    action: "admin.login_2fa_mobile",
    ip: meta.ip,
  });

  return { ok: true, token, adminId: admin.id, email: admin.email };
}

export async function adminApiLogout(
  token: string | null | undefined,
  meta: { ip?: string },
): Promise<void> {
  if (!token) return;
  const admin = await getAdminSessionUserFromToken(token);
  await destroyAdminSessionToken(token);
  if (admin) {
    await writeAuditLog({
      adminId: admin.id,
      action: "admin.logout_mobile",
      ip: meta.ip,
    });
  }
}
