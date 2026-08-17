import { getTranslations } from "next-intl/server";
import type { ListingTrustTier } from "@/features/marketplace/tiers";

type Props = {
  searchParams: Record<string, string | string[] | undefined>;
  trustTier?: ListingTrustTier;
  minVerified: boolean;
  mobileOnly?: boolean;
};

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export async function MarketplaceFiltersSidebar({
  searchParams: sp,
  trustTier,
  minVerified,
  mobileOnly = false,
}: Props) {
  const t = await getTranslations("marketplace.filters");

  const form = (
    <form className="marketplace-filter-form" method="get">
      {one(sp.sort) ? (
        <input type="hidden" name="sort" value={one(sp.sort)} />
      ) : null}
      <label className="marketplace-filter-label">
        <span>{t("search")}</span>
        <input
          name="q"
          defaultValue={one(sp.q) || ""}
          placeholder={t("searchPlaceholder")}
          className="marketplace-input"
        />
      </label>
      <div className="marketplace-filter-grid">
        <label className="marketplace-filter-label">
          <span>{t("make")}</span>
          <input
            name="make"
            defaultValue={one(sp.make) || ""}
            placeholder={t("makePlaceholder")}
            className="marketplace-input"
          />
        </label>
        <label className="marketplace-filter-label">
          <span>{t("model")}</span>
          <input
            name="model"
            defaultValue={one(sp.model) || ""}
            placeholder={t("modelPlaceholder")}
            className="marketplace-input"
          />
        </label>
      </div>
      <div className="marketplace-filter-grid">
        <label className="marketplace-filter-label">
          <span>{t("priceMin")}</span>
          <input
            name="priceMin"
            type="number"
            min={0}
            defaultValue={one(sp.priceMin) || ""}
            className="marketplace-input"
          />
        </label>
        <label className="marketplace-filter-label">
          <span>{t("priceMax")}</span>
          <input
            name="priceMax"
            type="number"
            min={0}
            defaultValue={one(sp.priceMax) || ""}
            className="marketplace-input"
          />
        </label>
      </div>
      <div className="marketplace-filter-grid">
        <label className="marketplace-filter-label">
          <span>{t("yearMin")}</span>
          <input
            name="yearMin"
            type="number"
            defaultValue={one(sp.yearMin) || ""}
            className="marketplace-input"
          />
        </label>
        <label className="marketplace-filter-label">
          <span>{t("yearMax")}</span>
          <input
            name="yearMax"
            type="number"
            defaultValue={one(sp.yearMax) || ""}
            className="marketplace-input"
          />
        </label>
      </div>
      <label className="marketplace-filter-label">
        <span>{t("mileageMax")}</span>
        <input
          name="mileageMax"
          type="number"
          min={0}
          defaultValue={one(sp.mileageMax) || ""}
          placeholder="150000"
          className="marketplace-input"
        />
      </label>
      <div className="marketplace-filter-grid">
        <label className="marketplace-filter-label">
          <span>{t("fuel")}</span>
          <input
            name="fuel"
            defaultValue={one(sp.fuel) || ""}
            placeholder={t("fuelPlaceholder")}
            className="marketplace-input"
          />
        </label>
        <label className="marketplace-filter-label">
          <span>{t("transmission")}</span>
          <input
            name="transmission"
            defaultValue={one(sp.transmission) || ""}
            placeholder={t("transmissionPlaceholder")}
            className="marketplace-input"
          />
        </label>
      </div>
      <label className="marketplace-filter-label">
        <span>{t("tier")}</span>
        <select
          name="tier"
          defaultValue={trustTier || ""}
          className="marketplace-input"
        >
          <option value="">{t("anyTier")}</option>
          <option value="basic">{t("tierBasic")}</option>
          <option value="verified">{t("tierVerified")}</option>
          <option value="certified">{t("tierCertified")}</option>
        </select>
      </label>
      <label className="marketplace-filter-check">
        <input
          type="checkbox"
          name="verified"
          value="1"
          defaultChecked={minVerified}
        />
        <span>{t("verifiedOnly")}</span>
      </label>
      <div className="marketplace-filter-actions">
        <button type="submit" className="marketplace-btn marketplace-btn-primary w-full">
          {t("apply")}
        </button>
        <a href="/marketplace" className="marketplace-btn marketplace-btn-ghost w-full text-center">
          {t("reset")}
        </a>
      </div>
    </form>
  );

  if (mobileOnly) {
    return (
      <details className="marketplace-filter-mobile md:hidden">
        <summary>{t("title")}</summary>
        <div className="marketplace-filter-panel">{form}</div>
      </details>
    );
  }

  return (
    <aside className="marketplace-filter-panel hidden md:block">
      <h2 className="marketplace-filter-heading">{t("title")}</h2>
      {form}
    </aside>
  );
}
