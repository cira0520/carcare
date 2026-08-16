import { createHmac, timingSafeEqual } from "crypto";
import type { BillingInterval, PaidPlan } from "@/features/billing/plans";
import { getAppBaseUrl } from "./config";
import {
  fastSpringProductPathFor,
  mapFastSpringProductToPlan,
} from "./plan-mapping";
import { mapFastSpringStatus } from "./status";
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

type FastSpringConfig = {
  username: string | null;
  password: string | null;
  webhookSecret: string | null;
  storefront: string | null;
  checkoutEnabled: boolean;
  premiumMonthly: string | null;
  premiumYearly: string | null;
  proMonthly: string | null;
  proYearly: string | null;
};

function pickEnv(...keys: string[]): string | null {
  for (const key of keys) {
    const v = process.env[key]?.trim();
    if (v) return v;
  }
  return null;
}

export function resolveFastSpringConfig(): FastSpringConfig {
  const checkoutEnabled =
    (process.env.FASTSPRING_CHECKOUT_ENABLED ?? "false")
      .trim()
      .toLowerCase() === "true";
  return {
    username: pickEnv("FASTSPRING_USERNAME", "FASTSPRING_API_USERNAME"),
    password: pickEnv("FASTSPRING_PASSWORD", "FASTSPRING_API_PASSWORD"),
    webhookSecret: pickEnv("FASTSPRING_WEBHOOK_SECRET"),
    storefront: pickEnv("FASTSPRING_STOREFRONT"),
    checkoutEnabled,
    premiumMonthly: pickEnv(
      "FASTSPRING_PREMIUM_MONTHLY_ID",
      "FASTSPRING_VARIANT_PREMIUM",
    ),
    premiumYearly: pickEnv(
      "FASTSPRING_PREMIUM_YEARLY_ID",
      "FASTSPRING_VARIANT_PREMIUM_YEARLY",
    ),
    proMonthly: pickEnv("FASTSPRING_PRO_MONTHLY_ID", "FASTSPRING_VARIANT_PRO"),
    proYearly: pickEnv(
      "FASTSPRING_PRO_YEARLY_ID",
      "FASTSPRING_VARIANT_PRO_YEARLY",
    ),
  };
}

function productPathFor(
  cfg: FastSpringConfig,
  plan: PaidPlan,
  interval: BillingInterval,
): string | null {
  return fastSpringProductPathFor(plan, interval, cfg);
}

async function fastspringFetch<T>(
  path: string,
  init?: RequestInit & { json?: unknown },
): Promise<T> {
  const cfg = resolveFastSpringConfig();
  if (!cfg.username || !cfg.password) {
    throw new Error("FASTSPRING_NOT_CONFIGURED");
  }
  const auth = Buffer.from(`${cfg.username}:${cfg.password}`).toString(
    "base64",
  );
  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Basic ${auth}`,
    ...(init?.headers as Record<string, string> | undefined),
  };
  let body = init?.body;
  if (init?.json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(init.json);
  }
  const res = await fetch(`https://api.fastspring.com${path}`, {
    ...init,
    headers,
    body,
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const err = new Error(`FASTSPRING_API_${res.status}`);
    (err as Error & { detail?: unknown }).detail = data;
    throw err;
  }
  return data as T;
}

/**
 * Official FastSpring message security:
 * HMAC-SHA256 of raw body with webhook secret, digest base64 → X-FS-Signature
 * https://developer.fastspring.com/reference/message-security
 */
export function verifyFastSpringSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): boolean {
  if (!signatureHeader || !secret) return false;
  const computed = createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("base64");
  try {
    const a = Buffer.from(computed, "utf8");
    const b = Buffer.from(signatureHeader.trim(), "utf8");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

type FsEvent = {
  id?: string;
  type?: string;
  created?: number;
  data?: Record<string, unknown>;
};

export const fastspringAdapter: PaymentProviderAdapter = {
  id: "fastspring",

  async isConfigured() {
    const c = resolveFastSpringConfig();
    return Boolean(c.username && c.password && (c.premiumMonthly || c.storefront));
  },

  async isCheckoutLive() {
    const c = resolveFastSpringConfig();
    return (
      Boolean(c.username && c.password) &&
      c.checkoutEnabled &&
      Boolean(c.premiumMonthly || c.proMonthly)
    );
  },

  async createCheckout(input: CheckoutInput): Promise<CheckoutResult> {
    const cfg = resolveFastSpringConfig();
    const product = productPathFor(cfg, input.plan, input.interval);
    if (!product) throw new Error("FASTSPRING_PRODUCT_MISSING");

    const base = getAppBaseUrl();
    const locale = input.locale || "en";

    // Prefer API session when credentials exist (server-side, no secrets to client).
    if (cfg.username && cfg.password) {
      const session = await fastspringFetch<{ id?: string; account?: string }>(
        "/sessions",
        {
          method: "POST",
          json: {
            account: {
              contact: {
                email: input.email,
                firstName: input.name || undefined,
              },
            },
            items: [{ product, quantity: 1 }],
            tags: {
              user_id: input.userId,
              plan: input.plan,
              interval: input.interval,
              tenant: input.tenant === "b2b" ? "b2b" : "b2c",
              ...(input.workshopId ? { workshop_id: input.workshopId } : {}),
            },
          },
        },
      );

      const storefront = cfg.storefront || "carcare";
      // Session checkout URL pattern used by FastSpring storefronts
      const url = `https://${storefront}.onfastspring.com/session/${session.id}`;
      if (!session.id) {
        // Fallback: popup product path with tags encoded in return URL only for UX;
        // activation still requires webhook.
        return {
          url: `https://${storefront}.onfastspring.com/${product}`,
          provider: "fastspring",
        };
      }
      void base;
      void locale;
      return { url, provider: "fastspring" };
    }

    throw new Error("FASTSPRING_NOT_CONFIGURED");
  },

  async getCustomerPortalUrl(input: PortalInput): Promise<PortalResult> {
    const cfg = resolveFastSpringConfig();
    const storefront = cfg.storefront || "carcare";
    // FastSpring account management / subscription portal
    if (input.providerSubscriptionId) {
      return {
        url: `https://${storefront}.onfastspring.com/account`,
        provider: "fastspring",
      };
    }
    return {
      url: `https://${storefront}.onfastspring.com/account`,
      provider: "fastspring",
    };
  },

  async verifyWebhook(rawBody, signatureHeader) {
    const { webhookSecret } = resolveFastSpringConfig();
    if (!webhookSecret) return false;
    return verifyFastSpringSignature(rawBody, signatureHeader, webhookSecret);
  },

  async handleWebhook(rawBody: string): Promise<WebhookHandleResult> {
    let envelope: { events?: FsEvent[] };
    try {
      envelope = JSON.parse(rawBody);
    } catch {
      return { ok: false, error: "invalid_json" };
    }

    const events = Array.isArray(envelope.events) ? envelope.events : [];
    if (events.length === 0) {
      return { ok: true, ignored: true };
    }

    for (const event of events) {
      const eventId = String(event.id || `${event.type}:${event.created}`);
      const eventType = String(event.type || "unknown");
      const data = (event.data || {}) as Record<string, unknown>;
      const tags = (data.tags || {}) as Record<string, string>;
      const userId =
        tags.user_id ||
        tags.userId ||
        (typeof data.tags === "object" && data.tags
          ? String((data.tags as Record<string, string>).user_id || "")
          : "") ||
        null;
      const resolvedUserId = userId && userId.length > 0 ? userId : null;

      const subId =
        (data.subscription as string) ||
        (data.id as string) ||
        ((data.subscription as Record<string, unknown>)?.id as string) ||
        null;

      const begun = await beginBillingEvent({
        provider: "fastspring",
        eventId,
        eventType,
        userId: resolvedUserId,
        providerSubscriptionId: subId ? String(subId) : null,
        payloadJson: JSON.stringify(event).slice(0, 50_000),
      });
      if (begun === "duplicate") continue;

      try {
        // Only trust provider product path — never tags.plan / client plan names.
        const productPath =
          (data.product as string) ||
          ((data.items as Array<{ product?: string }>)?.[0]?.product) ||
          null;
        const mapped = mapFastSpringProductToPlan(productPath);

        const rawStatus = String(
          data.state || data.subscriptionState || "active",
        );
        let status = mapFastSpringStatus(rawStatus);

        if (
          eventType === "subscription.activated" ||
          eventType === "subscription.charge.completed" ||
          eventType === "order.completed"
        ) {
          status = status === "inactive" ? "active" : status;
        }
        if (
          eventType === "subscription.canceled" ||
          eventType === "subscription.deactivated"
        ) {
          status =
            eventType === "subscription.canceled" ? "canceled" : "expired";
        }
        if (eventType === "return.created") {
          // refund — do not wipe history; mark failed/past if needed
          status = "canceled";
        }

        const account = data.account as Record<string, unknown> | string | undefined;
        const customerId =
          typeof account === "string"
            ? account
            : account && typeof account === "object"
              ? String(account.id || account.account || "") || null
              : null;

        const grantsPaid =
          status === "active" ||
          status === "past_due";

        if (grantsPaid && !mapped.ok) {
          await finishBillingEvent({
            provider: "fastspring",
            eventId,
            ok: false,
            errorMessage: mapped.error,
          });
          continue;
        }

        if (resolvedUserId || subId) {
          await upsertSubscriptionFromProvider({
            userId: resolvedUserId,
            provider: "fastspring",
            providerCustomerId: customerId,
            providerSubscriptionId: subId ? String(subId) : null,
            providerOrderId: data.order ? String(data.order) : null,
            providerProductId: productPath,
            // Fail-closed: only allowlisted product paths set a paid plan.
            planId: mapped.ok ? mapped.plan : "free",
            status,
            cancelAtPeriodEnd:
              eventType === "subscription.canceled" ? true : false,
            canceledAt:
              eventType === "subscription.canceled" ||
              eventType === "subscription.deactivated"
                ? new Date()
                : null,
            lastPaymentAt:
              eventType === "subscription.charge.completed" ||
              eventType === "order.completed"
                ? new Date()
                : null,
            currentPeriodEnd: data.nextChargeDate
              ? new Date(String(data.nextChargeDate))
              : data.next
                ? new Date(Number(data.next) * 1000)
                : null,
          });
        }

        await finishBillingEvent({
          provider: "fastspring",
          eventId,
          ok: true,
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "handler_error";
        await finishBillingEvent({
          provider: "fastspring",
          eventId,
          ok: false,
          errorMessage: message,
        });
        return { ok: false, error: message };
      }
    }

    return { ok: true };
  },
};
