import { and, eq, gte, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformAdminLoginAttempts } from "@/lib/db/schema/admin";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;

export async function recordLoginAttempt(input: {
  email: string;
  ip: string;
  success: boolean;
}) {
  const db = await getDb();
  await db.insert(platformAdminLoginAttempts).values({
    email: input.email.trim().toLowerCase(),
    ip: input.ip,
    success: input.success,
  });
}

export async function isAdminLoginLocked(
  email: string,
  ip: string,
): Promise<{ locked: boolean; retryAfterSec: number }> {
  const db = await getDb();
  const since = new Date(Date.now() - WINDOW_MS);
  const normalized = email.trim().toLowerCase();

  const [byEmail] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(platformAdminLoginAttempts)
    .where(
      and(
        eq(platformAdminLoginAttempts.email, normalized),
        eq(platformAdminLoginAttempts.success, false),
        gte(platformAdminLoginAttempts.createdAt, since),
      ),
    );

  const [byIp] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(platformAdminLoginAttempts)
    .where(
      and(
        eq(platformAdminLoginAttempts.ip, ip),
        eq(platformAdminLoginAttempts.success, false),
        gte(platformAdminLoginAttempts.createdAt, since),
      ),
    );

  const failures = Math.max(byEmail?.count ?? 0, byIp?.count ?? 0);
  if (failures >= MAX_FAILURES) {
    return { locked: true, retryAfterSec: Math.ceil(WINDOW_MS / 1000) };
  }
  return { locked: false, retryAfterSec: 0 };
}
