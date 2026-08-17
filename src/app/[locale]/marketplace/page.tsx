import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import {
  countPublishedListings,
  searchListings,
} from "@/features/marketplace/service";
import { MarketplaceHeader } from "@/features/marketplace/MarketplaceHeader";
import { MarketplaceFiltersSidebar } from "@/features/marketplace/MarketplaceFiltersSidebar";
import { MarketplaceListingRow } from "@/features/marketplace/MarketplaceListingRow";
import { MarketplaceSortSelect } from "@/features/marketplace/MarketplaceSortSelect";
import { parseMarketplaceSearch } from "@/features/marketplace/search-params";
import { routing } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "marketplace" });
  const languages = Object.fromEntries(
    routing.locales.map((code) => [code, `/${code}/marketplace`]),
  );

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: {
      canonical: `/${locale}/marketplace`,
      languages: { ...languages, "x-default": "/en/marketplace" },
    },
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDescription"),
      url: `/${locale}/marketplace`,
    },
  };
}

export default async function MarketplaceBrowsePage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  const [t, sessionUser] = await Promise.all([
    getTranslations("marketplace"),
    getSessionUser(),
  ]);

  const { filters, sort, trustTier, minVerified } = parseMarketplaceSearch(sp);

  const [results, total] = await Promise.all([
    searchListings({ ...filters, sort, limit: 30 }),
    countPublishedListings(filters),
  ]);

  return (
    <div className="marketplace-classifieds">
      <MarketplaceHeader sessionUser={sessionUser} />

      <div className="marketplace-trust-strip">
        <div className="marketplace-trust-strip-inner">
          <span>{t("tiers.verifiedLabel")}</span>
          <span>{t("tiers.certifiedLabel")}</span>
          <span className="marketplace-trust-note">{t("headerTagline")}</span>
        </div>
      </div>

      <div className="marketplace-layout">
        <MarketplaceFiltersSidebar
          searchParams={sp}
          trustTier={trustTier}
          minVerified={minVerified}
          mobileOnly
        />
        <MarketplaceFiltersSidebar
          searchParams={sp}
          trustTier={trustTier}
          minVerified={minVerified}
        />

        <section className="marketplace-results">
          <div className="marketplace-results-head">
            <div>
              <h1 className="marketplace-results-title">
                {t("resultsTitle", { count: total.toLocaleString(locale) })}
              </h1>
              <p className="marketplace-results-sub">{t("subtitle")}</p>
            </div>
            <MarketplaceSortSelect sort={sort} searchParams={sp} />
          </div>

          {results.length === 0 ? (
            <div className="marketplace-empty">
              <p>{t("empty")}</p>
              <Link
                href={
                  sessionUser
                    ? "/app/marketplace/new"
                    : "/login?next=/app/marketplace/new"
                }
                className="marketplace-btn marketplace-btn-primary"
              >
                {t("sellCta")}
              </Link>
            </div>
          ) : (
            <ul className="marketplace-list">
              {results.map(({ listing, photos }) => (
                <MarketplaceListingRow
                  key={listing.id}
                  listing={listing}
                  photos={photos}
                  locale={locale}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
