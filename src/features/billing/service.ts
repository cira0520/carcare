import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users, type UserPlan } from "@/lib/db/schema";
import { normalizeUserPlan } from "@/features/billing/plans";
import { resolveUserPlanEntitlements } from "@/features/billing/plan-catalog";
import {
  countActiveVehicles,
  sumDocumentBytesForUser,
} from "@/features/billing/entitlements";

export type BillingSummary = {
  plan: UserPlan;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  stripeSubscriptionStatus: string | null;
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
      stripeCustomerId: users.stripeCustomerId,
      stripeSubscriptionId: users.stripeSubscriptionId,
      stripeSubscriptionStatus: users.stripeSubscriptionStatus,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const plan = normalizeUserPlan(rows[0]?.plan);
  const entitlements = await resolveUserPlanEntitlements(plan);
  const [vehicleCount, storageUsedBytes] = await Promise.all([
    countActiveVehicles(userId),
    sumDocumentBytesForUser(userId),
  ]);

  return {
    plan,
    stripeCustomerId: rows[0]?.stripeCustomerId ?? null,
    stripeSubscriptionId: rows[0]?.stripeSubscriptionId ?? null,
    stripeSubscriptionStatus: rows[0]?.stripeSubscriptionStatus ?? null,
    vehicleCount,
    maxVehicles: entitlements.maxVehicles,
    storageUsedBytes,
    storageLimitBytes: entitlements.storageBytes,
    priceEur: entitlements.priceEur,
    pdfReports: entitlements.pdfReports,
  };
}
