"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { ListingSort } from "@/features/marketplace/search-params";
import { marketplaceQueryString } from "@/features/marketplace/search-params";

export function MarketplaceSortSelect({
  sort,
  searchParams,
}: {
  sort: ListingSort;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const t = useTranslations("marketplace.sort");
  const router = useRouter();

  return (
    <label className="marketplace-sort">
      <span className="sr-only">{t("label")}</span>
      <select
        value={sort}
        className="marketplace-input marketplace-sort-select"
        onChange={(e) => {
          const href = `/marketplace${marketplaceQueryString(searchParams, {
            sort: e.target.value,
          })}`;
          router.push(href);
        }}
      >
        <option value="newest">{t("newest")}</option>
        <option value="price_asc">{t("priceAsc")}</option>
        <option value="price_desc">{t("priceDesc")}</option>
        <option value="mileage_asc">{t("mileageAsc")}</option>
        <option value="year_desc">{t("yearDesc")}</option>
      </select>
    </label>
  );
}
