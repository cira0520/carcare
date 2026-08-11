import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/auth";
import { rateLimit } from "@/lib/security/rate-limit";
import {
  handleNowPaymentsIpn,
  verifyNowPaymentsIpn,
} from "@/features/billing/nowpayments/ipn";

export const runtime = "nodejs";

/** Browser / health check — IPN only accepts POST. */
export async function GET() {
  return NextResponse.json({
    ok: true,
    provider: "nowpayments",
    method: "POST only — use this URL as the IPN callback in the NOWPayments dashboard",
  });
}

/**
 * NOWPayments IPN (Instant Payment Notification).
 * Signature: HMAC-SHA512 of sorted JSON body → x-nowpayments-sig
 */
export async function POST(request: Request) {
  const limited = rateLimit("webhook:nowpayments", 180, 60_000);
  if (!limited.ok) {
    return jsonError("rate_limited", 429, "Too many requests");
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-nowpayments-sig");

  if (!verifyNowPaymentsIpn(rawBody, signature)) {
    return jsonError("invalid_signature", 400, "Invalid signature");
  }

  try {
    const result = await handleNowPaymentsIpn(rawBody);
    if (!result.ok) {
      return jsonError("webhook_error", 400, result.error || "Webhook error");
    }
    return NextResponse.json({
      received: true,
      duplicate: Boolean(result.duplicate),
      ignored: Boolean(result.ignored),
    });
  } catch (error) {
    console.error("nowpayments webhook error", error);
    const message = error instanceof Error ? error.message : "Webhook error";
    return jsonError("webhook_error", 400, message);
  }
}
