import { describe, expect, it, vi } from "vitest";
import {
  mapFastSpringProductToPlan,
  mapLemonB2cVariantToPlan,
  mapLemonB2bVariantToPlan,
} from "./plan-mapping";

vi.mock("@/features/billing/plans", async () => {
  const actual = await vi.importActual<typeof import("@/features/billing/plans")>(
    "@/features/billing/plans",
  );
  return {
    ...actual,
    planFromLemonVariantId: vi.fn(async (variantId: string | null | undefined) => {
      if (variantId === "var-free") return "free";
      if (variantId === "var-plus") return "premium";
      if (variantId === "var-pro") return "pro";
      return "free";
    }),
  };
});

vi.mock("@/features/workshop/plans", async () => {
  const actual = await vi.importActual<
    typeof import("@/features/workshop/plans")
  >("@/features/workshop/plans");
  return {
    ...actual,
    workshopPlanFromLemonVariantId: vi.fn(
      async (variantId: string | null | undefined) => {
        if (variantId === "var-b2b-starter") return "starter";
        if (variantId === "var-b2b-pro") return "professional";
        if (variantId === "var-b2b-business") return "business";
        return null;
      },
    ),
  };
});

describe("H5 fail-closed plan mapping", () => {
  const allowlist = {
    premiumMonthly: "carcare-plus-monthly",
    premiumYearly: "carcare-plus-yearly",
    proMonthly: "carcare-pro-monthly",
    proYearly: "carcare-pro-yearly",
  };

  it("maps known Free (missing paid variant) as rejected for paid grant path", async () => {
    const result = await mapLemonB2cVariantToPlan("var-free");
    expect(result.ok).toBe(false);
  });

  it("maps known Plus (premium) correctly", async () => {
    expect(await mapLemonB2cVariantToPlan("var-plus")).toEqual({
      ok: true,
      plan: "premium",
    });
  });

  it("maps known Pro correctly", async () => {
    expect(await mapLemonB2cVariantToPlan("var-pro")).toEqual({
      ok: true,
      plan: "pro",
    });
  });

  it("maps known Business correctly", async () => {
    expect(await mapLemonB2bVariantToPlan("var-b2b-business")).toEqual({
      ok: true,
      plan: "business",
    });
  });

  it("rejects unknown product", () => {
    expect(mapFastSpringProductToPlan("totally-unknown", allowlist)).toEqual({
      ok: false,
      error: "unknown_product",
    });
  });

  it("rejects unknown variant", async () => {
    expect(await mapLemonB2cVariantToPlan("var-unknown")).toEqual({
      ok: false,
      error: "unknown_product",
    });
  });

  it("rejects malicious product string containing pro", () => {
    expect(
      mapFastSpringProductToPlan("evil-pro-upgrade", allowlist),
    ).toEqual({ ok: false, error: "unknown_product" });
  });

  it("rejects missing product id", () => {
    expect(mapFastSpringProductToPlan(null, allowlist)).toEqual({
      ok: false,
      error: "missing_product_id",
    });
    expect(mapFastSpringProductToPlan("", allowlist)).toEqual({
      ok: false,
      error: "missing_product_id",
    });
  });

  it("ignores client-supplied plan name strings", () => {
    expect(mapFastSpringProductToPlan("pro", allowlist)).toEqual({
      ok: false,
      error: "unknown_product",
    });
    expect(mapFastSpringProductToPlan("premium", allowlist)).toEqual({
      ok: false,
      error: "unknown_product",
    });
  });

  it("maps exact FastSpring allowlist paths", () => {
    expect(
      mapFastSpringProductToPlan("carcare-plus-monthly", allowlist),
    ).toEqual({ ok: true, plan: "premium" });
    expect(
      mapFastSpringProductToPlan("carcare-pro-yearly", allowlist),
    ).toEqual({ ok: true, plan: "pro" });
  });
});
