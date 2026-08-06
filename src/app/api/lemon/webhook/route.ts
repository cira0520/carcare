import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/auth";
import { resolveLemonConfig } from "@/features/billing/lemon-config";
import { verifyLemonWebhookSignature } from "@/features/billing/lemon";
import { handleLemonWebhookEvent } from "@/features/billing/webhook";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { webhookSecret: secret } = await resolveLemonConfig();
  if (!secret) {
    return jsonError("webhook_not_configured", 500, "Webhook not configured");
  }

  const signature = request.headers.get("x-signature");
  const rawBody = await request.text();

  if (!verifyLemonWebhookSignature(rawBody, signature, secret)) {
    return jsonError("invalid_signature", 400, "Invalid signature");
  }

  try {
    const payload = JSON.parse(rawBody) as Parameters<
      typeof handleLemonWebhookEvent
    >[0];
    await handleLemonWebhookEvent(payload);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("lemon webhook error", error);
    const message = error instanceof Error ? error.message : "Webhook error";
    return jsonError("webhook_error", 400, message);
  }
}
