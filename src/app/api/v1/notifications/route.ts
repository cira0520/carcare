import { NextResponse } from "next/server";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import { rateLimit, clientIpFromHeaders } from "@/lib/security/rate-limit";
import {
  countUnreadNotifications,
  listUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  updateUserPushPreferences,
} from "@/features/notifications/service";
import { pushPreferencesSchema } from "@/features/push/validators";

export async function GET(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const url = new URL(request.url);
  const limit = Number(url.searchParams.get("limit") || "30");
  const offset = Number(url.searchParams.get("offset") || "0");
  const unreadOnly = url.searchParams.get("unreadOnly") === "1";

  const [items, unreadCount] = await Promise.all([
    listUserNotifications(user.id, { limit, offset, unreadOnly }),
    countUnreadNotifications(user.id),
  ]);

  return NextResponse.json({
    data: {
      items,
      unreadCount,
    },
  });
}

export async function PATCH(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const ip = clientIpFromHeaders(request.headers);
  const limited = rateLimit(`notifications:patch:${user.id}:${ip}`, 60, 60_000);
  if (!limited.ok) {
    return jsonError("rate_limited", 429, "Too many requests");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("invalid_json", 400, "Invalid JSON");
  }

  const record = body as {
    action?: string;
    notificationId?: string;
    preferences?: unknown;
    notifyPush?: unknown;
  };

  if (record.action === "mark_read" && typeof record.notificationId === "string") {
    const ok = await markNotificationRead(user.id, record.notificationId);
    return NextResponse.json({ data: { ok } });
  }

  if (record.action === "mark_all_read") {
    const count = await markAllNotificationsRead(user.id);
    return NextResponse.json({ data: { count } });
  }

  if (record.action === "update_preferences") {
    const parsed = pushPreferencesSchema.safeParse({
      notifyPush: record.notifyPush,
      preferences: record.preferences,
    });
    if (!parsed.success) {
      return jsonError("validation", 400, parsed.error.message);
    }
    const updated = await updateUserPushPreferences(user.id, parsed.data);
    return NextResponse.json({ data: updated });
  }

  return jsonError("bad_request", 400, "Unknown action");
}
