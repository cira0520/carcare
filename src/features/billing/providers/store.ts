import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  billingEvents,
  subscriptions,
  type SubscriptionStatus,
} from "@/lib/db/schema/subscriptions";
import { users, type UserPlan } from "@/lib/db/schema/users";
import { isPaidPlan } from "@/features/billing/plans";
import { effectiveUserPlan } from "@/features/billing/plan-membership";
import { statusGrantsEntitlements } from "./status";
import type { NormalizedSubscriptionUpdate } from "./types";

export async function beginBillingEvent(input: {
  provider: string;
  eventId: string;
  eventType: string;
  userId?: string | null;
  providerSubscriptionId?: string | null;
  payloadJson?: string | null;
}): Promise<"new" | "duplicate"> {
  const db = await getDb();
  try {
    await db.insert(billingEvents).values({
      provider: input.provider,
      eventId: input.eventId,
      eventType: input.eventType,
      userId: input.userId || null,
      providerSubscriptionId: input.providerSubscriptionId || null,
      processingStatus: "processing",
      payloadJson: input.payloadJson ?? null,
    });
    return "new";
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes("billing_events_provider_event_uidx") || msg.includes("unique")) {
      return "duplicate";
    }
    throw error;
  }
}

export async function finishBillingEvent(input: {
  provider: string;
  eventId: string;
  ok: boolean;
  errorMessage?: string | null;
}): Promise<void> {
  const db = await getDb();
  await db
    .update(billingEvents)
    .set({
      processingStatus: input.ok ? "processed" : "failed",
      errorMessage: input.errorMessage ?? null,
      processedAt: new Date(),
    })
    .where(
      and(
        eq(billingEvents.provider, input.provider),
        eq(billingEvents.eventId, input.eventId),
      ),
    );
}

export async function upsertSubscriptionFromProvider(
  update: NormalizedSubscriptionUpdate,
): Promise<void> {
  if (!update.userId || update.tenant === "b2b") {
    // B2B workshop sync stays on workshop.stripe_* for now; still record when userId present
    if (!update.userId) return;
  }

  const db = await getDb();
  const now = new Date();
  // Fail closed: never invent a paid plan from unknown / client plan strings.
  if (!isPaidPlan(update.planId) && statusGrantsEntitlements(update.status, {
    cancelAtPeriodEnd: update.cancelAtPeriodEnd,
    periodEnd: update.currentPeriodEnd,
  })) {
    throw new Error("UNKNOWN_PROVIDER_PLAN");
  }
  const planId = isPaidPlan(update.planId) ? update.planId : "free";

  let existingId: string | null = null;
  if (update.providerSubscriptionId) {
    const rows = await db
      .select({ id: subscriptions.id })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.provider, update.provider),
          eq(subscriptions.providerSubscriptionId, update.providerSubscriptionId),
        ),
      )
      .limit(1);
    existingId = rows[0]?.id ?? null;
  }

  const values = {
    userId: update.userId!,
    provider: update.provider,
    providerCustomerId: update.providerCustomerId,
    providerSubscriptionId: update.providerSubscriptionId,
    providerOrderId: update.providerOrderId ?? null,
    providerProductId: update.providerProductId ?? null,
    providerVariantId: update.providerVariantId ?? null,
    planId,
    status: update.status,
    currentPeriodStart: update.currentPeriodStart ?? null,
    currentPeriodEnd: update.currentPeriodEnd ?? null,
    cancelAtPeriodEnd: Boolean(update.cancelAtPeriodEnd),
    canceledAt: update.canceledAt ?? null,
    trialStart: update.trialStart ?? null,
    trialEnd: update.trialEnd ?? null,
    lastPaymentAt: update.lastPaymentAt ?? null,
    nextPaymentAt: update.nextPaymentAt ?? null,
    updatedAt: now,
  };

  if (existingId) {
    await db
      .update(subscriptions)
      .set(values)
      .where(eq(subscriptions.id, existingId));
  } else {
    await db.insert(subscriptions).values(values);
  }

  await applySubscriptionEntitlements(update.userId!, update);
}

/**
 * Sync users.plan from subscription status — entitlements keep using users.plan.
 */
async function applySubscriptionEntitlements(
  userId: string,
  update: NormalizedSubscriptionUpdate,
): Promise<void> {
  const db = await getDb();
  const existing = await db
    .select({
      plan: users.plan,
      planExpiresAt: users.planExpiresAt,
      planSource: users.planSource,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const keepManual =
    existing[0] &&
    (existing[0].planSource === "manual" ||
      existing[0].planSource === "nowpayments") &&
    effectiveUserPlan(existing[0]) !== "free" &&
    !statusGrantsEntitlements(update.status, {
      cancelAtPeriodEnd: update.cancelAtPeriodEnd,
      periodEnd: update.currentPeriodEnd,
    });

  // If time-boxed paid membership is active and provider sub is not granting, keep it.
  if (
    existing[0] &&
    (existing[0].planSource === "manual" ||
      existing[0].planSource === "nowpayments") &&
    effectiveUserPlan(existing[0]) !== "free" &&
    !statusGrantsEntitlements(update.status, {
      cancelAtPeriodEnd: update.cancelAtPeriodEnd,
      periodEnd: update.currentPeriodEnd,
    })
  ) {
    await db
      .update(users)
      .set({
        stripeCustomerId: update.providerCustomerId ?? undefined,
        stripeSubscriptionId: update.providerSubscriptionId ?? undefined,
        stripeSubscriptionStatus: update.status,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
    return;
  }

  void keepManual;

  const grants = statusGrantsEntitlements(update.status, {
    cancelAtPeriodEnd: update.cancelAtPeriodEnd,
    periodEnd: update.currentPeriodEnd,
  });

  let plan: UserPlan = "free";
  if (grants) {
    if (!isPaidPlan(update.planId)) {
      throw new Error("UNKNOWN_PROVIDER_PLAN");
    }
    plan = update.planId;
  }

  await db
    .update(users)
    .set({
      plan,
      planSource: grants ? update.provider : "free",
      planExpiresAt: grants
        ? update.cancelAtPeriodEnd
          ? update.currentPeriodEnd ?? null
          : null
        : null,
      stripeCustomerId: update.providerCustomerId,
      stripeSubscriptionId: update.providerSubscriptionId,
      stripeSubscriptionStatus: update.status,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

export async function getActiveSubscriptionForUser(userId: string) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .orderBy(desc(subscriptions.updatedAt))
    .limit(5);
  return (
    rows.find((r: (typeof rows)[number]) =>
      statusGrantsEntitlements(r.status as SubscriptionStatus, {
        cancelAtPeriodEnd: r.cancelAtPeriodEnd,
        periodEnd: r.currentPeriodEnd,
      }),
    ) ?? rows[0] ?? null
  );
}

export async function getBillingOverviewMetrics() {
  const db = await getDb();
  const rows = await db
    .select({
      provider: subscriptions.provider,
      status: subscriptions.status,
      planId: subscriptions.planId,
      count: sql<number>`count(*)::int`,
    })
    .from(subscriptions)
    .groupBy(subscriptions.provider, subscriptions.status, subscriptions.planId);

  const summary = {
    total: 0,
    active: 0,
    canceled: 0,
    expired: 0,
    pastDue: 0,
    failed: 0,
    byProvider: {} as Record<
      string,
      { active: number; canceled: number; expired: number; total: number }
    >,
    byPlan: {} as Record<string, number>,
  };

  for (const row of rows) {
    const n = Number(row.count) || 0;
    summary.total += n;
    if (row.status === "active") summary.active += n;
    if (row.status === "canceled") summary.canceled += n;
    if (row.status === "expired") summary.expired += n;
    if (row.status === "past_due") summary.pastDue += n;
    if (row.status === "failed") summary.failed += n;

    const p = summary.byProvider[row.provider] || {
      active: 0,
      canceled: 0,
      expired: 0,
      total: 0,
    };
    p.total += n;
    if (row.status === "active") p.active += n;
    if (row.status === "canceled") p.canceled += n;
    if (row.status === "expired") p.expired += n;
    summary.byProvider[row.provider] = p;

    summary.byPlan[row.planId] = (summary.byPlan[row.planId] || 0) + n;
  }

  return summary;
}
