import { getTranslations } from "next-intl/server";
import {
  getPartnersForPlacement,
  type PartnerItem,
} from "@/features/landing/partners";
import { PartnerLogoTile } from "./PartnerLogoTile";

/** Below this count, show a static row so one logo is not repeated across the strip. */
const MARQUEE_MIN_UNIQUE = 5;

function StaticRow({ partners }: { partners: PartnerItem[] }) {
  return (
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-4 px-5 md:gap-5 md:px-8">
      {partners.map((partner) => (
        <PartnerLogoTile key={partner.id} partner={partner} size="strip" />
      ))}
    </div>
  );
}

function MarqueeTrack({ partners }: { partners: PartnerItem[] }) {
  return (
    <div className="partners-marquee relative">
      <div className="partners-marquee-fade pointer-events-none absolute inset-y-0 left-0 z-10 w-12 md:w-24" />
      <div className="partners-marquee-fade partners-marquee-fade-right pointer-events-none absolute inset-y-0 right-0 z-10 w-12 md:w-24" />

      <div className="partners-marquee-viewport overflow-hidden py-1">
        <div className="partners-marquee-track gap-4 md:gap-5">
          <div className="partners-marquee-half flex shrink-0 items-center gap-4 md:gap-5">
            {partners.map((partner) => (
              <PartnerLogoTile
                key={`${partner.id}-a`}
                partner={partner}
                size="strip"
              />
            ))}
          </div>
          <div
            className="partners-marquee-half partners-marquee-dup flex shrink-0 items-center gap-4 md:gap-5"
            aria-hidden
          >
            {partners.map((partner) => (
              <PartnerLogoTile
                key={`${partner.id}-b`}
                partner={partner}
                size="strip"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Homepage strip under Hero — friends & partners logos. */
export async function PartnersMarquee() {
  const partners = await getPartnersForPlacement("strip");
  if (partners.length === 0) return null;

  const t = await getTranslations("partners");
  const useMarquee = partners.length >= MARQUEE_MIN_UNIQUE;

  return (
    <section
      className="landing-section relative overflow-hidden border-t border-border/70"
      aria-label={t("aria")}
    >
      <div className="mx-auto max-w-6xl px-5 pt-10 md:px-8 md:pt-12">
        <p className="text-center text-xs font-semibold tracking-[0.18em] text-muted uppercase">
          {t("eyebrow")}
        </p>
      </div>

      <div className="mt-8 pb-12 md:mt-10 md:pb-14">
        {useMarquee ? (
          <MarqueeTrack partners={partners} />
        ) : (
          <StaticRow partners={partners} />
        )}
      </div>
    </section>
  );
}
