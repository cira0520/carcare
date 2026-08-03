import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getListingBySlug } from "@/features/marketplace/service";
import { listServicesForVehicle } from "@/features/service-book/service";
import { listFaultsForVehicle } from "@/features/faults/service";
import { BuyerAskPanel } from "@/features/marketplace/BuyerAskPanel";
import { ContactSellerPanel } from "@/features/marketplace/ContactSellerPanel";
import { TrustTierBadge } from "@/features/marketplace/TrustTierBadge";
import {
  TIER_META,
  normalizeListingTrustTier,
} from "@/features/marketplace/tiers";
import { getSessionUser } from "@/lib/auth/session";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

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

  const { listing, photos, score, profile } = detail;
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

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#0c1a2e_0%,_#060b14_55%,_#04070c_100%)] text-zinc-100">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
          <Link href="/marketplace" className="text-sky-400 hover:text-sky-300">
            ← {t("back")}
          </Link>
          <TrustTierBadge tier={tier} locale={locale} showShort />
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-[1.4fr_1fr] md:px-8">
        <div>
          <div className="aspect-[16/10] overflow-hidden bg-zinc-900">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover.url} alt="" className="h-full w-full object-cover" />
            ) : null}
          </div>
          {photos.length > 1 ? (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {photos.slice(0, 8).map((p: { id: string; url: string }) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={p.id}
                  src={p.url}
                  alt=""
                  className="aspect-video object-cover opacity-80"
                />
              ))}
            </div>
          ) : null}

          <section className="mt-10">
            <h2 className="text-lg font-semibold text-white">
              {t("detail.serviceTimeline")}
            </h2>
            <ul className="mt-4 space-y-3 border-l border-white/15 pl-4 text-sm text-zinc-300">
              {services.length === 0 ? (
                <li>{t("detail.noServices")}</li>
              ) : (
                services.slice(0, 20).map((s) => (
                  <li key={s.id}>
                    <span className="text-zinc-500">
                      {String(s.servedAt).slice(0, 10)}
                    </span>{" "}
                    — {s.title}
                    {s.odometerKm != null
                      ? ` · ${s.odometerKm.toLocaleString(locale)} km`
                      : ""}
                  </li>
                ))
              )}
            </ul>
          </section>

          {tier !== "basic" ? (
            <section className="mt-10">
              <h2 className="text-lg font-semibold text-white">
                {t("detail.askAi")}
              </h2>
              <p className="mt-2 text-sm text-zinc-400">{t("detail.askAiHint")}</p>
              <div className="mt-4">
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
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-8">
          <div>
            <p className={`text-sm ${tierMeta.colorClass}`}>
              {tierMeta.emoji}{" "}
              {locale === "sr" ? tierMeta.labelSr : tierMeta.labelEn}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl text-white">
              {listing.title}
            </h1>
            <p className="mt-2 text-2xl font-semibold text-sky-300">
              {Number(listing.priceAmount).toLocaleString(locale)}{" "}
              {listing.currency}
            </p>
            <p className="mt-2 text-sm text-zinc-400">
              {listing.mileageKm.toLocaleString(locale)} km · {listing.fuel} ·{" "}
              {listing.transmission}
              {listing.engine ? ` · ${listing.engine}` : ""}
            </p>
            {(listing.locationCity || listing.locationCountry) && (
              <p className="mt-1 text-sm text-zinc-500">
                {[listing.locationCity, listing.locationCountry]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            )}
          </div>

          {tier !== "basic" ? (
            <div className="border border-white/10 bg-white/[0.03] p-5">
              <p className="text-xs tracking-wide text-zinc-500 uppercase">
                {t("detail.vehicleScore")}
              </p>
              <p className="mt-2 text-4xl font-semibold text-white">
                {listing.vehicleScore ?? "—"}
                <span className="text-lg text-zinc-500">/100</span>
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {reasons.map(
                  (r: { type: "plus" | "minus"; text: string }, i: number) => (
                    <li
                      key={`${r.type}-${i}`}
                      className={
                        r.type === "plus" ? "text-emerald-400" : "text-amber-300"
                      }
                    >
                      {r.type === "plus" ? "+" : "−"} {r.text}
                    </li>
                  ),
                )}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-zinc-500">{t("detail.basicNotice")}</p>
          )}

          <div>
            <h2 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase">
              {t("detail.description")}
            </h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
              {listing.aiDescription || listing.description || "—"}
            </p>
          </div>

          {listing.status === "published" || listing.status === "reserved" ? (
            <ContactSellerPanel
              slug={listing.slug}
              sellerUserId={listing.sellerUserId}
              currentUserId={sessionUser?.id ?? null}
            />
          ) : null}

          {profile?.knownIssuesSummary ? (
            <div>
              <h2 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase">
                {t("detail.knownIssues")}
              </h2>
              <p className="mt-3 text-sm text-zinc-300">
                {profile.knownIssuesSummary}
              </p>
            </div>
          ) : null}

          {faults.filter((f) => f.status === "active").length > 0 ? (
            <div>
              <h2 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase">
                {t("detail.activeIssues")}
              </h2>
              <ul className="mt-3 space-y-1 text-sm text-zinc-300">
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
