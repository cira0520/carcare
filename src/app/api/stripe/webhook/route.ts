import { NextResponse } from "next/server";
import { getStripe } from "@/features/billing/stripe";
import { resolveStripeConfig } from "@/features/billing/stripe-config";
import { handleStripeWebhookEvent } from "@/features/billing/webhook";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { webhookSecret: secret } = await resolveStripeConfig();
  if (!secret) {
    return NextResponse.json(
      { error: "Webhook not configured" },
      { status: 500 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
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
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
