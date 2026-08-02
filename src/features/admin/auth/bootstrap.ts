import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformAdmins } from "@/lib/db/schema/admin";
import { hashPassword } from "@/lib/auth/password";

/**
 * Creates the first super admin from env when the table is empty.
 * ADMIN_BOOTSTRAP_EMAIL + ADMIN_BOOTSTRAP_PASSWORD
 */
export async function ensureBootstrapAdmin(): Promise<boolean> {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!email || !password || password.length < 10) return false;

  const db = await getDb();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(platformAdmins);
  if ((row?.count ?? 0) > 0) return false;

  await db.insert(platformAdmins).values({
    email,
    passwordHash: await hashPassword(password),
    name: "Super Admin",
    role: "super_admin",
    totpEnabled: false,
    isActive: true,
  });
  return true;
}
