import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  amountsMatchEur,
  buildNowPaymentsOrderId,
  parseNowPaymentsOrderId,
} from "./ipn";

const beginBillingEvent = vi.fn();
const finishBillingEvent = vi.fn();
const activateManualMembership = vi.fn();
const resolvePublicPriceCatalog = vi.fn();

vi.mock("@/features/billing/providers/store", () => ({
  beginBillingEvent: (...args: unknown[]) => beginBillingEvent(...args),
  finishBillingEvent: (...args: unknown[]) => finishBillingEvent(...args),
}));

vi.mock("@/features/billing/plan-membership", () => ({
  activateManualMembership: (...args: unknown[]) =>
    activateManualMembership(...args),
}));

vi.mock("@/features/billing/public-prices", () => ({
  resolvePublicPriceCatalog: () => resolvePublicPriceCatalog(),
}));

vi.mock("./config", () => ({
  resolveNowPaymentsConfig: () => ({ ipnSecret: "test" }),
}));

describe("H4 NOWPayments IPN entitlement integrity", () => {
  beforeEach(() => {
    vi.resetModules();
    beginBillingEvent.mockReset();
    finishBillingEvent.mockReset();
    activateManualMembership.mockReset();
    resolvePublicPriceCatalog.mockReset();
    resolvePublicPriceCatalog.mockResolvedValue({
      yearlyDiscountPercent: 20,
      b2c: {
        free: { monthlyEur: 0, yearlyEur: 0 },
        premium: { monthlyEur: 5.99, yearlyEur: 57.5 },
        pro: { monthlyEur: 12.99, yearlyEur: 124.7 },
      },
      b2b: {},
    });
  });

  async function handle(payload: Record<string, unknown>) {
    const { handleNowPaymentsIpn } = await import("./ipn");
    return handleNowPaymentsIpn(JSON.stringify(payload));
  }

  const orderId = buildNowPaymentsOrderId({
    userId: "11111111-2222-3333-4444-555555555555",
    plan: "premium",
    interval: "monthly",
  });

  it("valid payment grants exactly one entitlement", async () => {
    beginBillingEvent.mockResolvedValue("new");
    activateManualMembership.mockResolvedValue({
      plan: "premium",
      planExpiresAt: new Date(),
    });
    const result = await handle({
      payment_id: 1001,
      payment_status: "finished",
      order_id: orderId,
      price_amount: 5.99,
      price_currency: "eur",
    });
    expect(result).toEqual({ ok: true });
    expect(beginBillingEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        eventId: "1001",
        provider: "nowpayments",
      }),
    );
    expect(activateManualMembership).toHaveBeenCalledTimes(1);
  });

  it("duplicate finished does not grant again", async () => {
    beginBillingEvent.mockResolvedValue("duplicate");
    const result = await handle({
      payment_id: 1001,
      payment_status: "finished",
      order_id: orderId,
      price_amount: 5.99,
      price_currency: "eur",
    });
    expect(result).toEqual({ ok: true, duplicate: true });
    expect(activateManualMembership).not.toHaveBeenCalled();
  });

  it("finished then confirmed grants only once (same payment_id lock)", async () => {
    beginBillingEvent
      .mockResolvedValueOnce("new")
      .mockResolvedValueOnce("duplicate");
    activateManualMembership.mockResolvedValue({
      plan: "premium",
      planExpiresAt: new Date(),
    });

    const finished = await handle({
      payment_id: 2002,
      payment_status: "finished",
      order_id: orderId,
      price_amount: 5.99,
      price_currency: "eur",
    });
    const confirmed = await handle({
      payment_id: 2002,
      payment_status: "confirmed",
      order_id: orderId,
      price_amount: 5.99,
      price_currency: "eur",
    });
    expect(finished.ok).toBe(true);
    expect(confirmed).toEqual({ ok: true, duplicate: true });
    expect(activateManualMembership).toHaveBeenCalledTimes(1);
    expect(beginBillingEvent.mock.calls[0][0].eventId).toBe("2002");
    expect(beginBillingEvent.mock.calls[1][0].eventId).toBe("2002");
  });

  it("duplicate confirmed is idempotent", async () => {
    beginBillingEvent.mockResolvedValue("duplicate");
    const result = await handle({
      payment_id: 3003,
      payment_status: "confirmed",
      order_id: orderId,
      price_amount: 5.99,
      price_currency: "eur",
    });
    expect(result.duplicate).toBe(true);
    expect(activateManualMembership).not.toHaveBeenCalled();
  });

  it("wrong amount grants no entitlement", async () => {
    beginBillingEvent.mockResolvedValue("new");
    const result = await handle({
      payment_id: 4004,
      payment_status: "finished",
      order_id: orderId,
      price_amount: 0.01,
      price_currency: "eur",
    });
    expect(result).toEqual({ ok: false, error: "amount_mismatch" });
    expect(activateManualMembership).not.toHaveBeenCalled();
  });

  it("wrong currency grants no entitlement", async () => {
    beginBillingEvent.mockResolvedValue("new");
    const result = await handle({
      payment_id: 5005,
      payment_status: "finished",
      order_id: orderId,
      price_amount: 5.99,
      price_currency: "usd",
    });
    expect(result).toEqual({ ok: false, error: "currency_mismatch" });
    expect(activateManualMembership).not.toHaveBeenCalled();
  });

  it("unknown order grants no entitlement", async () => {
    beginBillingEvent.mockResolvedValue("new");
    const result = await handle({
      payment_id: 6006,
      payment_status: "finished",
      order_id: "garbage",
      price_amount: 5.99,
      price_currency: "eur",
    });
    expect(result).toEqual({ ok: false, error: "unparseable_order_id" });
    expect(activateManualMembership).not.toHaveBeenCalled();
  });

  it("replay of processed payment is duplicate", async () => {
    beginBillingEvent.mockResolvedValue("duplicate");
    const result = await handle({
      payment_id: 1001,
      payment_status: "finished",
      order_id: orderId,
      price_amount: 5.99,
      price_currency: "eur",
    });
    expect(result.duplicate).toBe(true);
    expect(activateManualMembership).not.toHaveBeenCalled();
  });

  it("amountsMatchEur allows tiny rounding drift", () => {
    expect(amountsMatchEur(5.99, 5.99)).toBe(true);
    expect(amountsMatchEur(5.991, 5.99)).toBe(true);
    expect(amountsMatchEur(1, 5.99)).toBe(false);
  });

  it("parse rejects free plan order ids", () => {
    expect(parseNowPaymentsOrderId("cc:u:free:monthly")).toBeNull();
  });
});
