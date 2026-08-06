import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/auth";
import { lemonAdapter } from "@/features/billing/providers/lemon-adapter";
import { rateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";

/**
 * Lemon Squeezy webhooks (source of truth for subscription state).
 * Signature: HMAC-SHA256 hex of raw body → X-Signature
 * https://docs.lemonsqueezy.com/help/webhooks
 */
export async function POST(request: Request) {
  const limited = rateLimit("webhook:lemonsqueezy", 120, 60_000);
  if (!limited.ok) {
    return jsonError("rate_limited", 429, "Too many requests");
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");

  if (!(await lemonAdapter.verifyWebhook(rawBody, signature))) {
    return jsonError("invalid_signature", 400, "Invalid signature");
  }

  try {
    const result = await lemonAdapter.handleWebhook(rawBody);
    if (!result.ok) {
      return jsonError("webhook_error", 400, result.error || "Webhook error");
    }
    return NextResponse.json({
      received: true,
      duplicate: Boolean(result.duplicate),
    });
  } catch (error) {
    console.error("lemonsqueezy webhook error", error);
    const message = error instanceof Error ? error.message : "Webhook error";
    return jsonError("webhook_error", 400, message);
  }
}
