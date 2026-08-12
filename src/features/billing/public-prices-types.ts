/** Client-safe public price catalog types (no DB imports). */

/** Default list prices when catalog / admin overrides are missing. */
export const DEFAULT_PLAN_PRICES = {
  free: 0,
  premium: 5.99,
  pro: 14.99,
  /** Public landing “Business” = B2B starter */
  business: 49.99,
  b2bStarter: 49.99,
  b2bProfessional: 79.99,
  b2bBusiness: 129.99,
} as const;

export type PublicPlanPrice = {
  id: string;
  monthlyEur: number | null;
  yearlyListEur: number | null;
  yearlyEur: number | null;
  yearlyEffectiveMonthlyEur: number | null;
};

export type PublicPriceCatalog = {
  yearlyDiscountPercent: number;
  b2c: {
    free: PublicPlanPrice;
    premium: PublicPlanPrice;
    pro: PublicPlanPrice;
  };
  b2b: {
    starter: PublicPlanPrice;
    professional: PublicPlanPrice;
    business: PublicPlanPrice;
    enterprise: PublicPlanPrice;
  };
};
