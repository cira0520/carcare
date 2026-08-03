import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users, type UserPlan } from "@/lib/db/schema";
import { resolveUserPlanEntitlements } from "@/features/billing/plan-catalog";
import {
  countActiveVehicles,
  sumDocumentBytesForUser,
} from "@/features/billing/entitlements";
import { effectiveUserPlan } from "@/features/billing/plan-membership";

export type BillingSummary = {
  plan: UserPlan;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  stripeSubscriptionStatus: string | null;
  planExpiresAt: Date | null;
  planSource: string | null;
  vehicleCount: number;
  maxVehicles: number;
  storageUsedBytes: number;
  storageLimitBytes: number;
  priceEur: number | null;
  pdfReports: boolean;
};

export async function getBillingSummary(
  userId: string,
): Promise<BillingSummary> {
  const db = await getDb();
  const rows = await db
    .select({
      plan: users.plan,
      planExpiresAt: users.planExpiresAt,
      planSource: users.planSource,
      stripeCustomerId: users.stripeCustomerId,
      stripeSubscriptionId: users.stripeSubscriptionId,
      stripeSubscriptionStatus: users.stripeSubscriptionStatus,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const stored = rows[0];
  const plan = effectiveUserPlan(
    stored ?? { plan: "free", planExpiresAt: null, planSource: null },
  );
  const entitlements = await resolveUserPlanEntitlements(plan);
  const [vehicleCount, storageUsedBytes] = await Promise.all([
    countActiveVehicles(userId),
    sumDocumentBytesForUser(userId),
  ]);

  return {
    plan,
    stripeCustomerId: stored?.stripeCustomerId ?? null,
    stripeSubscriptionId: stored?.stripeSubscriptionId ?? null,
    stripeSubscriptionStatus: stored?.stripeSubscriptionStatus ?? null,
    planExpiresAt:
      plan !== "free" && stored?.planSource === "manual"
        ? (stored.planExpiresAt ?? null)
        : null,
    planSource: stored?.planSource ?? null,
    vehicleCount,
    maxVehicles: entitlements.maxVehicles,
    storageUsedBytes,
    storageLimitBytes: entitlements.storageBytes,
    priceEur: entitlements.priceEur,
    pdfReports: entitlements.pdfReports,
  };
}
