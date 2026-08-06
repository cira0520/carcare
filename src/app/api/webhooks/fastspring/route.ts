import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/auth";
import { fastspringAdapter } from "@/features/billing/providers/fastspring-adapter";
import { rateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";

/**
 * FastSpring webhooks (source of truth for subscription state).
 * Signature: HMAC-SHA256 of raw body, base64 → X-FS-Signature
 * https://developer.fastspring.com/reference/message-security
 */
export async function POST(request: Request) {
  const limited = rateLimit("webhook:fastspring", 120, 60_000);
  if (!limited.ok) {
    return jsonError("rate_limited", 429, "Too many requests");
  }

  const rawBody = await request.text();
  const signature =
    request.headers.get("x-fs-signature") ||
    request.headers.get("X-FS-Signature");

  if (!(await fastspringAdapter.verifyWebhook(rawBody, signature))) {
    return jsonError("invalid_signature", 400, "Invalid signature");
  }

  try {
    const result = await fastspringAdapter.handleWebhook(rawBody);
    if (!result.ok) {
      return jsonError("webhook_error", 400, result.error || "Webhook error");
    }
    return NextResponse.json({
      received: true,
      duplicate: Boolean(result.duplicate),
    });
  } catch (error) {
    console.error("fastspring webhook error", error);
    const message = error instanceof Error ? error.message : "Webhook error";
    return jsonError("webhook_error", 400, message);
  }
}
