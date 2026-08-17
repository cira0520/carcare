import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { MarketplaceListing } from "@/lib/db/schema";
import { TrustTierBadge } from "@/features/marketplace/TrustTierBadge";

type Props = {
  listing: MarketplaceListing;
  photos: Array<{ url: string; isCover: boolean }>;
  locale: string;
};

export async function MarketplaceListingRow({
  listing,
  photos,
  locale,
}: Props) {
  const t = await getTranslations("marketplace");
  const cover = photos.find((p) => p.isCover) || photos[0];
  const price = Number(listing.priceAmount).toLocaleString(locale);
  const location = [listing.locationCity, listing.locationCountry]
    .filter(Boolean)
    .join(", ");

  return (
    <li>
      <Link href={`/marketplace/${listing.slug}`} className="marketplace-row">
        <div className="marketplace-row-media">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover.url} alt="" className="marketplace-row-img" />
          ) : (
            <div className="marketplace-row-placeholder">{listing.make}</div>
          )}
          {listing.trustTier !== "basic" ? (
            <span className="marketplace-row-badge">
              <TrustTierBadge
                tier={listing.trustTier}
                locale={locale}
                className="!text-[11px]"
              />
            </span>
          ) : null}
        </div>
        <div className="marketplace-row-body">
          <div className="marketplace-row-top">
            <h2 className="marketplace-row-title">{listing.title}</h2>
            <p className="marketplace-row-price">
              {price} {listing.currency}
            </p>
          </div>
          <p className="marketplace-row-meta">
            <span>{listing.year}.</span>
            <span>{listing.mileageKm.toLocaleString(locale)} km</span>
            <span>{listing.fuel}</span>
            <span>{listing.transmission}</span>
            {listing.engine ? <span>{listing.engine}</span> : null}
            {location ? <span>{location}</span> : null}
          </p>
          {(listing.description || listing.aiDescription) && (
            <p className="marketplace-row-desc line-clamp-2">
              {listing.aiDescription || listing.description}
            </p>
          )}
          <div className="marketplace-row-footer">
            <div className="marketplace-row-chips">
              {listing.vehicleScore != null ? (
                <span className="marketplace-row-chip marketplace-row-chip-accent">
                  {t("row.trustScore", { score: listing.vehicleScore })}
                </span>
              ) : (
                <span className="marketplace-row-chip marketplace-row-chip-muted">
                  {t("row.basicListing")}
                </span>
              )}
              {listing.trustTier !== "basic" ? (
                <>
                  <span className="marketplace-row-chip">{t("row.passport")}</span>
                  <span className="marketplace-row-chip">{t("row.serviceHistory")}</span>
                </>
              ) : null}
              {listing.mileageKm > 0 ? (
                <span className="marketplace-row-chip">{t("row.documentedMileage")}</span>
              ) : null}
            </div>
            <span className="marketplace-row-cta">{t("row.viewAd")} →</span>
          </div>
        </div>
      </Link>
    </li>
  );
}
