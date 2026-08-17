import {
  isListingTrustTier,
  type ListingTrustTier,
} from "@/features/marketplace/tiers";
import type { ListingSearchFilters } from "@/features/marketplace/service";

export type ListingSort =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "mileage_asc"
  | "year_desc";

const SORT_VALUES = new Set<ListingSort>([
  "newest",
  "price_asc",
  "price_desc",
  "mileage_asc",
  "year_desc",
]);

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function num(v: string | undefined) {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export function parseListingSort(raw: string | undefined): ListingSort {
  if (raw && SORT_VALUES.has(raw as ListingSort)) {
    return raw as ListingSort;
  }
  return "newest";
}

export type ParsedMarketplaceSearch = {
  filters: ListingSearchFilters;
  sort: ListingSort;
  trustTier?: ListingTrustTier;
  minVerified: boolean;
};

export function parseMarketplaceSearch(
  sp: Record<string, string | string[] | undefined>,
): ParsedMarketplaceSearch {
  const tierParam = one(sp.tier);
  const trustTier: ListingTrustTier | undefined = isListingTrustTier(tierParam)
    ? tierParam
    : undefined;
  const minVerified =
    one(sp.verified) === "1" || one(sp.minTier) === "verified";

  return {
    sort: parseListingSort(one(sp.sort)),
    trustTier,
    minVerified,
    filters: {
      make: one(sp.make),
      model: one(sp.model),
      yearMin: num(one(sp.yearMin)),
      yearMax: num(one(sp.yearMax)),
      fuel: one(sp.fuel),
      transmission: one(sp.transmission),
      mileageMax: num(one(sp.mileageMax)),
      priceMin: num(one(sp.priceMin)),
      priceMax: num(one(sp.priceMax)),
      trustTier,
      minTrustTier: !trustTier && minVerified ? "verified" : undefined,
      verifiedOnly: minVerified && !trustTier,
      scoreMin: num(one(sp.scoreMin)),
      q: one(sp.q),
    },
  };
}

export function marketplaceQueryString(
  sp: Record<string, string | string[] | undefined>,
  patch: Record<string, string | null | undefined>,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    const v = one(value);
    if (v) params.set(key, v);
  }
  for (const [key, value] of Object.entries(patch)) {
    if (value == null || value === "") params.delete(key);
    else params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}
