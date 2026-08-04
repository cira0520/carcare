/**
 * Marketplace trust ladder — value is trust depth, not listing volume.
 *
 * 🟢 basic     — "Car for sale" classified-style
 * 🔵 verified  — VIN + service history + AI analysis + CarCare score
 * 🟣 certified — inspection-grade history, diagnostics, full report
 */

import {
  LISTING_TRUST_TIERS,
  type ListingTrustTier,
} from "@/lib/db/schema/marketplace";

export { LISTING_TRUST_TIERS, type ListingTrustTier };

export function isListingTrustTier(value: unknown): value is ListingTrustTier {
  return (
    typeof value === "string" &&
    (LISTING_TRUST_TIERS as readonly string[]).includes(value)
  );
}

export function normalizeListingTrustTier(
  value: unknown,
): ListingTrustTier {
  return isListingTrustTier(value) ? value : "basic";
}

const TIER_RANK: Record<ListingTrustTier, number> = {
  basic: 0,
  verified: 1,
  certified: 2,
};

export function trustTierRank(tier: ListingTrustTier): number {
  return TIER_RANK[tier];
}

export function canAccessTrustTier(
  requested: ListingTrustTier,
  maxAllowed: ListingTrustTier,
): boolean {
  return TIER_RANK[requested] <= TIER_RANK[maxAllowed];
}

export function allowedTrustTiers(
  maxAllowed: ListingTrustTier,
): ListingTrustTier[] {
  return LISTING_TRUST_TIERS.filter((t) => canAccessTrustTier(t, maxAllowed));
}

export type TierRequirementResult = {
  ok: boolean;
  missing: string[];
  hints: string[];
};

export type TierEligibilityInput = {
  locale?: string;
  hasVin: boolean;
  serviceCount: number;
  verifiedServiceCount: number;
  documentsCount: number;
  hasScore: boolean;
  scoreTotal: number | null;
  hasAiAnalysis: boolean;
  hasVerificationReport: boolean;
  activeDtcCount: number;
  diagnosticsCaptured: boolean;
};

const VERIFIED_MIN_SERVICES = 2;
const CERTIFIED_MIN_SERVICES = 4;
const CERTIFIED_MIN_VERIFIED_SERVICES = 1;
const CERTIFIED_MIN_SCORE = 70;

export function evaluateTierRequirements(
  tier: ListingTrustTier,
  input: TierEligibilityInput,
): TierRequirementResult {
  const sr = input.locale === "sr";
  const missing: string[] = [];
  const hints: string[] = [];

  if (tier === "basic") {
    hints.push(
      sr
        ? "Basic oglas je jednostavan „auto na prodaju“ — bez CarCare pečata poverenja."
        : "Basic is a simple “car for sale” listing — no CarCare trust seal.",
    );
    return { ok: true, missing, hints };
  }

  if (!input.hasVin) {
    missing.push(sr ? "VIN nije unet" : "VIN is missing");
  }
  if (input.serviceCount < VERIFIED_MIN_SERVICES) {
    missing.push(
      sr
        ? `Najmanje ${VERIFIED_MIN_SERVICES} servisna zapisa`
        : `At least ${VERIFIED_MIN_SERVICES} service records`,
    );
  }
  if (!input.hasScore) {
    missing.push(sr ? "CarCare ocena nije izračunata" : "CarCare score not computed");
  }

  if (tier === "verified") {
    if (!input.hasAiAnalysis) {
      hints.push(
        sr
          ? "AI analiza će se generisati pri objavi (Premium)."
          : "AI analysis is generated on publish (Premium).",
      );
    }
    hints.push(
      sr
        ? "Verified = VIN + istorija + ocena + AI — kupac vidi dokaze, ne samo cenu."
        : "Verified = VIN + history + score + AI — buyers see proof, not just price.",
    );
    return { ok: missing.length === 0, missing, hints };
  }

  // certified
  if (input.serviceCount < CERTIFIED_MIN_SERVICES) {
    missing.push(
      sr
        ? `Najmanje ${CERTIFIED_MIN_SERVICES} servisna zapisa za Certified`
        : `At least ${CERTIFIED_MIN_SERVICES} service records for Certified`,
    );
  }
  if (input.verifiedServiceCount < CERTIFIED_MIN_VERIFIED_SERVICES) {
    missing.push(
      sr
        ? "Bar jedan workshop/verifikovani servis"
        : "At least one workshop/verified service",
    );
  }
  if (input.documentsCount < 1) {
    missing.push(
      sr ? "Bar jedan dokument / račun" : "At least one document / invoice",
    );
  }
  if ((input.scoreTotal ?? 0) < CERTIFIED_MIN_SCORE) {
    missing.push(
      sr
        ? `Ocena najmanje ${CERTIFIED_MIN_SCORE}/100`
        : `Score at least ${CERTIFIED_MIN_SCORE}/100`,
    );
  }
  if (!input.hasVerificationReport) {
    missing.push(
      sr
        ? "CarCare izveštaj / ocena mora biti izračunata"
        : "CarCare score report must be computed",
    );
  }
  if (!input.diagnosticsCaptured) {
    missing.push(
      sr
        ? "DTC / dijagnostički pregled (čak i ako je čist)"
        : "DTC / diagnostic snapshot (even if clean)",
    );
  }

  hints.push(
    sr
      ? "Certified je najviši nivo poverenja — teže za konkurenciju da kopira."
      : "Certified is the highest trust tier — hardest for competitors to copy.",
  );

  return { ok: missing.length === 0, missing, hints };
}

export const TIER_META: Record<
  ListingTrustTier,
  {
    emoji: string;
    colorClass: string;
    labelEn: string;
    labelSr: string;
    shortEn: string;
    shortSr: string;
  }
> = {
  basic: {
    emoji: "🟢",
    colorClass: "text-emerald-400",
    labelEn: "Basic listing",
    labelSr: "Basic oglas",
    shortEn: "Car for sale",
    shortSr: "Auto na prodaju",
  },
  verified: {
    emoji: "🔵",
    colorClass: "text-sky-400",
    labelEn: "CarCare Verified",
    labelSr: "CarCare Verified",
    shortEn: "VIN · history · AI",
    shortSr: "VIN · istorija · AI",
  },
  certified: {
    emoji: "🟣",
    colorClass: "text-violet-300",
    labelEn: "CarCare Certified",
    labelSr: "CarCare Certified",
    shortEn: "Inspection · diagnostics · full report",
    shortSr: "Pregled · dijagnostika · pun izveštaj",
  },
};

export function tierLabel(tier: ListingTrustTier, locale?: string): string {
  const meta = TIER_META[tier];
  return locale === "sr" ? meta.labelSr : meta.labelEn;
}

export function tierShort(tier: ListingTrustTier, locale?: string): string {
  const meta = TIER_META[tier];
  return locale === "sr" ? meta.shortSr : meta.shortEn;
}
