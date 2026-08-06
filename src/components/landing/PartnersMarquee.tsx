import { getTranslations } from "next-intl/server";
import {
  getEnabledPartners,
  type PartnerItem,
} from "@/features/landing/partners";

/** Below this count, show a static row so one logo is not repeated across the strip. */
const MARQUEE_MIN_UNIQUE = 5;

function PartnerLogo({ partner }: { partner: PartnerItem }) {
  const image = (
    // eslint-disable-next-line @next/next/no-img-element -- dynamic admin uploads
    <img
      src={partner.logoUrl}
      alt=""
      className="partners-marquee-logo max-h-10 w-auto max-w-[140px] object-contain md:max-h-12"
      loading="lazy"
      decoding="async"
    />
  );

  if (partner.href) {
    return (
      <a
        href={partner.href}
        target="_blank"
        rel="noopener noreferrer"
        className="partners-marquee-item inline-flex h-16 items-center justify-center px-8 md:h-20 md:px-10"
        title={partner.name}
        aria-label={partner.name}
      >
        {image}
      </a>
    );
  }

  return (
    <span
      className="partners-marquee-item inline-flex h-16 items-center justify-center px-8 md:h-20 md:px-10"
      title={partner.name}
      role="img"
      aria-label={partner.name}
    >
      {image}
    </span>
  );
}

function StaticRow({ partners }: { partners: PartnerItem[] }) {
  return (
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-2 gap-y-2 px-5 md:px-8">
      {partners.map((partner) => (
        <PartnerLogo key={partner.id} partner={partner} />
      ))}
    </div>
  );
}

function MarqueeTrack({ partners }: { partners: PartnerItem[] }) {
  return (
    <div className="partners-marquee relative">
      <div className="partners-marquee-fade pointer-events-none absolute inset-y-0 left-0 z-10 w-12 md:w-24" />
      <div className="partners-marquee-fade partners-marquee-fade-right pointer-events-none absolute inset-y-0 right-0 z-10 w-12 md:w-24" />

      <div className="partners-marquee-viewport overflow-hidden">
        <div className="partners-marquee-track">
          <div className="partners-marquee-half flex shrink-0 items-center">
            {partners.map((partner) => (
              <PartnerLogo key={`${partner.id}-a`} partner={partner} />
            ))}
          </div>
          {/* Exact copy for seamless -50% loop — not visible as spam when unique count is high */}
          <div
            className="partners-marquee-half partners-marquee-dup flex shrink-0 items-center"
            aria-hidden
          >
            {partners.map((partner) => (
              <PartnerLogo key={`${partner.id}-b`} partner={partner} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export async function PartnersMarquee() {
  const partners = await getEnabledPartners();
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

      <div className="mt-6 pb-10 md:mt-8 md:pb-12">
        {useMarquee ? (
          <MarqueeTrack partners={partners} />
        ) : (
          <StaticRow partners={partners} />
        )}
      </div>
    </section>
  );
}
