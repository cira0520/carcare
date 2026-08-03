import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { getDb } from "@/lib/db/client";
import { users, type UserPlan } from "@/lib/db/schema";
import {
  isActiveSubscriptionStatus,
  planFromStripePriceId,
} from "./plans";
import { effectiveUserPlan } from "./plan-membership";

function priceIdFromSubscription(sub: Stripe.Subscription): string | null {
  const item = sub.items?.data?.[0];
  const price = item?.price;
  if (!price) return null;
  return typeof price === "string" ? price : price.id;
}

export async function syncSubscriptionToUser(input: {
  userId?: string | null;
  customerId?: string | null;
  subscription: Stripe.Subscription | null;
}): Promise<void> {
  const db = await getDb();

  let userId = input.userId ?? null;
  if (!userId && input.customerId) {
    const rows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.stripeCustomerId, input.customerId))
      .limit(1);
    userId = rows[0]?.id ?? null;
  }

  if (!userId && input.subscription?.metadata?.userId) {
    userId = input.subscription.metadata.userId;
  }

  if (!userId) {
    console.error("syncSubscriptionToUser: could not resolve user", {
      customerId: input.customerId,
      subId: input.subscription?.id,
    });
    return;
  }

  const sub = input.subscription;
  if (!sub || !isActiveSubscriptionStatus(sub.status)) {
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
      existing[0].planSource === "manual" &&
      effectiveUserPlan(existing[0]) !== "free";

    await db
      .update(users)
      .set({
        ...(keepManual
          ? {}
          : {
              plan: "free" as const,
              planExpiresAt: null,
              planSource: "free",
            }),
        stripeSubscriptionId: sub?.id ?? null,
        stripeSubscriptionStatus: sub?.status ?? "canceled",
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
    return;
  }

  const priceId = priceIdFromSubscription(sub);
  let plan: UserPlan = await planFromStripePriceId(priceId);
  if (plan === "free") plan = "premium";

  const customerId =
    typeof sub.customer === "string" ? sub.customer : sub.customer?.id;

  await db
    .update(users)
    .set({
      plan,
      planSource: "stripe",
      planExpiresAt: null,
      ...(customerId ? { stripeCustomerId: customerId } : {}),
      stripeSubscriptionId: sub.id,
      stripeSubscriptionStatus: sub.status,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

export async function findUserIdByCustomerId(
  customerId: string,
): Promise<string | null> {
  const db = await getDb();
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.stripeCustomerId, customerId))
    .limit(1);
  return rows[0]?.id ?? null;
}
