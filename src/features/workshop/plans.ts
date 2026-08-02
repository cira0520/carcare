import type { WorkshopPlan } from "@/lib/db/schema/workshop";
import { WORKSHOP_PLANS } from "@/lib/db/schema/workshop";

export { WORKSHOP_PLANS };

export type WorkshopEntitlements = {
  maxUsers: number | null;
  aiMonthly: number;
  aiAdvanced: boolean;
  photos: boolean;
  advancedStats: boolean;
  multiBranch: boolean;
  apiAccess: boolean;
  priceEur: number | null;
};

export const WORKSHOP_ENTITLEMENTS: Record<WorkshopPlan, WorkshopEntitlements> =
  {
    starter: {
      maxUsers: 2,
      aiMonthly: 100,
      aiAdvanced: false,
      photos: false,
      advancedStats: false,
      multiBranch: false,
      apiAccess: false,
      priceEur: 19.99,
    },
    professional: {
      maxUsers: 10,
      aiMonthly: 1000,
      aiAdvanced: false,
      photos: true,
      advancedStats: true,
      multiBranch: false,
      apiAccess: false,
      priceEur: 49.99,
    },
    business: {
      maxUsers: null,
      aiMonthly: 5000,
      aiAdvanced: true,
      photos: true,
      advancedStats: true,
      multiBranch: true,
      apiAccess: true,
      priceEur: 99.99,
    },
    enterprise: {
      maxUsers: null,
      aiMonthly: 50_000,
      aiAdvanced: true,
      photos: true,
      advancedStats: true,
      multiBranch: true,
      apiAccess: true,
      priceEur: null,
    },
  };

export function normalizeWorkshopPlan(value: unknown): WorkshopPlan {
  if (
    typeof value === "string" &&
    (WORKSHOP_PLANS as readonly string[]).includes(value)
  ) {
    return value as WorkshopPlan;
  }
  return "starter";
}

export function getWorkshopEntitlements(
  plan: WorkshopPlan | string | null | undefined,
): WorkshopEntitlements {
  return WORKSHOP_ENTITLEMENTS[normalizeWorkshopPlan(plan)];
}

export type B2bPaidPlan = "starter" | "professional" | "business";

export function isB2bPaidPlan(value: unknown): value is B2bPaidPlan {
  return (
    value === "starter" || value === "professional" || value === "business"
  );
}

export function getB2bStripePriceId(plan: B2bPaidPlan): string | null {
  const map: Record<B2bPaidPlan, string> = {
    starter: "STRIPE_PRICE_B2B_STARTER",
    professional: "STRIPE_PRICE_B2B_PRO",
    business: "STRIPE_PRICE_B2B_BUSINESS",
  };
  return process.env[map[plan]]?.trim() || null;
}

export function workshopPlanFromStripePriceId(
  priceId: string | null | undefined,
): WorkshopPlan | null {
  if (!priceId) return null;
  const starter = process.env.STRIPE_PRICE_B2B_STARTER?.trim();
  const pro = process.env.STRIPE_PRICE_B2B_PRO?.trim();
  const business = process.env.STRIPE_PRICE_B2B_BUSINESS?.trim();
  if (starter && priceId === starter) return "starter";
  if (pro && priceId === pro) return "professional";
  if (business && priceId === business) return "business";
  return null;
}
