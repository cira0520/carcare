import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { getListingBySlug } from "@/features/marketplace/service";
import { listServicesForVehicle } from "@/features/service-book/service";
import { listFaultsForVehicle } from "@/features/faults/service";
import { BuyerAskPanel } from "@/features/marketplace/BuyerAskPanel";
import { ContactSellerPanel } from "@/features/marketplace/ContactSellerPanel";
import { TrustTierBadge } from "@/features/marketplace/TrustTierBadge";
import { MarketplaceHeader } from "@/features/marketplace/MarketplaceHeader";
import { MarketplaceSpecTable } from "@/features/marketplace/MarketplaceSpecTable";
import {
  TIER_META,
  normalizeListingTrustTier,
} from "@/features/marketplace/tiers";
import { getSessionUser } from "@/lib/auth/session";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "marketplace" });
  const { getListingBySlug } = await import("@/features/marketplace/service");
  const detail = await getListingBySlug(slug);
  if (
    !detail ||
    detail.listing.status === "draft" ||
    detail.listing.status === "archived"
  ) {
    return { title: t("metaTitle") };
  }
  const { listing } = detail;
  const title = `${listing.make} ${listing.model} ${listing.year} — CarCare Market`;
  const description = `${listing.year} ${listing.make} ${listing.model} · ${listing.mileageKm.toLocaleString(locale)} km · ${Number(listing.priceAmount).toLocaleString(locale)} ${listing.currency}. ${t("metaDescription")}`;

  return {
    title,
    description,
    alternates: { canonical: `/${locale}/marketplace/${slug}` },
    openGraph: { title, description, url: `/${locale}/marketplace/${slug}` },
  };
}

export default async function MarketplaceListingPage({ params }: Props) {
  const { locale, slug } = await params;
  const t = await getTranslations("marketplace");
  const [detail, sessionUser] = await Promise.all([
    getListingBySlug(slug),
    getSessionUser(),
  ]);
  if (
    !detail ||
    detail.listing.status === "draft" ||
    detail.listing.status === "archived"
  ) {
    notFound();
  }

  const { listing, photos, score, profile, vehicle } = detail;
  const [services, faults] = await Promise.all([
    listServicesForVehicle(listing.sellerUserId, listing.vehicleId),
    listFaultsForVehicle(listing.sellerUserId, listing.vehicleId),
  ]);

  const cover = photos.find((p: { isCover: boolean }) => p.isCover) || photos[0];
  const reasons = (score?.reasonsJson ?? []) as Array<{
    type: "plus" | "minus";
    text: string;
  }>;
  const tier = normalizeListingTrustTier(listing.trustTier);
  const tierMeta = TIER_META[tier];
  const price = Number(listing.priceAmount).toLocaleString(locale);
  const passportHref =
    vehicle?.passportEnabled && vehicle.passportToken
      ? `/p/${vehicle.passportToken}`
      : null;

  return (
    <div className="marketplace-classifieds">
      <MarketplaceHeader sessionUser={sessionUser} />

      <div className="marketplace-detail-breadcrumb">
        <div className="marketplace-detail-breadcrumb-inner">
          <Link href="/marketplace">← {t("back")}</Link>
          <TrustTierBadge tier={tier} locale={locale} showShort />
        </div>
      </div>

      <main className="marketplace-detail">
        <div className="marketplace-detail-main">
          <div className="marketplace-detail-gallery">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover.url} alt="" className="marketplace-detail-cover" />
            ) : (
              <div className="marketplace-detail-cover-placeholder">{listing.make}</div>
            )}
          </div>
          {photos.length > 1 ? (
            <div className="marketplace-detail-thumbs">
              {photos.slice(0, 8).map((p: { id: string; url: string }) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p.id} src={p.url} alt="" />
              ))}
            </div>
          ) : null}

          <MarketplaceSpecTable listing={listing} locale={locale} />

          <section className="marketplace-detail-section marketplace-detail-history">
            <h2 className="marketplace-section-title">{t("detail.carcareHistory")}</h2>
            <p className="marketplace-detail-hint">{t("detail.carcareHistoryHint")}</p>
            <ul className="marketplace-detail-datalayer-chips marketplace-detail-history-chips">
              {passportHref ? (
                <li className="marketplace-detail-chip-accent">{t("row.passport")}</li>
              ) : (
                <li className="muted">{t("detail.noPassport")}</li>
              )}
              <li>
                {services.length > 0
                  ? t("detail.serviceCount", { count: services.length })
                  : t("detail.noServices")}
              </li>
              <li>{t("row.documentedMileage")}</li>
              {tier !== "basic" && listing.vehicleScore != null ? (
                <li className="marketplace-detail-chip-accent">
                  {t("row.trustScore", { score: listing.vehicleScore })}
                </li>
              ) : null}
            </ul>
            {passportHref ? (
              <Link
                href={passportHref}
                className="marketplace-btn marketplace-btn-primary marketplace-detail-passport-cta marketplace-detail-passport-main"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("detail.viewPassport")}
              </Link>
            ) : null}
          </section>

          <section className="marketplace-detail-section">
            <h2 className="marketplace-section-title">{t("detail.description")}</h2>
            <p className="marketplace-detail-description">
              {listing.aiDescription || listing.description || "—"}
            </p>
          </section>

          <section className="marketplace-detail-section">
            <h2 className="marketplace-section-title">
              {t("detail.serviceTimeline")}
            </h2>
            <ul className="marketplace-timeline">
              {services.length === 0 ? (
                <li>{t("detail.noServices")}</li>
              ) : (
                services.slice(0, 20).map((s) => (
                  <li key={s.id}>
                    <span className="marketplace-timeline-date">
                      {String(s.servedAt).slice(0, 10)}
                    </span>
                    <span>{s.title}</span>
                    {s.odometerKm != null ? (
                      <span className="marketplace-timeline-km">
                        {s.odometerKm.toLocaleString(locale)} km
                      </span>
                    ) : null}
                  </li>
                ))
              )}
            </ul>
          </section>

          {tier !== "basic" ? (
            <section className="marketplace-detail-section">
              <h2 className="marketplace-section-title">{t("detail.askAi")}</h2>
              <p className="marketplace-detail-hint">{t("detail.askAiHint")}</p>
              <BuyerAskPanel
                slug={listing.slug}
                locale={locale}
                placeholders={[
                  t("ask.worthBuying"),
                  t("ask.mileageRealistic"),
                  t("ask.checkBefore"),
                  t("ask.maintenanceCost"),
                ]}
                askLabel={t("ask.submit")}
                thinkingLabel={t("ask.thinking")}
                errorLabel={t("errors.askFailed")}
              />
            </section>
          ) : null}
        </div>

        <aside className="marketplace-detail-sidebar">
          <div className="marketplace-detail-pricecard">
            <p className={`marketplace-detail-tier ${tierMeta.colorClass}`}>
              {tierMeta.emoji}{" "}
              {locale === "sr" ? tierMeta.labelSr : tierMeta.labelEn}
            </p>
            <h1 className="marketplace-detail-title">{listing.title}</h1>
            <p className="marketplace-detail-price">
              {price} {listing.currency}
            </p>
            <p className="marketplace-detail-quickmeta">
              {listing.year}. · {listing.mileageKm.toLocaleString(locale)} km
            </p>

            {tier !== "basic" ? (
              <div className="marketplace-detail-scorebox">
                <p className="marketplace-detail-scorelabel">
                  {t("detail.vehicleScore")}
                </p>
                <p className="marketplace-detail-scorevalue">
                  {listing.vehicleScore ?? "—"}
                  <span>/100</span>
                </p>
                <p className="marketplace-detail-hint">{t("detail.trustScoreHint")}</p>
                <ul className="marketplace-detail-reasons">
                  {reasons.map(
                    (r: { type: "plus" | "minus"; text: string }, i: number) => (
                      <li
                        key={`${r.type}-${i}`}
                        className={
                          r.type === "plus"
                            ? "marketplace-reason-plus"
                            : "marketplace-reason-minus"
                        }
                      >
                        {r.type === "plus" ? "+" : "−"} {r.text}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ) : (
              <p className="marketplace-detail-basic">{t("detail.basicNotice")}</p>
            )}

            <div className="marketplace-detail-datalayer">
              <p className="marketplace-detail-datalayer-title">
                {t("detail.dataLayer")}
              </p>
              <ul className="marketplace-detail-datalayer-chips">
                <li>{t("row.documentedMileage")}</li>
                <li>
                  {services.length > 0
                    ? t("row.serviceHistory")
                    : t("detail.noServices")}
                </li>
                {passportHref ? (
                  <li>{t("row.passport")}</li>
                ) : (
                  <li className="muted">{t("detail.noPassport")}</li>
                )}
              </ul>
            </div>

            {passportHref ? (
              <Link
                href={passportHref}
                className="marketplace-btn marketplace-btn-primary marketplace-detail-passport-cta"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("detail.viewPassport")}
              </Link>
            ) : null}
            {passportHref ? (
              <p className="marketplace-detail-hint">{t("detail.passportHint")}</p>
            ) : null}

            {listing.status === "published" || listing.status === "reserved" ? (
              <ContactSellerPanel
                slug={listing.slug}
                sellerUserId={listing.sellerUserId}
                currentUserId={sessionUser?.id ?? null}
              />
            ) : null}
          </div>

          {profile?.knownIssuesSummary ? (
            <div className="marketplace-detail-card">
              <h2 className="marketplace-section-title">{t("detail.knownIssues")}</h2>
              <p>{profile.knownIssuesSummary}</p>
            </div>
          ) : null}

          {faults.filter((f) => f.status === "active").length > 0 ? (
            <div className="marketplace-detail-card">
              <h2 className="marketplace-section-title">{t("detail.activeIssues")}</h2>
              <ul className="marketplace-detail-issues">
                {faults
                  .filter((f) => f.status === "active")
                  .map((f) => (
                    <li key={f.id}>
                      {f.code ? `${f.code} · ` : ""}
                      {f.title}
                    </li>
                  ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </main>
    </div>
  );
}
