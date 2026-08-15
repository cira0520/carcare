import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { pushSubscriptions } from "@/lib/db/schema";
import { detectBrowser, detectDeviceType } from "./types";

export type SubscribeInput = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userAgent?: string | null;
  locale?: string | null;
};

export async function upsertPushSubscription(
  userId: string,
  input: SubscribeInput,
) {
  const db = await getDb();
  const now = new Date();
  const endpoint = input.endpoint.trim();
  const p256dh = input.keys.p256dh.trim();
  const auth = input.keys.auth.trim();
  if (!endpoint || !p256dh || !auth) {
    throw new Error("INVALID_SUBSCRIPTION");
  }

  const existing = await db
    .select()
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.endpoint, endpoint))
    .limit(1);

  if (existing[0]) {
    const row = existing[0];
    if (row.userId !== userId) {
      // Endpoint moved to another account — reassign.
      await db
        .update(pushSubscriptions)
        .set({
          userId,
          p256dh,
          auth,
          userAgent: input.userAgent?.slice(0, 500) || row.userAgent,
          deviceType: detectDeviceType(input.userAgent),
          browser: detectBrowser(input.userAgent),
          locale: input.locale?.slice(0, 5) || row.locale,
          isActive: true,
          lastUsedAt: now,
          updatedAt: now,
        })
        .where(eq(pushSubscriptions.id, row.id));
      return { id: row.id, created: false };
    }

    await db
      .update(pushSubscriptions)
      .set({
        p256dh,
        auth,
        userAgent: input.userAgent?.slice(0, 500) || row.userAgent,
        deviceType: detectDeviceType(input.userAgent),
        browser: detectBrowser(input.userAgent),
        locale: input.locale?.slice(0, 5) || row.locale,
        isActive: true,
        lastUsedAt: now,
        updatedAt: now,
      })
      .where(eq(pushSubscriptions.id, row.id));
    return { id: row.id, created: false };
  }

  const inserted = await db
    .insert(pushSubscriptions)
    .values({
      userId,
      endpoint,
      p256dh,
      auth,
      userAgent: input.userAgent?.slice(0, 500) || null,
      deviceType: detectDeviceType(input.userAgent),
      browser: detectBrowser(input.userAgent),
      locale: input.locale?.slice(0, 5) || null,
      isActive: true,
      lastUsedAt: now,
    })
    .returning({ id: pushSubscriptions.id });

  console.info("[push] subscription_created", {
    userId,
    subscriptionId: inserted[0]?.id,
  });

  return { id: inserted[0]!.id, created: true };
}

export async function deactivatePushSubscription(
  userId: string,
  endpoint: string,
) {
  const db = await getDb();
  const result = await db
    .update(pushSubscriptions)
    .set({ isActive: false, updatedAt: new Date() })
    .where(
      and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.endpoint, endpoint.trim()),
      ),
    )
    .returning({ id: pushSubscriptions.id });

  if (result[0]) {
    console.info("[push] subscription_removed", {
      userId,
      subscriptionId: result[0].id,
    });
  }
  return result.length > 0;
}

export async function listActiveSubscriptionsForUser(userId: string) {
  const db = await getDb();
  return db
    .select()
    .from(pushSubscriptions)
    .where(
      and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.isActive, true),
      ),
    )
    .orderBy(desc(pushSubscriptions.updatedAt));
}

export async function getPushStatusForUser(userId: string) {
  const rows = await listActiveSubscriptionsForUser(userId);
  return {
    subscribed: rows.length > 0,
    deviceCount: rows.length,
    devices: rows.map((r: (typeof rows)[number]) => ({
      id: r.id,
      browser: r.browser,
      deviceType: r.deviceType,
      lastUsedAt: r.lastUsedAt,
      createdAt: r.createdAt,
    })),
  };
}

export async function deactivateSubscriptionById(id: string) {
  const db = await getDb();
  await db
    .update(pushSubscriptions)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(pushSubscriptions.id, id));
  console.info("[push] expired_subscription_removed", { subscriptionId: id });
}
