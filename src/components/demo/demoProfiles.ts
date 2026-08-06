/** Client-safe demo profile config (no server/db imports). */

export type DemoProfileId = "free" | "plus" | "pro" | "business";

export type DemoProfileKind = "consumer" | "business";

type DemoEntitlements = {
  maxVehicles: number;
  aiMonthly: number;
  storageBytes: number;
  pdfReports: boolean;
  marketplaceMaxTrustTier: "basic" | "verified" | "certified";
  marketplaceAi: boolean;
  marketplaceCertifiedBadge: boolean;
  aiAdvanced: boolean;
  priceEur: number | null;
};

export type DemoProfile = {
  id: DemoProfileId;
  kind: DemoProfileKind;
  planKey: "free" | "premium" | "pro" | null;
  displayName: string;
  priceEur: string | null;
  email: string;
  userName: string;
  entitlements: DemoEntitlements | null;
  vehicleSlotsShown: number;
  aiUsed: number;
  storageUsedLabel: string;
  workshopName?: string;
  workshopPlanLabel?: string;
  maxUsers?: number | null;
  aiMonthlyWorkshop?: number;
};

const ENT: Record<"free" | "premium" | "pro", DemoEntitlements> = {
  free: {
    maxVehicles: 1,
    aiMonthly: 10,
    storageBytes: 100 * 1024 * 1024,
    pdfReports: false,
    marketplaceMaxTrustTier: "basic",
    marketplaceAi: false,
    marketplaceCertifiedBadge: false,
    aiAdvanced: false,
    priceEur: 0,
  },
  premium: {
    maxVehicles: 3,
    aiMonthly: 300,
    storageBytes: 5 * 1024 * 1024 * 1024,
    pdfReports: true,
    marketplaceMaxTrustTier: "verified",
    marketplaceAi: true,
    marketplaceCertifiedBadge: false,
    aiAdvanced: true,
    priceEur: 4.99,
  },
  pro: {
    maxVehicles: 999,
    aiMonthly: 1000,
    storageBytes: 20 * 1024 * 1024 * 1024,
    pdfReports: true,
    marketplaceMaxTrustTier: "certified",
    marketplaceAi: true,
    marketplaceCertifiedBadge: true,
    aiAdvanced: true,
    priceEur: 9.99,
  },
};

const NAMES = { free: "Free", premium: "Plus", pro: "Pro" } as const;

function consumerProfile(
  id: Exclude<DemoProfileId, "business">,
  planKey: "free" | "premium" | "pro",
  vehicleSlotsShown: number,
  aiUsed: number,
  storageUsedLabel: string,
): DemoProfile {
  const ent = ENT[planKey];
  return {
    id,
    kind: "consumer",
    planKey,
    displayName: NAMES[planKey],
    priceEur: ent.priceEur != null ? ent.priceEur.toFixed(2) : "0",
    email: `demo-${id}@carcaredigital.com`,
    userName: `Demo ${NAMES[planKey]}`,
    entitlements: ent,
    vehicleSlotsShown,
    aiUsed,
    storageUsedLabel,
  };
}

export const DEMO_PROFILES: Record<DemoProfileId, DemoProfile> = {
  free: consumerProfile("free", "free", 1, 10, "42 MB"),
  plus: consumerProfile("plus", "premium", 2, 48, "820 MB"),
  pro: consumerProfile("pro", "pro", 2, 24, "1.2 GB"),
  business: {
    id: "business",
    kind: "business",
    planKey: null,
    displayName: "Business",
    priceEur: "99.99",
    email: "demo-workshop@carcaredigital.com",
    userName: "Demo Workshop",
    entitlements: null,
    vehicleSlotsShown: 0,
    aiUsed: 186,
    storageUsedLabel: "4.8 GB",
    workshopName: "Demo Auto Servis",
    workshopPlanLabel: "Business",
    maxUsers: null,
    aiMonthlyWorkshop: 5000,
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

/** Apply live admin catalog prices onto demo profiles (client-safe result). */
export function applyDemoPrices(
  prices: {
    free?: number | null;
    plus?: number | null;
    premium?: number | null;
    pro?: number | null;
    business?: number | null;
  },
): Record<DemoProfileId, DemoProfile> {
  const free = prices.free ?? DEMO_PROFILES.free.entitlements!.priceEur;
  const plus =
    prices.plus ?? prices.premium ?? DEMO_PROFILES.plus.entitlements!.priceEur;
  const pro = prices.pro ?? DEMO_PROFILES.pro.entitlements!.priceEur;
  const business = prices.business ?? Number(DEMO_PROFILES.business.priceEur);

  const withPrice = (
    base: DemoProfile,
    price: number | null,
  ): DemoProfile => {
    const formatted =
      price == null || price === 0 ? "0" : Number(price).toFixed(2);
    return {
      ...base,
      priceEur: formatted,
      entitlements: base.entitlements
        ? { ...base.entitlements, priceEur: price ?? 0 }
        : null,
    };
  };

  return {
    free: withPrice(DEMO_PROFILES.free, free ?? 0),
    plus: withPrice(DEMO_PROFILES.plus, plus ?? 4.99),
    pro: withPrice(DEMO_PROFILES.pro, pro ?? 9.99),
    business: {
      ...DEMO_PROFILES.business,
      priceEur:
        business == null || Number.isNaN(business)
          ? DEMO_PROFILES.business.priceEur
          : Number(business).toFixed(2),
    },
  };
}

export function marketplaceTierLabel(
  tier: DemoEntitlements["marketplaceMaxTrustTier"],
): string {
  if (tier === "certified") return "Certified";
  if (tier === "verified") return "Verified";
  return "Basic";
}
