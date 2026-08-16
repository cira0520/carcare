import { createHmac, timingSafeEqual } from "crypto";
import { resolveLemonConfig } from "@/features/billing/lemon-config";
import { lemonFetch, parseLemonSubscription } from "@/features/billing/lemon";
import { getLemonVariantId } from "@/features/billing/plans";
import { getB2bLemonVariantId } from "@/features/workshop/plans";
import type { B2bPaidPlan } from "@/features/workshop/plans";
import { getAppBaseUrl } from "./config";
import { mapLemonStatus } from "./status";
import {
  beginBillingEvent,
  finishBillingEvent,
  upsertSubscriptionFromProvider,
} from "./store";
import type {
  CheckoutInput,
  CheckoutResult,
  PaymentProviderAdapter,
  PortalInput,
  PortalResult,
  WebhookHandleResult,
} from "./types";
import { syncSubscriptionToWorkshop } from "@/features/workshop/billing/service";

type CheckoutResponse = {
  data?: { id?: string; attributes?: { url?: string } };
};

type SubscriptionResponse = {
  data?: {
    attributes?: {
      urls?: { customer_portal?: string };
    };
  };
};

async function createLemonCheckout(
  input: CheckoutInput,
): Promise<CheckoutResult> {
  const interval = input.interval ?? "monthly";
  let variantId: string | null = null;

  if (input.tenant === "b2b" && input.workshopId) {
    variantId = await getB2bLemonVariantId(input.plan as unknown as B2bPaidPlan);
  } else {
    variantId = await getLemonVariantId(input.plan, interval);
  }
  if (!variantId) throw new Error("LEMON_VARIANT_MISSING");

  const { storeId } = await resolveLemonConfig();
  if (!storeId) throw new Error("LEMON_NOT_CONFIGURED");

  const base = getAppBaseUrl();
  const locale = input.locale || "en";
  const successPath =
    input.tenant === "b2b"
      ? `/${locale}/workshop/billing?success=1&plan=${input.plan}`
      : `/${locale}/app/billing?success=1&plan=${input.plan}&interval=${interval}`;

  const custom: Record<string, string> = {
    user_id: input.userId,
    plan: input.plan,
    interval,
    tenant: input.tenant === "b2b" ? "b2b" : "b2c",
  };
  if (input.workshopId) custom.workshop_id = input.workshopId;

  const res = await lemonFetch<CheckoutResponse>("/checkouts", {
    method: "POST",
    json: {
      data: {
        type: "checkouts",
        attributes: {
          checkout_data: {
            email: input.email,
            name: input.name || undefined,
            custom,
          },
          product_options: { redirect_url: `${base}${successPath}` },
          checkout_options: { embed: false },
        },
        relationships: {
          store: { data: { type: "stores", id: String(storeId) } },
          variant: { data: { type: "variants", id: String(variantId) } },
        },
      },
    },
  });

  const url = res.data?.attributes?.url;
  if (!url) throw new Error("CHECKOUT_URL_MISSING");
  return { url, provider: "lemonsqueezy" };
}

export const lemonAdapter: PaymentProviderAdapter = {
  id: "lemonsqueezy",

  async isConfigured() {
    const c = await resolveLemonConfig();
    return Boolean(c.apiKey && c.storeId);
  },

  async isCheckoutLive() {
    const c = await resolveLemonConfig();
    return Boolean(c.apiKey && c.storeId && c.checkoutEnabled);
  },

  createCheckout: createLemonCheckout,

  async getCustomerPortalUrl(input: PortalInput): Promise<PortalResult> {
    const subId = input.providerSubscriptionId;
    if (!subId) throw new Error("LEMON_SUBSCRIPTION_MISSING");
    const res = await lemonFetch<SubscriptionResponse>(
      `/subscriptions/${subId}`,
    );
    const url = res.data?.attributes?.urls?.customer_portal;
    if (!url) throw new Error("PORTAL_URL_MISSING");
    return { url, provider: "lemonsqueezy" };
  },

  async verifyWebhook(rawBody, signatureHeader) {
    const { webhookSecret } = await resolveLemonConfig();
    if (!webhookSecret || !signatureHeader) return false;
    const digest = createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");
    try {
      const a = Buffer.from(digest, "utf8");
      const b = Buffer.from(signatureHeader.trim(), "utf8");
      if (a.length !== b.length) return false;
      return timingSafeEqual(a, b);
    } catch {
      return false;
    }
  },

  async handleWebhook(rawBody: string): Promise<WebhookHandleResult> {
    let payload: {
      meta?: {
        event_name?: string;
        event_id?: string;
        custom_data?: Record<string, string>;
      };
      data?: Record<string, unknown>;
    };
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return { ok: false, error: "invalid_json" };
    }

    const eventName = payload.meta?.event_name || "unknown";
    const eventId =
      payload.meta?.event_id ||
      `${eventName}:${String((payload.data as { id?: string })?.id || "")}:${rawBody.length}`;

    const custom = payload.meta?.custom_data || {};
    const sub = parseLemonSubscription(payload.data as never, custom);
    const userId = sub?.userId || custom.user_id || custom.userId || null;

    const begun = await beginBillingEvent({
      provider: "lemonsqueezy",
      eventId,
      eventType: eventName,
      userId,
      providerSubscriptionId: sub?.id || null,
      payloadJson: rawBody.slice(0, 50_000),
    });
    if (begun === "duplicate") {
      return { ok: true, duplicate: true };
    }

    try {
      const ended =
        eventName === "subscription_cancelled" ||
        eventName === "subscription_expired";

      if (
        eventName.startsWith("subscription_") ||
        eventName === "subscription_payment_success" ||
        eventName === "subscription_payment_failed" ||
        eventName === "subscription_payment_recovered"
      ) {
        if (!sub) {
          await finishBillingEvent({
            provider: "lemonsqueezy",
            eventId,
            ok: true,
          });
          return { ok: true, ignored: true };
        }

        const status =
          eventName === "subscription_payment_failed"
            ? "past_due"
            : ended
              ? mapLemonStatus("cancelled")
              : mapLemonStatus(sub.status);

        const workshopId =
          sub.workshopId || custom.workshop_id || custom.workshopId || null;
        const isB2b = custom.tenant === "b2b" || Boolean(workshopId);

        if (isB2b) {
          if (!ended) {
            const { mapLemonB2bVariantToPlan } = await import("./plan-mapping");
            const mapped = await mapLemonB2bVariantToPlan(sub.variantId);
            if (!mapped.ok) {
              await finishBillingEvent({
                provider: "lemonsqueezy",
                eventId,
                ok: false,
                errorMessage: mapped.error,
              });
              return { ok: false, error: mapped.error };
            }
          }
          await syncSubscriptionToWorkshop({
            workshopId,
            customerId: sub.customerId,
            subscription: ended
              ? null
              : {
                  ...sub,
                  status: eventName === "subscription_payment_failed" ? "past_due" : sub.status,
                },
          });
        } else if (userId || sub.customerId) {
          // Entitlement plan comes ONLY from configured variant allowlist.
          // Never trust custom_data.plan / fuzzy defaults.
          const { mapLemonB2cVariantToPlan } = await import("./plan-mapping");
          const mapped = await mapLemonB2cVariantToPlan(sub.variantId);
          if (!ended && !mapped.ok) {
            await finishBillingEvent({
              provider: "lemonsqueezy",
              eventId,
              ok: false,
              errorMessage: mapped.error,
            });
            return { ok: false, error: mapped.error };
          }

          await upsertSubscriptionFromProvider({
            userId: userId,
            provider: "lemonsqueezy",
            providerCustomerId: sub.customerId,
            providerSubscriptionId: sub.id,
            providerVariantId: sub.variantId,
            planId: mapped.ok ? mapped.plan : "free",
            status,
            cancelAtPeriodEnd: ended ? true : false,
            canceledAt: ended ? new Date() : null,
            lastPaymentAt:
              eventName === "subscription_payment_success"
                ? new Date()
                : null,
          });
        }
      }

      await finishBillingEvent({
        provider: "lemonsqueezy",
        eventId,
        ok: true,
      });
      return { ok: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "handler_error";
      await finishBillingEvent({
        provider: "lemonsqueezy",
        eventId,
        ok: false,
        errorMessage: message,
      });
      return { ok: false, error: message };
    }
  },
};
