import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { getDb } from "@/lib/db/client";
import { workshops, type WorkshopPlan } from "@/lib/db/schema/workshop";
import { getStripe, getAppBaseUrl } from "@/features/billing/stripe";
import { isActiveSubscriptionStatus } from "@/features/billing/plans";
import {
  getB2bStripePriceId,
  isB2bPaidPlan,
  type B2bPaidPlan,
  workshopPlanFromStripePriceId,
  normalizeWorkshopPlan,
} from "../plans";
import { resolveWorkshopPlanEntitlements } from "@/features/billing/plan-catalog";

function priceIdFromSubscription(sub: Stripe.Subscription): string | null {
  const item = sub.items?.data?.[0];
  const price = item?.price;
  if (!price) return null;
  return typeof price === "string" ? price : price.id;
}

export async function getOrCreateWorkshopStripeCustomer(input: {
  workshopId: string;
  email: string;
  name: string;
}): Promise<string> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshops)
    .where(eq(workshops.id, input.workshopId))
    .limit(1);
  const workshop = rows[0];
  if (!workshop) throw new Error("WORKSHOP_NOT_FOUND");
  if (workshop.stripeCustomerId) return workshop.stripeCustomerId;

  const stripe = await getStripe();
  const customer = await stripe.customers.create({
    email: input.email,
    name: input.name,
    metadata: { workshopId: input.workshopId, tenant: "b2b" },
  });

  await db
    .update(workshops)
    .set({
      stripeCustomerId: customer.id,
      updatedAt: new Date(),
    })
    .where(eq(workshops.id, input.workshopId));

  return customer.id;
}

export async function createWorkshopCheckoutSession(input: {
  workshopId: string;
  plan: B2bPaidPlan;
  email: string;
  name: string;
  locale: string;
  userId: string;
}): Promise<string> {
  if (!isB2bPaidPlan(input.plan)) throw new Error("INVALID_PLAN");
  const priceId = await getB2bStripePriceId(input.plan);
  if (!priceId) throw new Error("STRIPE_PRICE_MISSING");

  const customerId = await getOrCreateWorkshopStripeCustomer({
    workshopId: input.workshopId,
    email: input.email,
    name: input.name,
  });

  const stripe = await getStripe();
  const base = getAppBaseUrl();
  const locale = input.locale || "en";

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: input.workshopId,
    metadata: {
      tenant: "b2b",
      workshopId: input.workshopId,
      plan: input.plan,
      userId: input.userId,
    },
    subscription_data: {
      metadata: {
        tenant: "b2b",
        workshopId: input.workshopId,
        plan: input.plan,
        userId: input.userId,
      },
    },
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${base}/${locale}/workshop/billing?success=1&plan=${input.plan}`,
    cancel_url: `${base}/${locale}/workshop/billing?canceled=1`,
    allow_promotion_codes: true,
    // Dynamic payment methods (Card / Apple Pay / Google Pay / PayPal) from Dashboard.
    billing_address_collection: "auto",
  });

  if (!session.url) throw new Error("CHECKOUT_URL_MISSING");
  return session.url;
}

export async function createWorkshopPortalSession(input: {
  workshopId: string;
  email: string;
  name: string;
  locale: string;
}): Promise<string> {
  const customerId = await getOrCreateWorkshopStripeCustomer({
    workshopId: input.workshopId,
    email: input.email,
    name: input.name,
  });
  const stripe = await getStripe();
  const base = getAppBaseUrl();
  const locale = input.locale || "en";
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${base}/${locale}/workshop/billing`,
  });
  return session.url;
}

export async function syncSubscriptionToWorkshop(input: {
  workshopId?: string | null;
  customerId?: string | null;
  subscription: Stripe.Subscription | null;
}): Promise<boolean> {
  const db = await getDb();
  let workshopId = input.workshopId ?? null;

  if (!workshopId && input.customerId) {
    const rows = await db
      .select({ id: workshops.id })
      .from(workshops)
      .where(eq(workshops.stripeCustomerId, input.customerId))
      .limit(1);
    workshopId = rows[0]?.id ?? null;
  }

  if (!workshopId && input.subscription?.metadata?.workshopId) {
    workshopId = input.subscription.metadata.workshopId;
  }

  if (!workshopId) return false;

  const sub = input.subscription;
  if (!sub || !isActiveSubscriptionStatus(sub.status)) {
    await db
      .update(workshops)
      .set({
        plan: "starter",
        stripeSubscriptionId: sub?.id ?? null,
        stripeSubscriptionStatus: sub?.status ?? "canceled",
        updatedAt: new Date(),
      })
      .where(eq(workshops.id, workshopId));
    return true;
  }

  const priceId = priceIdFromSubscription(sub);
  let plan: WorkshopPlan =
    (await workshopPlanFromStripePriceId(priceId)) ?? "starter";
  if (sub.metadata?.plan && isB2bPaidPlan(sub.metadata.plan)) {
    plan = sub.metadata.plan;
  }

  const customerId =
    typeof sub.customer === "string" ? sub.customer : sub.customer?.id;

  await db
    .update(workshops)
    .set({
      plan,
      ...(customerId ? { stripeCustomerId: customerId } : {}),
      stripeSubscriptionId: sub.id,
      stripeSubscriptionStatus: sub.status,
      updatedAt: new Date(),
    })
    .where(eq(workshops.id, workshopId));

  return true;
}

export async function findWorkshopIdByCustomerId(
  customerId: string,
): Promise<string | null> {
  const db = await getDb();
  const rows = await db
    .select({ id: workshops.id })
    .from(workshops)
    .where(eq(workshops.stripeCustomerId, customerId))
    .limit(1);
  return rows[0]?.id ?? null;
}

export async function setWorkshopPlanDev(
  workshopId: string,
  plan: WorkshopPlan,
): Promise<void> {
  const db = await getDb();
  await db
    .update(workshops)
    .set({
      plan: normalizeWorkshopPlan(plan),
      updatedAt: new Date(),
    })
    .where(eq(workshops.id, workshopId));
}

export async function workshopBillingSummary(workshop: {
  plan: string;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  stripeSubscriptionStatus: string | null;
}) {
  const plan = normalizeWorkshopPlan(workshop.plan);
  const entitlements = await resolveWorkshopPlanEntitlements(plan);
  return {
    plan,
    entitlements,
    stripeCustomerId: workshop.stripeCustomerId,
    stripeSubscriptionId: workshop.stripeSubscriptionId,
    stripeSubscriptionStatus: workshop.stripeSubscriptionStatus,
  };
}
