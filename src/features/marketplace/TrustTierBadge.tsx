import {
  TIER_META,
  normalizeListingTrustTier,
  type ListingTrustTier,
} from "@/features/marketplace/tiers";

export function TrustTierBadge({
  tier,
  locale,
  showShort = false,
  className = "",
}: {
  tier: ListingTrustTier | string | null | undefined;
  locale?: string;
  showShort?: boolean;
  className?: string;
}) {
  const t = normalizeListingTrustTier(tier);
  const meta = TIER_META[t];
  const label = locale === "sr" ? meta.labelSr : meta.labelEn;
  const short = locale === "sr" ? meta.shortSr : meta.shortEn;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${meta.colorClass} ${className}`}
      title={short}
    >
      <span aria-hidden>{meta.emoji}</span>
      <span>{label}</span>
      {showShort ? (
        <span className="font-normal text-zinc-500">· {short}</span>
      ) : null}
    </span>
  );
}
