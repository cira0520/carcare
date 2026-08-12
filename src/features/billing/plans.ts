import type { UserPlan } from "@/lib/db/schema/users";
import { USER_PLANS } from "@/lib/db/schema/users";
import {
  isLemonCheckoutLive,
  isLemonConfigured,
  resolveLemonConfig,
} from "./lemon-config";

export { isLemonConfigured, isLemonCheckoutLive };

/** @deprecated Use isLemonConfigured */
export async function isStripeConfigured(): Promise<boolean> {
  return isLemonConfigured();
}
/** @deprecated Use isLemonCheckoutLive */
export async function isStripeCheckoutLive(): Promise<boolean> {
  return isLemonCheckoutLive();
}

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
  maxListings: number;
  marketplaceMaxTrustTier: MarketplaceTrustTierCap;
  marketplaceVerifiedBadge: boolean;
  marketplaceCertifiedBadge: boolean;
  marketplaceAi: boolean;
};

/**
 * Database compatibility:
 * the internal `premium` key is intentionally kept for existing subscribers,
 * while every customer-facing surface calls this plan "Plus".
 */
export const PLAN_DISPLAY_NAMES: Record<UserPlan, string> = {
  free: "Free",
  premium: "Plus",
  pro: "Pro",
};

export type BillingInterval = "monthly" | "yearly";

export function isBillingInterval(value: unknown): value is BillingInterval {
  return value === "monthly" || value === "yearly";
}

export const PLAN_ENTITLEMENTS: Record<UserPlan, PlanEntitlements> = {
  free: {
    maxVehicles: 1,
    aiMonthly: 10,
    aiHistory: 5,
    aiAdvanced: false,
    storageBytes: 100 * 1024 * 1024,
    pdfReports: false,
    priceEur: 0,
    maxListings: 1,
    marketplaceMaxTrustTier: "basic",
    marketplaceVerifiedBadge: false,
    marketplaceCertifiedBadge: false,
    marketplaceAi: false,
  },
  premium: {
    maxVehicles: 3,
    aiMonthly: 300,
    aiHistory: null,
    aiAdvanced: true,
    storageBytes: 5 * 1024 * 1024 * 1024,
    pdfReports: true,
    priceEur: 5.99,
    maxListings: 999,
    marketplaceMaxTrustTier: "verified",
    marketplaceVerifiedBadge: true,
    marketplaceCertifiedBadge: false,
    marketplaceAi: true,
  },
  pro: {
    maxVehicles: 999,
    aiMonthly: 1000,
    aiHistory: null,
    aiAdvanced: true,
    storageBytes: 20 * 1024 * 1024 * 1024,
    pdfReports: true,
    priceEur: 14.99,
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

/** Lemon Squeezy variant IDs — DB admin config overrides env. */
export async function getLemonVariantId(
  plan: PaidPlan,
  interval: BillingInterval = "monthly",
): Promise<string | null> {
  const c = await resolveLemonConfig();
  if (interval === "yearly") {
    return plan === "premium" ? c.variantPremiumYearly : c.variantProYearly;
  }
  return plan === "premium" ? c.variantPremium : c.variantPro;
}

/** @deprecated Use getLemonVariantId */
export const getStripePriceId = getLemonVariantId;

export async function planFromLemonVariantId(
  variantId: string | null | undefined,
): Promise<UserPlan> {
  if (!variantId) return "free";
  const id = String(variantId);
  const c = await resolveLemonConfig();
  if (
    (c.variantPremium && id === c.variantPremium) ||
    (c.variantPremiumYearly && id === c.variantPremiumYearly)
  ) {
    return "premium";
  }
  if (
    (c.variantPro && id === c.variantPro) ||
    (c.variantProYearly && id === c.variantProYearly)
  ) {
    return "pro";
  }
  return "free";
}

/** @deprecated Use planFromLemonVariantId */
export const planFromStripePriceId = planFromLemonVariantId;

/** Active-like statuses that keep paid entitlements (Lemon + legacy). */
export function isActiveSubscriptionStatus(
  status: string | null | undefined,
): boolean {
  return (
    status === "active" ||
    status === "on_trial" ||
    status === "trialing" ||
    status === "paid"
  );
}
