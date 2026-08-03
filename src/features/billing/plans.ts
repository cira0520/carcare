import type { UserPlan } from "@/lib/db/schema/users";
import { USER_PLANS } from "@/lib/db/schema/users";
import { resolveStripeConfig } from "./stripe-config";

export {
  isStripeConfigured,
  isStripeCheckoutLive,
} from "./stripe-config";

export function isUserPlan(value: unknown): value is UserPlan {
  return (
    typeof value === "string" &&
    (USER_PLANS as readonly string[]).includes(value)
  );
}

export function normalizeUserPlan(value: unknown): UserPlan {
  return isUserPlan(value) ? value : "free";
}

export type MarketplaceTrustTierCap = "basic" | "verified" | "certified";

export type PlanEntitlements = {
  maxVehicles: number;
  aiMonthly: number;
  aiHistory: number | null;
  aiAdvanced: boolean;
  storageBytes: number;
  pdfReports: boolean;
  priceEur: number | null;
  /** Active marketplace listings allowed (published). */
  maxListings: number;
  /** Highest trust tier the plan may publish. */
  marketplaceMaxTrustTier: MarketplaceTrustTierCap;
  /** CarCare Verified badge on listings (Verified+). */
  marketplaceVerifiedBadge: boolean;
  /** CarCare Certified badge path (inspection-grade). */
  marketplaceCertifiedBadge: boolean;
  /** AI listing copy + buyer assistant. */
  marketplaceAi: boolean;
};

export const PLAN_ENTITLEMENTS: Record<UserPlan, PlanEntitlements> = {
  free: {
    maxVehicles: 1,
    aiMonthly: 10,
    aiHistory: 5,
    aiAdvanced: false,
    storageBytes: 500 * 1024 * 1024,
    pdfReports: false,
    priceEur: 0,
    maxListings: 1,
    marketplaceMaxTrustTier: "basic",
    marketplaceVerifiedBadge: false,
    marketplaceCertifiedBadge: false,
    marketplaceAi: false,
  },
  premium: {
    // Marketing: unlimited — practical ceiling for abuse protection
    maxVehicles: 999,
    aiMonthly: 300,
    aiHistory: null,
    aiAdvanced: true,
    storageBytes: 5 * 1024 * 1024 * 1024,
    pdfReports: true,
    priceEur: 2.99,
    maxListings: 999,
    marketplaceMaxTrustTier: "verified",
    marketplaceVerifiedBadge: true,
    marketplaceCertifiedBadge: false,
    marketplaceAi: true,
  },
  // Legacy plan kept for existing subscribers; unlocks Certified path.
  pro: {
    maxVehicles: 15,
    aiMonthly: 1000,
    aiHistory: null,
    aiAdvanced: true,
    storageBytes: 20 * 1024 * 1024 * 1024,
    pdfReports: true,
    priceEur: 9.99,
    maxListings: 999,
    marketplaceMaxTrustTier: "certified",
    marketplaceVerifiedBadge: true,
    marketplaceCertifiedBadge: true,
    marketplaceAi: true,
  },
};

export const PAID_PLANS = ["premium", "pro"] as const;
export type PaidPlan = (typeof PAID_PLANS)[number];

export function isPaidPlan(value: unknown): value is PaidPlan {
  return value === "premium" || value === "pro";
}

export function getPlanEntitlements(
  plan: UserPlan | string | null | undefined,
): PlanEntitlements {
  return PLAN_ENTITLEMENTS[normalizeUserPlan(plan)];
}

/** Stripe Price IDs (Dashboard EUR monthly) — DB admin config overrides env. */
export async function getStripePriceId(plan: PaidPlan): Promise<string | null> {
  const c = await resolveStripeConfig();
  return plan === "premium" ? c.pricePremium : c.pricePro;
}

export async function planFromStripePriceId(
  priceId: string | null | undefined,
): Promise<UserPlan> {
  if (!priceId) return "free";
  const c = await resolveStripeConfig();
  if (c.pricePremium && priceId === c.pricePremium) return "premium";
  if (c.pricePro && priceId === c.pricePro) return "pro";
  return "free";
}

/** Active-like statuses that keep paid entitlements. */
export function isActiveSubscriptionStatus(
  status: string | null | undefined,
): boolean {
  return status === "active" || status === "trialing";
}
