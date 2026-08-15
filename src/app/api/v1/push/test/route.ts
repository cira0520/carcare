import { NextResponse } from "next/server";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import { rateLimit, clientIpFromHeaders } from "@/lib/security/rate-limit";
import { isWebPushConfigured } from "@/features/push/vapid";
import { sendTestPush } from "@/features/push/send";

export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  if (!isWebPushConfigured()) {
    return jsonError("not_configured", 503, "Web Push is not configured");
  }

  const ip = clientIpFromHeaders(request.headers);
  const limited = rateLimit(`push:test:${user.id}:${ip}`, 5, 60_000);
  if (!limited.ok) {
    return jsonError("rate_limited", 429, "Too many test notifications");
  }

  const result = await sendTestPush(user.id, user.locale || "en");
  return NextResponse.json({ data: result });
}
