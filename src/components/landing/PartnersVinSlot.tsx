import { getTranslations } from "next-intl/server";
import { ScanSearch } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { getPartnersForPlacement } from "@/features/landing/partners";

/**
 * Contextual partner spotlight near vehicle-history / VIN messaging.
 * Hidden when no partner has the "vin" placement enabled.
 */
export async function PartnersVinSlot() {
  const partners = await getPartnersForPlacement("vin");
  if (partners.length === 0) return null;

  const t = await getTranslations("partners");
  const featured = partners[0];
  const others = partners.slice(1);

  const cardInner = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-white/80">
          <ScanSearch className="h-4 w-4 text-accent" strokeWidth={1.75} />
          {t("vin.badge")}
        </div>
        <span className="rounded-md border border-white/12 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium tracking-wide text-white/55 uppercase">
          {t("vin.partnerTag")}
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-white md:text-2xl">
            {t("vin.title")}
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/55 md:text-base">
            {featured.blurb || t("vin.subtitle", { name: featured.name })}
          </p>
          {featured.href ? (
            <a
              href={featured.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex text-sm font-medium text-accent hover:underline"
            >
              {t("vin.cta", { name: featured.name })}
            </a>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-6 py-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={featured.logoUrl}
            alt={featured.name}
            className="max-h-12 w-auto max-w-[180px] object-contain"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      {others.length > 0 ? (
        <ul className="mt-6 flex flex-wrap items-center gap-6 border-t border-white/8 pt-5">
          {others.map((partner) => {
            const logo = (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={partner.logoUrl}
                alt={partner.name}
                className="max-h-8 w-auto max-w-[120px] object-contain opacity-80"
                loading="lazy"
                decoding="async"
              />
            );
            return (
              <li key={partner.id}>
                {partner.href ? (
                  <a
                    href={partner.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={partner.name}
                    aria-label={partner.name}
                  >
                    {logo}
                  </a>
                ) : (
                  logo
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </>
  );

  return (
    <section
      id="partners-vin"
      className="landing-section relative scroll-mt-20 overflow-hidden border-t border-border/80"
      aria-label={t("vin.aria")}
    >
      <div className="pointer-events-none absolute inset-0 landing-radial opacity-70" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <Reveal className="rounded-2xl border border-white/12 bg-[#0a1017]/95 p-5 shadow-[0_30px_70px_-28px_rgba(0,0,0,0.7)] md:p-7">
          {featured.href ? (
            <div>{cardInner}</div>
          ) : (
            cardInner
          )}
        </Reveal>
      </div>
    </section>
  );
}
