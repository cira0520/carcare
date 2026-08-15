import { NextResponse } from "next/server";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import { getVapidPublicKey, isWebPushConfigured } from "@/features/push/vapid";
import { getPushStatusForUser } from "@/features/push/subscriptions";
import { getUserPushPreferences } from "@/features/notifications/service";

export async function GET(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const [status, prefs] = await Promise.all([
    getPushStatusForUser(user.id),
    getUserPushPreferences(user.id),
  ]);

  return NextResponse.json({
    data: {
      configured: isWebPushConfigured(),
      publicKey: getVapidPublicKey(),
      ...status,
      notifyPush: prefs.notifyPush,
      preferences: prefs.preferences,
    },
  });
}
