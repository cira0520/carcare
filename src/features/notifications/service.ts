import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { userNotifications, users } from "@/lib/db/schema";
import {
  DEFAULT_PUSH_PREFERENCES,
  type PushPreferences,
} from "@/lib/db/schema/push-notifications";
import { mergePushPreferences } from "@/features/push/types";

export async function listUserNotifications(
  userId: string,
  options?: { limit?: number; offset?: number; unreadOnly?: boolean },
) {
  const db = await getDb();
  const limit = Math.min(options?.limit ?? 30, 100);
  const offset = Math.max(options?.offset ?? 0, 0);

  const conditions = [eq(userNotifications.userId, userId)];
  if (options?.unreadOnly) {
    conditions.push(isNull(userNotifications.readAt));
  }

  return db
    .select()
    .from(userNotifications)
    .where(and(...conditions))
    .orderBy(desc(userNotifications.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function countUnreadNotifications(userId: string) {
  const db = await getDb();
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(userNotifications)
    .where(
      and(
        eq(userNotifications.userId, userId),
        isNull(userNotifications.readAt),
      ),
    );
  return rows[0]?.count ?? 0;
}

export async function markNotificationRead(
  userId: string,
  notificationId: string,
) {
  const db = await getDb();
  const result = await db
    .update(userNotifications)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(userNotifications.id, notificationId),
        eq(userNotifications.userId, userId),
        isNull(userNotifications.readAt),
      ),
    )
    .returning({ id: userNotifications.id });
  return result.length > 0;
}

export async function markAllNotificationsRead(userId: string) {
  const db = await getDb();
  const result = await db
    .update(userNotifications)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(userNotifications.userId, userId),
        isNull(userNotifications.readAt),
      ),
    )
    .returning({ id: userNotifications.id });
  return result.length;
}

export async function getUserPushPreferences(userId: string): Promise<{
  notifyPush: boolean;
  preferences: PushPreferences;
}> {
  const db = await getDb();
  try {
    const rows = await db
      .select({
        notifyPush: users.notifyPush,
        pushPreferences: users.pushPreferences,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    const row = rows[0];
    return {
      notifyPush: row?.notifyPush ?? true,
      preferences: mergePushPreferences(row?.pushPreferences),
    };
  } catch {
    return {
      notifyPush: true,
      preferences: { ...DEFAULT_PUSH_PREFERENCES },
    };
  }
}

export async function updateUserPushPreferences(
  userId: string,
  input: { notifyPush?: boolean; preferences?: Partial<PushPreferences> },
) {
  const db = await getDb();
  const current = await getUserPushPreferences(userId);
  const nextPrefs = mergePushPreferences({
    ...current.preferences,
    ...(input.preferences ?? {}),
  });

  await db
    .update(users)
    .set({
      notifyPush:
        input.notifyPush !== undefined ? input.notifyPush : current.notifyPush,
      pushPreferences: nextPrefs,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));

  return {
    notifyPush:
      input.notifyPush !== undefined ? input.notifyPush : current.notifyPush,
    preferences: nextPrefs,
  };
}
