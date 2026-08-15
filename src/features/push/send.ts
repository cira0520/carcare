import webpush from "web-push";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  notificationDedupe,
  pushSubscriptions,
  userNotifications,
  users,
  type PushNotificationType,
} from "@/lib/db/schema";
import { resolveVapidConfig, isWebPushConfigured } from "./vapid";
import {
  listActiveSubscriptionsForUser,
  deactivateSubscriptionById,
} from "./subscriptions";
import {
  preferenceAllowsType,
  sanitizeNotificationUrl,
  sanitizeText,
  type PushPayload,
} from "./types";
import { mergePushPreferences } from "./types";

let vapidConfigured = false;

function ensureWebPush() {
  const cfg = resolveVapidConfig();
  if (!cfg) return null;
  if (!vapidConfigured) {
    webpush.setVapidDetails(cfg.subject, cfg.publicKey, cfg.privateKey);
    vapidConfigured = true;
  }
  return cfg;
}

export type SendNotificationInput = {
  userId: string;
  type: PushNotificationType;
  title: string;
  body: string;
  url?: string;
  locale?: string;
  metadata?: Record<string, unknown>;
  /** When set, skip send if this key was already used for the user. */
  dedupeKey?: string;
  /** Also create an in-app notification center row (default true). */
  persist?: boolean;
  /** Attempt Web Push delivery (default true). */
  sendPush?: boolean;
  /** Skip preference checks (admin test / security). */
  force?: boolean;
};

export type SendNotificationResult = {
  notificationId: string | null;
  pushed: number;
  failed: number;
  skipped: boolean;
  reason?: string;
};

async function claimDedupeKey(
  userId: string,
  dedupeKey: string,
): Promise<boolean> {
  const db = await getDb();
  try {
    await db.insert(notificationDedupe).values({ userId, dedupeKey });
    return true;
  } catch {
    return false;
  }
}

export async function sendNotificationToUser(
  input: SendNotificationInput,
): Promise<SendNotificationResult> {
  const title = sanitizeText(input.title, 200);
  const body = sanitizeText(input.body, 1000);
  if (!title || !body) {
    return {
      notificationId: null,
      pushed: 0,
      failed: 0,
      skipped: true,
      reason: "empty_payload",
    };
  }

  const db = await getDb();
  const userRows = await db
    .select({
      id: users.id,
      locale: users.locale,
      notifyPush: users.notifyPush,
      pushPreferences: users.pushPreferences,
    })
    .from(users)
    .where(eq(users.id, input.userId))
    .limit(1);

  const user = userRows[0];
  if (!user) {
    return {
      notificationId: null,
      pushed: 0,
      failed: 0,
      skipped: true,
      reason: "user_not_found",
    };
  }

  if (!input.force) {
    if (user.notifyPush === false && input.sendPush !== false) {
      // Still allow in-app persist when master push is off.
    }
    if (!preferenceAllowsType(user.pushPreferences, input.type)) {
      return {
        notificationId: null,
        pushed: 0,
        failed: 0,
        skipped: true,
        reason: "preference_disabled",
      };
    }
  }

  if (input.dedupeKey) {
    const claimed = await claimDedupeKey(input.userId, input.dedupeKey);
    if (!claimed) {
      return {
        notificationId: null,
        pushed: 0,
        failed: 0,
        skipped: true,
        reason: "duplicate",
      };
    }
  }

  const locale = input.locale || user.locale || "en";
  const url = sanitizeNotificationUrl(input.url, locale);
  const persist = input.persist !== false;

  let notificationId: string | null = null;
  if (persist) {
    const inserted = await db
      .insert(userNotifications)
      .values({
        userId: input.userId,
        type: input.type,
        title,
        body,
        url,
        metadata: input.metadata ?? null,
        pushSent: false,
      })
      .returning({ id: userNotifications.id });
    notificationId = inserted[0]?.id ?? null;

    if (notificationId && input.dedupeKey) {
      await db
        .update(notificationDedupe)
        .set({ notificationId })
        .where(
          and(
            eq(notificationDedupe.userId, input.userId),
            eq(notificationDedupe.dedupeKey, input.dedupeKey),
          ),
        );
    }
  }

  const wantPush = input.sendPush !== false && (input.force || user.notifyPush !== false);
  if (!wantPush || !isWebPushConfigured() || !ensureWebPush()) {
    return {
      notificationId,
      pushed: 0,
      failed: 0,
      skipped: !wantPush,
      reason: wantPush ? "vapid_not_configured" : "push_disabled",
    };
  }

  const subscriptions = await listActiveSubscriptionsForUser(input.userId);
  if (subscriptions.length === 0) {
    return {
      notificationId,
      pushed: 0,
      failed: 0,
      skipped: true,
      reason: "no_subscriptions",
    };
  }

  const payload: PushPayload = {
    title,
    body,
    url,
    icon: "/icons/icon-192.png",
    badge: "/icons/badge-72.png",
    notificationId: notificationId ?? undefined,
    type: input.type,
    tag: input.dedupeKey || input.type,
  };

  let pushed = 0;
  let failed = 0;

  for (const sub of subscriptions) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        JSON.stringify(payload),
        { TTL: 60 * 60 * 12, urgency: "normal" },
      );
      pushed += 1;
      await db
        .update(pushSubscriptions)
        .set({ lastUsedAt: new Date(), updatedAt: new Date() })
        .where(eq(pushSubscriptions.id, sub.id));
    } catch (error) {
      failed += 1;
      const statusCode =
        error && typeof error === "object" && "statusCode" in error
          ? Number((error as { statusCode?: number }).statusCode)
          : 0;
      console.error("[push] push_failed", {
        subscriptionId: sub.id,
        statusCode,
      });
      if (statusCode === 404 || statusCode === 410) {
        await deactivateSubscriptionById(sub.id);
      }
    }
  }

  if (notificationId && pushed > 0) {
    await db
      .update(userNotifications)
      .set({ pushSent: true })
      .where(eq(userNotifications.id, notificationId));
  }

  console.info("[push] push_sent", {
    userId: input.userId,
    type: input.type,
    pushed,
    failed,
    notificationId,
  });

  return { notificationId, pushed, failed, skipped: false };
}

export async function sendTestPush(userId: string, locale = "en") {
  const isSr = locale.startsWith("sr");
  const isDe = locale.startsWith("de");
  return sendNotificationToUser({
    userId,
    type: "TEST",
    title: isSr
      ? "CarCare Digital test"
      : isDe
        ? "CarCare Digital Test"
        : "CarCare Digital test",
    body: isSr
      ? "Push notifikacije rade ispravno."
      : isDe
        ? "Push-Benachrichtigungen funktionieren korrekt."
        : "Push notifications are working correctly.",
    url: `/${locale}/app`,
    locale,
    force: true,
  });
}

export { mergePushPreferences, isWebPushConfigured };
