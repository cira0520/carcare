import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { MarketplaceListing } from "@/lib/db/schema";
import { TrustTierBadge } from "@/features/marketplace/TrustTierBadge";

type ListingPreview = {
  listing: MarketplaceListing;
  photos: Array<{ url: string; isCover: boolean }>;
};

type Props = {
  listings: ListingPreview[];
  locale: string;
};

export async function MarketplaceSpotlight({ listings, locale }: Props) {
  const t = await getTranslations("dashboard.marketplace");

  return (
    <section className="dash-card rounded-2xl p-5 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground">
            {t("title")}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted">{t("subtitle")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/marketplace" className="btn-primary text-sm">
            {t("browseCta")}
          </Link>
          <Link
            href="/app/marketplace"
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-accent/40"
          >
            {t("sellCta")}
          </Link>
        </div>
      </div>

      {listings.length === 0 ? (
        <p className="mt-6 text-sm text-muted">{t("empty")}</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map(({ listing, photos }) => {
            const cover =
              photos.find((p) => p.isCover) || photos[0];
            return (
              <li key={listing.id}>
                <Link
                  href={`/marketplace/${listing.slug}`}
                  className="group block overflow-hidden rounded-xl border border-border/80 bg-surface-elevated/40 transition hover:border-accent/30"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-background/60">
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover.url}
                        alt=""
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-muted">
                        {listing.make}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2 p-4">
                    <p className="font-medium text-foreground">{listing.title}</p>
                    <p className="text-sm text-muted">
                      {listing.mileageKm.toLocaleString(locale)} km
                      {listing.locationCity ? ` · ${listing.locationCity}` : ""}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <TrustTierBadge tier={listing.trustTier} locale={locale} />
                      <span className="text-sm font-semibold text-accent">
                        {Number(listing.priceAmount).toLocaleString(locale)}{" "}
                        {listing.currency}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
