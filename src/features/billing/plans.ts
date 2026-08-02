import type { UserPlan } from "@/lib/db/schema/users";
import { USER_PLANS } from "@/lib/db/schema/users";

export function isUserPlan(value: unknown): value is UserPlan {
  return (
    typeof value === "string" &&
    (USER_PLANS as readonly string[]).includes(value)
  );
}

export function normalizeUserPlan(value: unknown): UserPlan {
  return isUserPlan(value) ? value : "free";
}

export type PlanEntitlements = {
  maxVehicles: number;
  aiMonthly: number;
  aiHistory: number | null;
  aiAdvanced: boolean;
  storageBytes: number;
  pdfReports: boolean;
  priceEur: number | null;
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
  },
  premium: {
    maxVehicles: 5,
    aiMonthly: 300,
    aiHistory: null,
    aiAdvanced: true,
    storageBytes: 5 * 1024 * 1024 * 1024,
    pdfReports: true,
    priceEur: 6.99,
  },
  pro: {
    maxVehicles: 15,
    aiMonthly: 1000,
    aiHistory: null,
    aiAdvanced: true,
    storageBytes: 20 * 1024 * 1024 * 1024,
    pdfReports: true,
    priceEur: 9.99,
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

/** Stripe Price IDs from env (created in Dashboard as EUR monthly). */
export function getStripePriceId(plan: PaidPlan): string | null {
  const key =
    plan === "premium" ? "STRIPE_PRICE_PREMIUM" : "STRIPE_PRICE_PRO";
  const value = process.env[key]?.trim();
  return value || null;
}

export function planFromStripePriceId(
  priceId: string | null | undefined,
): UserPlan {
  if (!priceId) return "free";
  const premium = process.env.STRIPE_PRICE_PREMIUM?.trim();
  const pro = process.env.STRIPE_PRICE_PRO?.trim();
  if (premium && priceId === premium) return "premium";
  if (pro && priceId === pro) return "pro";
  return "free";
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

/**
 * Card / Apple Pay / Google Pay / PayPal checkout is only offered when
 * explicitly enabled (after Stripe account is ready for live charges).
 */
export function isStripeCheckoutLive(): boolean {
  if (!isStripeConfigured()) return false;
  return (
    (process.env.STRIPE_CHECKOUT_ENABLED ?? "false").trim().toLowerCase() ===
    "true"
  );
}

/** Active-like statuses that keep paid entitlements. */
export function isActiveSubscriptionStatus(
  status: string | null | undefined,
): boolean {
  return status === "active" || status === "trialing";
}
