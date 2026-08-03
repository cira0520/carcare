import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/auth";
import { getStripe } from "@/features/billing/stripe";
import { resolveStripeConfig } from "@/features/billing/stripe-config";
import { handleStripeWebhookEvent } from "@/features/billing/webhook";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { webhookSecret: secret } = await resolveStripeConfig();
  if (!secret) {
    return jsonError("webhook_not_configured", 500, "Webhook not configured");
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return jsonError("missing_signature", 400, "Missing signature");
  }

  const rawBody = await request.text();

  try {
    const stripe = await getStripe();
    const event = stripe.webhooks.constructEvent(rawBody, signature, secret);
    await handleStripeWebhookEvent(event);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("stripe webhook error", error);
    const message = error instanceof Error ? error.message : "Webhook error";
    return jsonError("webhook_error", 400, message);
  }
}
