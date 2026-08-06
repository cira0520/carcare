import type { PlanEntitlements } from "@/features/billing/plans";
import { PLAN_ENTITLEMENTS, PLAN_DISPLAY_NAMES } from "@/features/billing/plans";
import { WORKSHOP_ENTITLEMENTS } from "@/features/workshop/plans";

export type DemoProfileId = "free" | "plus" | "pro" | "business";

export type DemoProfileKind = "consumer" | "business";

export type DemoProfile = {
  id: DemoProfileId;
  kind: DemoProfileKind;
  /** Consumer DB plan key; null for business workshop demo. */
  planKey: "free" | "premium" | "pro" | null;
  displayName: string;
  priceEur: string | null;
  email: string;
  userName: string;
  entitlements: PlanEntitlements | null;
  /** Vehicles visible in demo garage (may be less than max to keep UI compact). */
  vehicleSlotsShown: number;
  aiUsed: number;
  storageUsedLabel: string;
  /** Workshop-only fields */
  workshopName?: string;
  workshopPlanLabel?: string;
  maxUsers?: number | null;
  aiMonthlyWorkshop?: number;
};

function consumerProfile(
  id: Exclude<DemoProfileId, "business">,
  planKey: "free" | "premium" | "pro",
  vehicleSlotsShown: number,
  aiUsed: number,
  storageUsedLabel: string,
): DemoProfile {
  const ent = PLAN_ENTITLEMENTS[planKey];
  return {
    id,
    kind: "consumer",
    planKey,
    displayName: PLAN_DISPLAY_NAMES[planKey],
    priceEur: ent.priceEur != null ? ent.priceEur.toFixed(2) : "0",
    email: `demo-${id}@carcaredigital.com`,
    userName: `Demo ${PLAN_DISPLAY_NAMES[planKey]}`,
    entitlements: ent,
    vehicleSlotsShown,
    aiUsed,
    storageUsedLabel,
  };
}

const businessEnt = WORKSHOP_ENTITLEMENTS.business;

export const DEMO_PROFILES: Record<DemoProfileId, DemoProfile> = {
  free: consumerProfile("free", "free", 1, 10, "42 MB"),
  plus: consumerProfile("plus", "premium", 2, 48, "820 MB"),
  pro: consumerProfile("pro", "pro", 2, 24, "1.2 GB"),
  business: {
    id: "business",
    kind: "business",
    planKey: null,
    displayName: "Business",
    priceEur: businessEnt.priceEur?.toFixed(2) ?? "99.99",
    email: "demo-workshop@carcaredigital.com",
    userName: "Demo Workshop",
    entitlements: null,
    vehicleSlotsShown: 0,
    aiUsed: 186,
    storageUsedLabel: "4.8 GB",
    workshopName: "Demo Auto Servis",
    workshopPlanLabel: "Business",
    maxUsers: businessEnt.maxUsers,
    aiMonthlyWorkshop: businessEnt.aiMonthly,
  },
};

export const DEMO_PROFILE_ORDER: DemoProfileId[] = [
  "free",
  "plus",
  "pro",
  "business",
];

export function getDemoProfile(id: DemoProfileId): DemoProfile {
  return DEMO_PROFILES[id];
}

export function marketplaceTierLabel(
  tier: PlanEntitlements["marketplaceMaxTrustTier"],
): string {
  if (tier === "certified") return "Certified";
  if (tier === "verified") return "Verified";
  return "Basic";
}
