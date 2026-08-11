import { and, eq, isNotNull, lte, ne, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users, type UserPlan } from "@/lib/db/schema/users";
import { normalizeUserPlan } from "@/features/billing/plans";

export type PlanSource = "free" | "manual" | "nowpayments" | "lemon" | "stripe" | "lemonsqueezy" | "fastspring";

export type PlanMembershipRow = {
  plan: string | null;
  planExpiresAt: Date | null;
  planSource: string | null;
};

function isTimeBoxedSource(source: string | null | undefined): boolean {
  return (
    source === "manual" ||
    source === "nowpayments" ||
    source == null ||
    source === ""
  );
}

/** Add calendar months (handles month-end safely enough for membership). */
export function addMonths(from: Date, months: number): Date {
  const d = new Date(from.getTime());
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + months);
  // If month rolled (e.g. Jan 31 → Mar 3), clamp to last day of target month.
  if (d.getUTCDate() < day) {
    d.setUTCDate(0);
  }
  return d;
}

export function isPlanExpired(expiresAt: Date | null | undefined): boolean {
  if (!expiresAt) return false;
  return expiresAt.getTime() <= Date.now();
}

/**
 * Effective plan for entitlements.
 * Time-boxed memberships (manual / NOWPayments) with past planExpiresAt act as free.
 * Card providers trust the column (webhook keeps it in sync).
 */
export function effectiveUserPlan(row: PlanMembershipRow): UserPlan {
  const plan = normalizeUserPlan(row.plan);
  if (plan === "free") return "free";

  const source = row.planSource;
  if (
    source === "lemon" ||
    source === "stripe" ||
    source === "lemonsqueezy" ||
    source === "fastspring"
  ) {
    return plan;
  }

  if (row.planExpiresAt && isPlanExpired(row.planExpiresAt)) {
    return "free";
  }

  return plan;
}

export async function activateManualMembership(input: {
  userId: string;
  plan: Exclude<UserPlan, "free">;
  months?: number;
  /** When true, extend from current expiry if still active; else from now. */
  extend?: boolean;
  /** Defaults to manual; NOWPayments IPN uses nowpayments. */
  source?: "manual" | "nowpayments";
}): Promise<{ plan: UserPlan; planExpiresAt: Date }> {
  const months = Math.min(24, Math.max(1, Math.floor(input.months ?? 1)));
  const source = input.source ?? "manual";
  const db = await getDb();

  const rows = await db
    .select({
      plan: users.plan,
      planExpiresAt: users.planExpiresAt,
      planSource: users.planSource,
    })
    .from(users)
    .where(eq(users.id, input.userId))
    .limit(1);

  const current = rows[0];
  if (!current) throw new Error("not_found");

  const now = new Date();
  let base = now;
  if (
    input.extend !== false &&
    isTimeBoxedSource(current.planSource) &&
    current.planExpiresAt &&
    !isPlanExpired(current.planExpiresAt) &&
    normalizeUserPlan(current.plan) !== "free"
  ) {
    base = current.planExpiresAt;
  }

  const planExpiresAt = addMonths(base, months);

  await db
    .update(users)
    .set({
      plan: input.plan,
      planExpiresAt,
      planSource: source,
      updatedAt: now,
    })
    .where(eq(users.id, input.userId));

  return { plan: input.plan, planExpiresAt };
}

export async function clearManualMembership(userId: string): Promise<void> {
  const db = await getDb();
  await db
    .update(users)
    .set({
      plan: "free",
      planExpiresAt: null,
      planSource: "free",
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

/**
 * Downgrade expired manual memberships to free.
 * Safe to run frequently via cron.
 */
export async function expireDueManualPlans(): Promise<{ expired: number }> {
  const db = await getDb();
  const now = new Date();

  const result = await db
    .update(users)
    .set({
      plan: "free",
      planExpiresAt: null,
      planSource: "free",
      updatedAt: now,
    })
    .where(
      and(
        ne(users.plan, "free"),
        or(
          eq(users.planSource, "manual"),
          eq(users.planSource, "nowpayments"),
          sql`${users.planSource} is null`,
        ),
        isNotNull(users.planExpiresAt),
        lte(users.planExpiresAt, now),
      ),
    )
    .returning({ id: users.id });

  return { expired: result.length };
}
