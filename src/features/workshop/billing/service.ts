import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { workshops, type WorkshopPlan } from "@/lib/db/schema/workshop";
import { getAppBaseUrl, lemonFetch, type LemonSubscriptionSnapshot } from "@/features/billing/lemon";
import { isActiveSubscriptionStatus } from "@/features/billing/plans";
import { resolveLemonConfig } from "@/features/billing/lemon-config";
import {
  getB2bLemonVariantId,
  isB2bPaidPlan,
  type B2bPaidPlan,
  workshopPlanFromLemonVariantId,
  normalizeWorkshopPlan,
} from "../plans";
import { resolveWorkshopPlanEntitlements } from "@/features/billing/plan-catalog";

type CheckoutResponse = {
  data?: { attributes?: { url?: string } };
};

type SubscriptionResponse = {
  data?: {
    attributes?: {
      urls?: { customer_portal?: string };
    };
  };
};

export async function createWorkshopCheckoutSession(input: {
  workshopId: string;
  plan: B2bPaidPlan;
  email: string;
  name: string;
  locale: string;
  userId: string;
}): Promise<string> {
  if (!isB2bPaidPlan(input.plan)) throw new Error("INVALID_PLAN");
  const variantId = await getB2bLemonVariantId(input.plan);
  if (!variantId) throw new Error("LEMON_VARIANT_MISSING");

  const { storeId } = await resolveLemonConfig();
  if (!storeId) throw new Error("LEMON_NOT_CONFIGURED");

  const base = getAppBaseUrl();
  const locale = input.locale || "en";

  const res = await lemonFetch<CheckoutResponse>("/checkouts", {
    method: "POST",
    json: {
      data: {
        type: "checkouts",
        attributes: {
          checkout_data: {
            email: input.email,
            name: input.name || undefined,
            custom: {
              tenant: "b2b",
              workshop_id: input.workshopId,
              plan: input.plan,
              user_id: input.userId,
            },
          },
          product_options: {
            redirect_url: `${base}/${locale}/workshop/billing?success=1&plan=${input.plan}`,
          },
          checkout_options: { embed: false },
        },
        relationships: {
          store: {
            data: { type: "stores", id: String(storeId) },
          },
          variant: {
            data: { type: "variants", id: String(variantId) },
          },
        },
      },
    },
  });

  const url = res.data?.attributes?.url;
  if (!url) throw new Error("CHECKOUT_URL_MISSING");
  return url;
}

export async function createWorkshopPortalSession(input: {
  workshopId: string;
  email: string;
  name: string;
  locale: string;
}): Promise<string> {
  const db = await getDb();
  const rows = await db
    .select({
      stripeSubscriptionId: workshops.stripeSubscriptionId,
    })
    .from(workshops)
    .where(eq(workshops.id, input.workshopId))
    .limit(1);
  const subId = rows[0]?.stripeSubscriptionId;
  if (!subId) throw new Error("LEMON_SUBSCRIPTION_MISSING");

  const res = await lemonFetch<SubscriptionResponse>(
    `/subscriptions/${subId}`,
  );
  const url = res.data?.attributes?.urls?.customer_portal;
  if (!url) throw new Error("PORTAL_URL_MISSING");
  return url;
}

export async function syncSubscriptionToWorkshop(input: {
  workshopId?: string | null;
  customerId?: string | null;
  subscription: LemonSubscriptionSnapshot | null;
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

  if (!workshopId && input.subscription?.workshopId) {
    workshopId = input.subscription.workshopId;
  }

  if (!workshopId) return false;

  const sub = input.subscription;
  if (!sub || !isActiveSubscriptionStatus(sub.status)) {
    await db
      .update(workshops)
      .set({
        plan: "starter",
        stripeSubscriptionId: sub?.id ?? null,
        stripeSubscriptionStatus: sub?.status ?? "cancelled",
        updatedAt: new Date(),
      })
      .where(eq(workshops.id, workshopId));
    return true;
  }

  const mapped = await workshopPlanFromLemonVariantId(sub.variantId);
  // Fail closed: do not trust custom_data.plan or default to starter/business.
  if (!mapped) {
    console.error("syncSubscriptionToWorkshop: unknown lemon variant", {
      workshopId,
      variantId: sub.variantId,
      subId: sub.id,
    });
    return false;
  }
  const plan: WorkshopPlan = mapped;

  await db
    .update(workshops)
    .set({
      plan,
      ...(sub.customerId ? { stripeCustomerId: sub.customerId } : {}),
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
