import type { BillingInterval, PaidPlan } from "./plans";
import { getStripePriceId } from "./plans";
import { getOrCreateStripeCustomer } from "./customers";
import { getAppBaseUrl, getStripe } from "./stripe";

export async function createCheckoutSession(input: {
  userId: string;
  email: string;
  name?: string | null;
  plan: PaidPlan;
  interval?: BillingInterval;
  locale: string;
}): Promise<string> {
  const interval = input.interval ?? "monthly";
  const priceId = await getStripePriceId(input.plan, interval);
  if (!priceId) {
    throw new Error("STRIPE_PRICE_MISSING");
  }

  const customerId = await getOrCreateStripeCustomer({
    userId: input.userId,
    email: input.email,
    name: input.name,
  });

  const stripe = await getStripe();
  const base = getAppBaseUrl();
  const locale = input.locale || "en";

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: input.userId,
    metadata: {
      userId: input.userId,
      plan: input.plan,
      interval,
    },
    subscription_data: {
      metadata: {
        userId: input.userId,
        plan: input.plan,
        interval,
      },
    },
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${base}/${locale}/app/billing?success=1&plan=${input.plan}&interval=${interval}`,
    cancel_url: `${base}/${locale}/app/billing?canceled=1`,
    allow_promotion_codes: true,
    // Do not set payment_method_types — Stripe Dynamic Payment Methods
    // shows Card, Apple Pay, Google Pay, PayPal, etc. based on Dashboard settings.
    billing_address_collection: "auto",
  });

  if (!session.url) throw new Error("CHECKOUT_URL_MISSING");
  return session.url;
}
