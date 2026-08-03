import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users, vehicles, vehicleDocuments } from "@/lib/db/schema";
import { type PlanEntitlements } from "./plans";
import { resolveUserPlanEntitlements } from "./plan-catalog";
import type { UserPlan } from "@/lib/db/schema/users";
import {
  effectiveUserPlan,
  expireDueManualPlans,
} from "./plan-membership";

export async function getUserPlanRow(userId: string): Promise<{
  plan: UserPlan;
  entitlements: PlanEntitlements;
  stripeSubscriptionStatus: string | null;
  planExpiresAt: Date | null;
  planSource: string | null;
}> {
  const db = await getDb();
  const rows = await db
    .select({
      plan: users.plan,
      planExpiresAt: users.planExpiresAt,
      planSource: users.planSource,
      stripeSubscriptionStatus: users.stripeSubscriptionStatus,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const stored = rows[0] ?? {
    plan: "free",
    planExpiresAt: null,
    planSource: null,
    stripeSubscriptionStatus: null,
  };

  let plan = effectiveUserPlan(stored);
  if (
    plan === "free" &&
    stored.plan &&
    stored.plan !== "free" &&
    stored.planExpiresAt
  ) {
    await expireDueManualPlans();
  }

  return {
    plan,
    entitlements: await resolveUserPlanEntitlements(plan),
    stripeSubscriptionStatus: stored.stripeSubscriptionStatus ?? null,
    planExpiresAt: plan === "free" ? null : (stored.planExpiresAt ?? null),
    planSource: stored.planSource ?? null,
  };
}

export async function countActiveVehicles(userId: string): Promise<number> {
  const db = await getDb();
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(vehicles)
    .where(and(eq(vehicles.userId, userId), isNull(vehicles.archivedAt)));
  return Number(rows[0]?.count ?? 0);
}

export async function assertCanCreateVehicle(userId: string): Promise<void> {
  const { entitlements } = await getUserPlanRow(userId);
  const count = await countActiveVehicles(userId);
  if (count >= entitlements.maxVehicles) {
    throw new Error("PLAN_LIMIT_VEHICLES");
  }
}

export async function sumDocumentBytesForUser(userId: string): Promise<number> {
  const db = await getDb();
  const userVehicles = await db
    .select({ id: vehicles.id })
    .from(vehicles)
    .where(eq(vehicles.userId, userId));
  if (userVehicles.length === 0) return 0;

  const ids = userVehicles.map((v: { id: string }) => v.id);
  const rows = await db
    .select({
      total: sql<number>`coalesce(sum(${vehicleDocuments.sizeBytes}), 0)::bigint`,
    })
    .from(vehicleDocuments)
    .where(inArray(vehicleDocuments.vehicleId, ids));

  return Number(rows[0]?.total ?? 0);
}

export async function assertCanUploadDocument(
  userId: string,
  additionalBytes: number,
): Promise<void> {
  const { entitlements } = await getUserPlanRow(userId);
  const used = await sumDocumentBytesForUser(userId);
  if (used + additionalBytes > entitlements.storageBytes) {
    throw new Error("PLAN_LIMIT_STORAGE");
  }
}

export async function assertCanExportPdf(userId: string): Promise<void> {
  const { entitlements } = await getUserPlanRow(userId);
  if (!entitlements.pdfReports) {
    throw new Error("PLAN_LIMIT_PDF");
  }
}
