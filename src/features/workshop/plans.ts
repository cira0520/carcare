import type { WorkshopPlan } from "@/lib/db/schema/workshop";
import { WORKSHOP_PLANS } from "@/lib/db/schema/workshop";
import { resolveLemonConfig } from "@/features/billing/lemon-config";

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
      // Business starts here; higher tiers scale by seats/capabilities.
      priceEur: 29.99,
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

export async function getB2bLemonVariantId(
  plan: B2bPaidPlan,
): Promise<string | null> {
  const c = await resolveLemonConfig();
  if (plan === "starter") return c.variantB2bStarter;
  if (plan === "professional") return c.variantB2bPro;
  return c.variantB2bBusiness;
}

/** @deprecated Use getB2bLemonVariantId */
export const getB2bStripePriceId = getB2bLemonVariantId;

export async function workshopPlanFromLemonVariantId(
  variantId: string | null | undefined,
): Promise<WorkshopPlan | null> {
  if (!variantId) return null;
  const id = String(variantId);
  const c = await resolveLemonConfig();
  if (c.variantB2bStarter && id === c.variantB2bStarter) return "starter";
  if (c.variantB2bPro && id === c.variantB2bPro) return "professional";
  if (c.variantB2bBusiness && id === c.variantB2bBusiness) return "business";
  return null;
}

/** @deprecated Use workshopPlanFromLemonVariantId */
export const workshopPlanFromStripePriceId = workshopPlanFromLemonVariantId;
