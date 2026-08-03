import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { searchListings } from "@/features/marketplace/service";
import { TrustTierBadge } from "@/features/marketplace/TrustTierBadge";
import {
  isListingTrustTier,
  type ListingTrustTier,
} from "@/features/marketplace/tiers";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function MarketplaceBrowsePage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = await getTranslations("marketplace");

  const tierParam = one(sp.tier);
  const trustTier: ListingTrustTier | undefined = isListingTrustTier(tierParam)
    ? tierParam
    : undefined;
  const minVerified =
    one(sp.verified) === "1" || one(sp.minTier) === "verified";

  const results = await searchListings({
    make: one(sp.make),
    model: one(sp.model),
    yearMin: one(sp.yearMin) ? Number(one(sp.yearMin)) : undefined,
    yearMax: one(sp.yearMax) ? Number(one(sp.yearMax)) : undefined,
    fuel: one(sp.fuel),
    transmission: one(sp.transmission),
    mileageMax: one(sp.mileageMax) ? Number(one(sp.mileageMax)) : undefined,
    priceMin: one(sp.priceMin) ? Number(one(sp.priceMin)) : undefined,
    priceMax: one(sp.priceMax) ? Number(one(sp.priceMax)) : undefined,
    trustTier,
    minTrustTier: !trustTier && minVerified ? "verified" : undefined,
    verifiedOnly: minVerified && !trustTier,
    scoreMin: one(sp.scoreMin) ? Number(one(sp.scoreMin)) : undefined,
    q: one(sp.q),
  });

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top,_#0c1a2e_0%,_#060b14_55%,_#04070c_100%)] text-zinc-100">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        }}
        aria-hidden
      />

      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
          <Link href="/" className="font-[family-name:var(--font-display)] text-xl tracking-tight text-white">
            CarCare <span className="text-sky-400">Market</span>
          </Link>
          <div className="flex gap-3 text-sm">
            <Link href="/app/marketplace" className="text-zinc-300 hover:text-white">
              {t("sellCta")}
            </Link>
            <Link href="/login" className="text-sky-400 hover:text-sky-300">
              {t("signIn")}
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-12 md:px-8">
        <section className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-sky-400/90 uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl leading-tight text-white md:text-5xl">
            {t("title")}
          </h1>
          <p className="mt-4 text-lg text-zinc-400">{t("subtitle")}</p>
        </section>

        <section className="mt-10 grid gap-6 border-y border-white/10 py-8 md:grid-cols-3">
          <div>
            <p className="text-sm text-emerald-400">{t("tiers.basicLabel")}</p>
            <p className="mt-2 text-sm text-zinc-400">{t("tiers.basicDesc")}</p>
          </div>
          <div>
            <p className="text-sm text-sky-400">{t("tiers.verifiedLabel")}</p>
            <p className="mt-2 text-sm text-zinc-400">{t("tiers.verifiedDesc")}</p>
          </div>
          <div>
            <p className="text-sm text-violet-300">{t("tiers.certifiedLabel")}</p>
            <p className="mt-2 text-sm text-zinc-400">{t("tiers.certifiedDesc")}</p>
          </div>
        </section>

        <form className="mt-10 grid gap-3 border-b border-white/10 pb-6 md:grid-cols-6">
          <input
            name="q"
            defaultValue={one(sp.q) || ""}
            placeholder={t("filters.search")}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white md:col-span-2"
          />
          <input
            name="make"
            defaultValue={one(sp.make) || ""}
            placeholder={t("filters.make")}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
          />
          <input
            name="model"
            defaultValue={one(sp.model) || ""}
            placeholder={t("filters.model")}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
          />
          <input
            name="scoreMin"
            type="number"
            defaultValue={one(sp.scoreMin) || ""}
            placeholder={t("filters.scoreMin")}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
          />
          <select
            name="tier"
            defaultValue={trustTier || ""}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
          >
            <option value="">{t("filters.anyTier")}</option>
            <option value="basic">{t("filters.tierBasic")}</option>
            <option value="verified">{t("filters.tierVerified")}</option>
            <option value="certified">{t("filters.tierCertified")}</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-zinc-300 md:col-span-2">
            <input
              type="checkbox"
              name="verified"
              value="1"
              defaultChecked={minVerified}
            />
            {t("filters.verifiedOnly")}
          </label>
          <button
            type="submit"
            className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 md:col-span-6 md:w-fit"
          >
            {t("filters.apply")}
          </button>
        </form>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {results.length === 0 ? (
            <p className="text-zinc-400 sm:col-span-2 lg:col-span-3">
              {t("empty")}
            </p>
          ) : (
            results.map(({ listing, photos }) => {
              const cover =
                photos.find((p: { isCover: boolean }) => p.isCover) || photos[0];
              return (
                <Link
                  key={listing.id}
                  href={`/marketplace/${listing.slug}`}
                  className="group block"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-zinc-900">
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover.url}
                        alt=""
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-zinc-600">
                        {listing.make}
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-white">{listing.title}</p>
                      <p className="mt-1 text-sm text-zinc-400">
                        {listing.mileageKm.toLocaleString(locale)} km
                        {listing.locationCity
                          ? ` · ${listing.locationCity}`
                          : ""}
                      </p>
                    </div>
                    <p className="shrink-0 text-right font-semibold text-sky-300">
                      {Number(listing.priceAmount).toLocaleString(locale)}{" "}
                      {listing.currency}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs">
                    <TrustTierBadge tier={listing.trustTier} locale={locale} />
                    {listing.vehicleScore != null ? (
                      <span className="text-zinc-300">
                        {t("badge.score", { score: listing.vehicleScore })}
                      </span>
                    ) : null}
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
