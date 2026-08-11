import { createHmac } from "crypto";
import { describe, expect, it } from "vitest";
import {
  buildNowPaymentsOrderId,
  monthsForInterval,
  parseNowPaymentsOrderId,
  verifyNowPaymentsIpn,
} from "@/features/billing/nowpayments/ipn";

describe("nowpayments order id", () => {
  it("round-trips user/plan/interval", () => {
    const id = buildNowPaymentsOrderId({
      userId: "11111111-2222-3333-4444-555555555555",
      plan: "premium",
      interval: "yearly",
    });
    expect(parseNowPaymentsOrderId(id)).toEqual({
      userId: "11111111-2222-3333-4444-555555555555",
      plan: "premium",
      interval: "yearly",
    });
  });

  it("rejects garbage", () => {
    expect(parseNowPaymentsOrderId("nope")).toBeNull();
    expect(parseNowPaymentsOrderId("cc:x:free:monthly")).toBeNull();
  });

  it("maps interval to months", () => {
    expect(monthsForInterval("monthly")).toBe(1);
    expect(monthsForInterval("yearly")).toBe(12);
  });
});

describe("nowpayments IPN signature", () => {
  it("accepts valid HMAC-SHA512 over sorted JSON", () => {
    process.env.NOWPAYMENTS_IPN_SECRET = "test-secret";
    const body = {
      payment_status: "finished",
      payment_id: 42,
      order_id: "cc:u:premium:monthly",
    };
    const sorted = JSON.stringify(body, Object.keys(body).sort());
    const sig = createHmac("sha512", "test-secret")
      .update(sorted)
      .digest("hex");
    expect(verifyNowPaymentsIpn(JSON.stringify(body), sig)).toBe(true);
    expect(verifyNowPaymentsIpn(JSON.stringify(body), "bad")).toBe(false);
  });
});
