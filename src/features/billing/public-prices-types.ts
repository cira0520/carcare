/** Client-safe public price catalog types (no DB imports). */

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
