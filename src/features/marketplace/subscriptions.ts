import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  marketplacePayments,
  marketplaceSubscriptions,
} from "@/lib/db/schema";
import { getUserPlanRow } from "@/features/billing/entitlements";

/**
 * Mirror the user's B2C plan into marketplace_subscriptions for reporting /
 * dealer entitlement audits. Does not charge — Stripe remains source of truth.
 */
export async function syncMarketplaceSubscription(userId: string) {
  const { plan, entitlements, stripeSubscriptionStatus } =
    await getUserPlanRow(userId);
  const db = await getDb();
  const existing = (
    await db
      .select()
      .from(marketplaceSubscriptions)
      .where(
        and(
          eq(marketplaceSubscriptions.userId, userId),
          eq(marketplaceSubscriptions.status, "active"),
        ),
      )
      .limit(1)
  )[0];

  const status =
    plan === "free"
      ? "free"
      : stripeSubscriptionStatus === "active" ||
          stripeSubscriptionStatus === "trialing"
        ? "active"
        : "active";

  if (existing) {
    const rows = await db
      .update(marketplaceSubscriptions)
      .set({
        plan,
        status,
        updatedAt: new Date(),
      })
      .where(eq(marketplaceSubscriptions.id, existing.id))
      .returning();
    return { subscription: rows[0]!, entitlements };
  }

  const rows = await db
    .insert(marketplaceSubscriptions)
    .values({
      userId,
      plan,
      status,
    })
    .returning();
  return { subscription: rows[0]!, entitlements };
}

/** Optional ledger row for marketplace-related fees (future boosts / certified fee). */
export async function recordMarketplacePayment(input: {
  userId: string;
  amount: string | number;
  currency?: string;
  provider?: string;
  providerPaymentId?: string;
  status?: string;
  subscriptionId?: string | null;
}) {
  const db = await getDb();
  const rows = await db
    .insert(marketplacePayments)
    .values({
      userId: input.userId,
      amount: String(input.amount),
      currency: input.currency || "EUR",
      provider: input.provider || "manual",
      providerPaymentId: input.providerPaymentId,
      status: input.status || "recorded",
      subscriptionId: input.subscriptionId ?? null,
    })
    .returning();
  return rows[0]!;
}
