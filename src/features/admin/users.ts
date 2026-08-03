import { and, desc, eq, ilike, isNull, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { hashPassword } from "@/lib/auth/password";
import { users, type UserPlan } from "@/lib/db/schema/users";
import { sessions } from "@/lib/db/schema/sessions";
import { writeAuditLog } from "./audit";

export type UserListFilters = {
  q?: string;
  plan?: string;
  status?: string;
  country?: string;
  page?: number;
  pageSize?: number;
};

export async function listUsers(filters: UserListFilters = {}) {
  const db = await getDb();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(10, filters.pageSize ?? 25));
  const offset = (page - 1) * pageSize;

  const conditions = [isNull(users.deletedAt)];
  if (filters.q?.trim()) {
    const q = `%${filters.q.trim()}%`;
    conditions.push(
      or(ilike(users.email, q), ilike(users.name, q))!,
    );
  }
  if (filters.plan) conditions.push(eq(users.plan, filters.plan));
  if (filters.status) conditions.push(eq(users.status, filters.status));
  if (filters.country) conditions.push(eq(users.country, filters.country));

  const where = and(...conditions);

  const [totalRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(where);

  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      country: users.country,
      plan: users.plan,
      status: users.status,
      locale: users.locale,
      createdAt: users.createdAt,
      lastActiveAt: users.lastActiveAt,
      stripeSubscriptionStatus: users.stripeSubscriptionStatus,
    })
    .from(users)
    .where(where)
    .orderBy(desc(users.createdAt))
    .limit(pageSize)
    .offset(offset);

  return {
    rows,
    total: totalRow?.count ?? 0,
    page,
    pageSize,
  };
}

export async function getUserAdminDetail(userId: string) {
  const db = await getDb();
  // Project columns only — avoid 0016 reminder prefs that may be missing on older DBs.
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      country: users.country,
      plan: users.plan,
      planExpiresAt: users.planExpiresAt,
      planSource: users.planSource,
      status: users.status,
      locale: users.locale,
      deletedAt: users.deletedAt,
      createdAt: users.createdAt,
      lastActiveAt: users.lastActiveAt,
      stripeSubscriptionStatus: users.stripeSubscriptionStatus,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return rows[0] ?? null;
}

export async function updateUserAdmin(
  adminId: string,
  userId: string,
  patch: {
    name?: string | null;
    plan?: UserPlan;
    status?: string;
    country?: string | null;
  },
  ip?: string,
) {
  const db = await getDb();
  const before = await getUserAdminDetail(userId);
  if (!before) throw new Error("not_found");

  const planPatch =
    patch.plan !== undefined
      ? patch.plan === "free"
        ? {
            plan: "free" as const,
            planExpiresAt: null,
            planSource: "free" as const,
          }
        : {
            plan: patch.plan,
            planExpiresAt: null,
            planSource: "manual" as const,
          }
      : {};

  await db
    .update(users)
    .set({
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...planPatch,
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.country !== undefined ? { country: patch.country } : {}),
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));

  await writeAuditLog({
    adminId,
    action: "user.update",
    entityType: "user",
    entityId: userId,
    meta: {
      before: {
        plan: before.plan,
        status: before.status,
        planExpiresAt: before.planExpiresAt,
      },
      patch,
    },
    ip,
  });
}

export async function activateUserMembershipAdmin(
  adminId: string,
  userId: string,
  plan: Exclude<UserPlan, "free">,
  months: number,
  ip?: string,
) {
  const before = await getUserAdminDetail(userId);
  if (!before) throw new Error("not_found");

  const { activateManualMembership } = await import(
    "@/features/billing/plan-membership"
  );
  const result = await activateManualMembership({
    userId,
    plan,
    months,
    extend: true,
  });

  await writeAuditLog({
    adminId,
    action: "user.activate_membership",
    entityType: "user",
    entityId: userId,
    meta: {
      before: {
        plan: before.plan,
        planExpiresAt: before.planExpiresAt,
      },
      plan: result.plan,
      planExpiresAt: result.planExpiresAt.toISOString(),
      months,
    },
    ip,
  });

  return result;
}

export async function resetUserPasswordAdmin(
  adminId: string,
  userId: string,
  newPassword: string,
  ip?: string,
) {
  const db = await getDb();
  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(newPassword),
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
  await db.delete(sessions).where(eq(sessions.userId, userId));
  await writeAuditLog({
    adminId,
    action: "user.reset_password",
    entityType: "user",
    entityId: userId,
    ip,
  });
}

export async function softDeleteUserAdmin(
  adminId: string,
  userId: string,
  ip?: string,
) {
  const db = await getDb();
  await db
    .update(users)
    .set({
      status: "deleted",
      deletedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
  await db.delete(sessions).where(eq(sessions.userId, userId));
  await writeAuditLog({
    adminId,
    action: "user.delete",
    entityType: "user",
    entityId: userId,
    ip,
  });
}

export async function exportUsersCsv(): Promise<string> {
  const db = await getDb();
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      country: users.country,
      plan: users.plan,
      status: users.status,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(isNull(users.deletedAt))
    .orderBy(desc(users.createdAt))
    .limit(10_000);

  const header = "id,email,name,country,plan,status,created_at";
  const lines = rows.map(
    (r: {
      id: string;
      email: string;
      name: string | null;
      country: string | null;
      plan: string;
      status: string;
      createdAt: Date | null;
    }) =>
      [
        r.id,
        r.email,
        JSON.stringify(r.name ?? ""),
        r.country ?? "",
        r.plan,
        r.status,
        r.createdAt?.toISOString() ?? "",
      ].join(","),
  );
  return [header, ...lines].join("\n");
}
