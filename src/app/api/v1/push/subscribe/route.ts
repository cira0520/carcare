import { NextResponse } from "next/server";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import { rateLimit, clientIpFromHeaders } from "@/lib/security/rate-limit";
import { isWebPushConfigured, getVapidPublicKey } from "@/features/push/vapid";
import { upsertPushSubscription } from "@/features/push/subscriptions";
import { pushSubscribeSchema } from "@/features/push/validators";

export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  if (!isWebPushConfigured()) {
    return jsonError("not_configured", 503, "Web Push is not configured");
  }

  const ip = clientIpFromHeaders(request.headers);
  const limited = rateLimit(`push:subscribe:${user.id}:${ip}`, 30, 60_000);
  if (!limited.ok) {
    return jsonError("rate_limited", 429, "Too many requests");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("invalid_json", 400, "Invalid JSON");
  }

  const parsed = pushSubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("validation", 400, parsed.error.message);
  }

  const result = await upsertPushSubscription(user.id, {
    endpoint: parsed.data.endpoint,
    keys: parsed.data.keys,
    userAgent: request.headers.get("user-agent"),
    locale: parsed.data.locale || user.locale,
  });

  return NextResponse.json({
    data: {
      id: result.id,
      created: result.created,
      publicKey: getVapidPublicKey(),
    },
  });
}
