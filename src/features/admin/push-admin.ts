import { and, count, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  pushSubscriptions,
  userNotifications,
  users,
} from "@/lib/db/schema";
import { sendNotificationToUser, sendTestPush } from "@/features/push/send";
import { isWebPushConfigured } from "@/features/push/vapid";

export async function getAdminPushStats() {
  const db = await getDb();
  const configured = isWebPushConfigured();

  try {
    const [usersTotal] = await db
      .select({ c: count() })
      .from(users)
      .where(isNull(users.deletedAt));
    const [subsActive] = await db
      .select({ c: count() })
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.isActive, true));
    const [pushUsers] = await db
      .select({
        c: sql<number>`count(distinct ${pushSubscriptions.userId})::int`,
      })
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.isActive, true));
    const [sent] = await db
      .select({ c: count() })
      .from(userNotifications)
      .where(eq(userNotifications.pushSent, true));
    const [totalNotifs] = await db
      .select({ c: count() })
      .from(userNotifications);

    return {
      configured,
      usersTotal: usersTotal?.c ?? 0,
      activeSubscriptions: subsActive?.c ?? 0,
      pushEnabledUsers: pushUsers?.c ?? 0,
      notificationsSent: totalNotifs?.c ?? 0,
      pushDelivered: sent?.c ?? 0,
    };
  } catch {
    return {
      configured,
      usersTotal: 0,
      activeSubscriptions: 0,
      pushEnabledUsers: 0,
      notificationsSent: 0,
      pushDelivered: 0,
    };
  }
}

async function uniqueUsersWithPush(
  planFilter?: "free" | "paid",
): Promise<Array<{ id: string; email: string; locale: string }>> {
  const db = await getDb();
  const subRows = await db
    .select({ userId: pushSubscriptions.userId })
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.isActive, true));
  const ids = [...new Set(subRows.map((r: { userId: string }) => r.userId))];
  if (ids.length === 0) return [];

  const conditions = [isNull(users.deletedAt), inArray(users.id, ids as string[])];
  if (planFilter === "free") conditions.push(eq(users.plan, "free"));
  if (planFilter === "paid") {
    conditions.push(sql`${users.plan} in ('premium', 'pro')`);
  }

  return db
    .select({ id: users.id, email: users.email, locale: users.locale })
    .from(users)
    .where(and(...conditions));
}

export async function listAdminPushAudience(target: string, userId?: string) {
  const db = await getDb();

  if (target === "user" && userId) {
    return db
      .select({ id: users.id, email: users.email, locale: users.locale })
      .from(users)
      .where(and(eq(users.id, userId), isNull(users.deletedAt)))
      .limit(1);
  }

  if (target === "free") return uniqueUsersWithPush("free");
  if (target === "paid") return uniqueUsersWithPush("paid");
  return uniqueUsersWithPush();
}

export async function adminBroadcastNotification(input: {
  title: string;
  body: string;
  url?: string;
  target: "all_push" | "free" | "paid" | "user" | "test_self";
  userId?: string;
  adminUserId: string;
  confirm?: boolean;
}) {
  if (input.target === "test_self") {
    if (!input.userId) {
      return { audience: 0, results: [], needsConfirm: false as const };
    }
    return {
      audience: 1,
      results: [await sendTestPush(input.userId, "en")],
      needsConfirm: false as const,
    };
  }

  const audience = await listAdminPushAudience(input.target, input.userId);
  if (audience.length > 25 && !input.confirm) {
    return {
      needsConfirm: true as const,
      audience: audience.length,
      results: [],
    };
  }

  const results = [];
  for (const user of audience) {
    const result = await sendNotificationToUser({
      userId: user.id,
      type: "SYSTEM_NOTIFICATION",
      title: input.title,
      body: input.body,
      url: input.url || `/${user.locale || "en"}/app`,
      locale: user.locale || "en",
      force: true,
    });
    results.push(result);
  }

  console.info("[push] admin_notification_sent", {
    target: input.target,
    audience: audience.length,
    adminUserId: input.adminUserId,
  });

  return { audience: audience.length, results, needsConfirm: false as const };
}
