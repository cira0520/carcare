import { createHmac, timingSafeEqual } from "crypto";
import {
  isBillingInterval,
  isPaidPlan,
  type BillingInterval,
  type PaidPlan,
} from "@/features/billing/plans";
import { activateManualMembership } from "@/features/billing/plan-membership";
import { resolvePublicPriceCatalog } from "@/features/billing/public-prices";
import {
  beginBillingEvent,
  finishBillingEvent,
} from "@/features/billing/providers/store";
import { resolveNowPaymentsConfig } from "./config";

export const NOWPAYMENTS_PROVIDER = "nowpayments" as const;

/** Paid statuses that should unlock the plan. */
const PAID_STATUSES = new Set(["finished", "confirmed"]);

/** Allow tiny float / rounding drift vs catalog EUR prices. */
const AMOUNT_TOLERANCE_EUR = 0.05;

export type NowPaymentsOrder = {
  userId: string;
  plan: PaidPlan;
  interval: BillingInterval;
};

/**
 * Compact merchant order id — parsed back in IPN.
 * Format: cc:{userId}:{plan}:{interval}
 */
export function buildNowPaymentsOrderId(input: NowPaymentsOrder): string {
  return `cc:${input.userId}:${input.plan}:${input.interval}`;
}

export function parseNowPaymentsOrderId(
  orderId: string | null | undefined,
): NowPaymentsOrder | null {
  if (!orderId) return null;
  const parts = orderId.trim().split(":");
  if (parts.length < 4 || parts[0] !== "cc") return null;
  const userId = parts[1];
  const plan = parts[2];
  const interval = parts[3];
  if (!userId || !isPaidPlan(plan) || !isBillingInterval(interval)) return null;
  return { userId, plan, interval };
}

export function monthsForInterval(interval: BillingInterval): number {
  return interval === "yearly" ? 12 : 1;
}

export function amountsMatchEur(
  paid: number,
  expected: number,
  tolerance = AMOUNT_TOLERANCE_EUR,
): boolean {
  if (!Number.isFinite(paid) || !Number.isFinite(expected)) return false;
  if (expected <= 0 || paid <= 0) return false;
  return Math.abs(paid - expected) <= tolerance;
}

/**
 * Verify paid fiat amount/currency against the server-side public price catalog.
 * Never trust client-supplied plan prices from the webhook beyond order_id keys.
 */
export async function verifyNowPaymentsPaidAmount(input: {
  plan: PaidPlan;
  interval: BillingInterval;
  priceAmount: number | string | null | undefined;
  priceCurrency: string | null | undefined;
}): Promise<{ ok: true; expectedEur: number } | { ok: false; error: string }> {
  const currency = String(input.priceCurrency || "")
    .trim()
    .toLowerCase();
  if (currency !== "eur") {
    return { ok: false, error: "currency_mismatch" };
  }

  const paid = Number(input.priceAmount);
  if (!Number.isFinite(paid) || paid <= 0) {
    return { ok: false, error: "amount_missing" };
  }

  const catalog = await resolvePublicPriceCatalog();
  const row = catalog.b2c[input.plan];
  const expected =
    input.interval === "yearly" ? row.yearlyEur : row.monthlyEur;
  if (expected == null || expected <= 0) {
    return { ok: false, error: "catalog_price_missing" };
  }

  if (!amountsMatchEur(paid, expected)) {
    return { ok: false, error: "amount_mismatch" };
  }

  return { ok: true, expectedEur: expected };
}

/**
 * Verify x-nowpayments-sig = HMAC-SHA512(JSON.stringify(sortedKeys(body)), ipnSecret)
 * @see https://nowpayments.zendesk.com/hc/en-us/articles/21395546303389-IPN-and-how-to-setup
 */
export function verifyNowPaymentsIpn(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  const { ipnSecret } = resolveNowPaymentsConfig();
  if (!ipnSecret || !signatureHeader) return false;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return false;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return false;
  }

  const sorted = JSON.stringify(
    parsed as Record<string, unknown>,
    Object.keys(parsed as Record<string, unknown>).sort(),
  );
  const expected = createHmac("sha512", ipnSecret)
    .update(sorted)
    .digest("hex");

  try {
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(signatureHeader.trim(), "utf8");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export type NowPaymentsIpnPayload = {
  payment_id?: string | number;
  invoice_id?: string | number;
  payment_status?: string;
  order_id?: string;
  price_amount?: number | string;
  price_currency?: string;
  pay_amount?: number | string;
  pay_currency?: string;
  actually_paid?: number | string;
  [key: string]: unknown;
};

export type HandleIpnResult = {
  ok: boolean;
  ignored?: boolean;
  duplicate?: boolean;
  error?: string;
};

export async function handleNowPaymentsIpn(
  rawBody: string,
): Promise<HandleIpnResult> {
  let payload: NowPaymentsIpnPayload;
  try {
    payload = JSON.parse(rawBody) as NowPaymentsIpnPayload;
  } catch {
    return { ok: false, error: "invalid_json" };
  }

  const status = String(payload.payment_status || "").toLowerCase();
  const paymentId = String(payload.payment_id ?? "").trim();
  if (!paymentId) {
    return { ok: false, error: "missing_payment_id" };
  }

  const order = parseNowPaymentsOrderId(
    typeof payload.order_id === "string" ? payload.order_id : null,
  );

  // Non-paid statuses must not claim the payment_id entitlement lock.
  if (!PAID_STATUSES.has(status)) {
    return { ok: true, ignored: true };
  }

  // Idempotency key = provider payment_id only so finished+confirmed cannot
  // grant two extensions.
  const eventId = paymentId;
  const begun = await beginBillingEvent({
    provider: NOWPAYMENTS_PROVIDER,
    eventId,
    eventType: `payment.${status || "unknown"}`,
    userId: order?.userId ?? null,
    providerSubscriptionId: paymentId,
    payloadJson: rawBody.slice(0, 50_000),
  });
  if (begun === "duplicate") {
    return { ok: true, duplicate: true };
  }

  try {
    if (!order) {
      await finishBillingEvent({
        provider: NOWPAYMENTS_PROVIDER,
        eventId,
        ok: false,
        errorMessage: "unparseable_order_id",
      });
      return { ok: false, error: "unparseable_order_id" };
    }

    const amountCheck = await verifyNowPaymentsPaidAmount({
      plan: order.plan,
      interval: order.interval,
      priceAmount: payload.price_amount,
      priceCurrency: payload.price_currency,
    });
    if (!amountCheck.ok) {
      await finishBillingEvent({
        provider: NOWPAYMENTS_PROVIDER,
        eventId,
        ok: false,
        errorMessage: amountCheck.error,
      });
      return { ok: false, error: amountCheck.error };
    }

    await activateManualMembership({
      userId: order.userId,
      plan: order.plan,
      months: monthsForInterval(order.interval),
      extend: true,
      source: "nowpayments",
    });

    await finishBillingEvent({
      provider: NOWPAYMENTS_PROVIDER,
      eventId,
      ok: true,
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "ipn_failed";
    await finishBillingEvent({
      provider: NOWPAYMENTS_PROVIDER,
      eventId,
      ok: false,
      errorMessage: message,
    });
    return { ok: false, error: message };
  }
}
