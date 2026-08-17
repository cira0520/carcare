import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { searchListings } from "@/features/marketplace/service";
import { TrustTierBadge } from "@/features/marketplace/TrustTierBadge";
import { Reveal } from "@/components/ui/Reveal";
import { Gauge, FileText, QrCode, ShieldCheck } from "lucide-react";

type Props = {
  locale: string;
};

export async function LandingMarketSection({ locale }: Props) {
  const [t, sessionUser, results] = await Promise.all([
    getTranslations("landingMarket"),
    getSessionUser(),
    searchListings({ sort: "newest", limit: 3 }),
  ]);

  return (
    <section
      id="market"
      className="scroll-mt-20 border-t border-border/80 bg-[linear-gradient(180deg,transparent,rgba(59,130,246,0.04))] landing-section"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        {results.length === 0 ? (
          <Reveal delay={80} className="mt-10 rounded-2xl border border-border/80 bg-surface/50 p-8 text-center">
            <p className="font-[family-name:var(--font-display)] text-xl font-semibold">
              {t("emptyTitle")}
            </p>
            <p className="mt-2 text-muted">{t("emptyBody")}</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/marketplace" className="btn-primary">
                {t("cta")}
              </Link>
              <Link
                href={
                  sessionUser
                    ? "/app/marketplace/new"
                    : "/login?next=/app/marketplace/new"
                }
                className="btn-ghost"
              >
                {t("sellCta")}
              </Link>
            </div>
          </Reveal>
        ) : (
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {results.map(({ listing, photos }, index) => {
              const cover = photos.find((p: { isCover: boolean }) => p.isCover) || photos[0];
              const price = Number(listing.priceAmount).toLocaleString(locale);
              const location = [listing.locationCity, listing.locationCountry]
                .filter(Boolean)
                .join(", ");
              const hasHistory = listing.trustTier !== "basic";

              return (
                <Reveal key={listing.id} delay={index * 60} as="li">
                  <Link
                    href={`/marketplace/${listing.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface/70 transition hover:border-accent/40 hover:shadow-[var(--shadow-soft)]"
                  >
                    <div className="relative aspect-[16/10] bg-muted/20">
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cover.url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-muted">
                          {listing.make} {listing.model}
                        </div>
                      )}
                      {listing.trustTier !== "basic" ? (
                        <span className="absolute left-3 top-3">
                          <TrustTierBadge
                            tier={listing.trustTier}
                            locale={locale}
                            className="!text-[11px]"
                          />
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold leading-snug group-hover:text-accent">
                          {listing.make} {listing.model}
                        </h3>
                        <p className="shrink-0 text-lg font-bold text-accent">
                          {price} {listing.currency}
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {listing.year} · {listing.mileageKm.toLocaleString(locale)} km
                        {location ? ` · ${location}` : ""}
                      </p>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {listing.vehicleScore != null ? (
                          <li className="landing-market-chip">
                            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                            {listing.vehicleScore}/100
                          </li>
                        ) : null}
                        {hasHistory ? (
                          <>
                            <li className="landing-market-chip">
                              <QrCode className="h-3.5 w-3.5" aria-hidden />
                              Passport
                            </li>
                            <li className="landing-market-chip">
                              <FileText className="h-3.5 w-3.5" aria-hidden />
                              History
                            </li>
                          </>
                        ) : null}
                        <li className="landing-market-chip">
                          <Gauge className="h-3.5 w-3.5" aria-hidden />
                          Mileage
                        </li>
                      </ul>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
        )}

        <Reveal delay={120} className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-muted">
            {t("differentiator")}
          </p>
          <Link href="/marketplace" className="btn-primary shrink-0">
            {t("cta")}
            <span className="btn-arrow" aria-hidden>
              →
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
