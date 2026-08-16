import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users, type UserPlan } from "@/lib/db/schema";
import {
  isActiveSubscriptionStatus,
  planFromLemonVariantId,
} from "./plans";
import { effectiveUserPlan } from "./plan-membership";
import type { LemonSubscriptionSnapshot } from "./lemon";

export async function syncSubscriptionToUser(input: {
  userId?: string | null;
  customerId?: string | null;
  subscription: LemonSubscriptionSnapshot | null;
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

  if (!userId && input.subscription?.userId) {
    userId = input.subscription.userId;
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
        stripeSubscriptionStatus: sub?.status ?? "cancelled",
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
    return;
  }

  const plan: UserPlan = await planFromLemonVariantId(sub.variantId);
  // Fail closed: unknown Lemon variant must not grant Premium.
  if (plan === "free") {
    console.error("syncSubscriptionToUser: unknown lemon variant", {
      userId,
      variantId: sub.variantId,
      subId: sub.id,
    });
    return;
  }

  await db
    .update(users)
    .set({
      plan,
      planSource: "lemon",
      planExpiresAt: null,
      ...(sub.customerId ? { stripeCustomerId: sub.customerId } : {}),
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
