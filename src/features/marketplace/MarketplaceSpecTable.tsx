import { getTranslations } from "next-intl/server";
import type { MarketplaceListing } from "@/lib/db/schema";

export async function MarketplaceSpecTable({
  listing,
  locale,
}: {
  listing: MarketplaceListing;
  locale: string;
}) {
  const t = await getTranslations("marketplace.specs");
  const rows: Array<{ label: string; value: string }> = [
    { label: t("make"), value: listing.make },
    { label: t("model"), value: listing.model },
    { label: t("year"), value: String(listing.year) },
    {
      label: t("mileage"),
      value: `${listing.mileageKm.toLocaleString(locale)} km`,
    },
    { label: t("fuel"), value: listing.fuel },
    { label: t("transmission"), value: listing.transmission },
  ];
  if (listing.engine) {
    rows.push({ label: t("engine"), value: listing.engine });
  }
  const location = [listing.locationCity, listing.locationCountry]
    .filter(Boolean)
    .join(", ");
  if (location) {
    rows.push({ label: t("location"), value: location });
  }

  return (
    <section className="marketplace-spec-table">
      <h2 className="marketplace-section-title">{t("title")}</h2>
      <dl className="marketplace-spec-grid">
        {rows.map((row) => (
          <div key={row.label} className="marketplace-spec-row">
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
