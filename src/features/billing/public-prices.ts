import {
  getPlanCatalogOverrides,
  resolveAllUserPlans,
  resolveAllWorkshopPlans,
} from "@/features/billing/plan-catalog";
import type {
  PublicPlanPrice,
  PublicPriceCatalog,
} from "@/features/billing/public-prices-types";

export type { PublicPlanPrice, PublicPriceCatalog } from "@/features/billing/public-prices-types";
export { DEFAULT_PLAN_PRICES } from "@/features/billing/public-prices-types";

export const DEFAULT_YEARLY_DISCOUNT_PERCENT = 20;

export function normalizeYearlyDiscountPercent(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return DEFAULT_YEARLY_DISCOUNT_PERCENT;
  return Math.min(90, Math.max(0, Math.round(n * 100) / 100));
}

/** Year prepaid = monthly × 12 × (1 − discount%). */
export function yearlyPriceFromMonthly(
  monthlyEur: number | null | undefined,
  discountPercent: number = DEFAULT_YEARLY_DISCOUNT_PERCENT,
): number | null {
  if (monthlyEur == null || monthlyEur <= 0) return null;
  const discount = normalizeYearlyDiscountPercent(discountPercent);
  const yearly = monthlyEur * 12 * (1 - discount / 100);
  return Math.round(yearly * 100) / 100;
}

export function yearlyListFromMonthly(
  monthlyEur: number | null | undefined,
): number | null {
  if (monthlyEur == null || monthlyEur <= 0) return null;
  return Math.round(monthlyEur * 12 * 100) / 100;
}

export function effectiveMonthlyFromYearly(
  yearlyEur: number | null | undefined,
): number | null {
  if (yearlyEur == null || yearlyEur <= 0) return null;
  return Math.round((yearlyEur / 12) * 100) / 100;
}

function toPublicPlan(
  id: string,
  monthlyEur: number | null,
  discountPercent: number,
): PublicPlanPrice {
  const yearlyListEur = yearlyListFromMonthly(monthlyEur);
  const yearlyEur = yearlyPriceFromMonthly(monthlyEur, discountPercent);
  return {
    id,
    monthlyEur,
    yearlyListEur,
    yearlyEur,
    yearlyEffectiveMonthlyEur: effectiveMonthlyFromYearly(yearlyEur),
  };
}

export async function resolvePublicPriceCatalog(): Promise<PublicPriceCatalog> {
  const [overrides, b2c, b2b] = await Promise.all([
    getPlanCatalogOverrides(),
    resolveAllUserPlans(),
    resolveAllWorkshopPlans(),
  ]);
  const discount = normalizeYearlyDiscountPercent(
    overrides.yearlyDiscountPercent,
  );

  return {
    yearlyDiscountPercent: discount,
    b2c: {
      free: toPublicPlan("free", b2c.free.priceEur, discount),
      premium: toPublicPlan("premium", b2c.premium.priceEur, discount),
      pro: toPublicPlan("pro", b2c.pro.priceEur, discount),
    },
    b2b: {
      starter: toPublicPlan("starter", b2b.starter.priceEur, discount),
      professional: toPublicPlan(
        "professional",
        b2b.professional.priceEur,
        discount,
      ),
      business: toPublicPlan("business", b2b.business.priceEur, discount),
      enterprise: toPublicPlan("enterprise", b2b.enterprise.priceEur, discount),
    },
  };
}

export function formatEur(amount: number | null | undefined): string {
  if (amount == null) return "—";
  return amount.toFixed(2);
}
