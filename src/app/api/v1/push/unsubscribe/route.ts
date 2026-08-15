import { NextResponse } from "next/server";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import { rateLimit, clientIpFromHeaders } from "@/lib/security/rate-limit";
import { deactivatePushSubscription } from "@/features/push/subscriptions";
import { pushUnsubscribeSchema } from "@/features/push/validators";

export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const ip = clientIpFromHeaders(request.headers);
  const limited = rateLimit(`push:unsubscribe:${user.id}:${ip}`, 30, 60_000);
  if (!limited.ok) {
    return jsonError("rate_limited", 429, "Too many requests");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("invalid_json", 400, "Invalid JSON");
  }

  const parsed = pushUnsubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("validation", 400, parsed.error.message);
  }

  const ok = await deactivatePushSubscription(user.id, parsed.data.endpoint);
  return NextResponse.json({ data: { unsubscribed: ok } });
}
