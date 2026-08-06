import { getTranslations } from "next-intl/server";
import {
  getEnabledPartners,
  type PartnerItem,
} from "@/features/landing/partners";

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

/** Repeat until the half-track is long enough for a seamless scroll. */
function buildHalf(partners: PartnerItem[], minCount = 6): PartnerItem[] {
  const half: PartnerItem[] = [];
  while (half.length < minCount) {
    half.push(...partners);
  }
  return half;
}

export async function PartnersMarquee() {
  const partners = await getEnabledPartners();
  if (partners.length === 0) return null;

  const t = await getTranslations("partners");
  const half = buildHalf(partners);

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

      <div className="partners-marquee relative mt-6 pb-10 md:mt-8 md:pb-12">
        <div className="partners-marquee-fade pointer-events-none absolute inset-y-0 left-0 z-10 w-12 md:w-24" />
        <div className="partners-marquee-fade partners-marquee-fade-right pointer-events-none absolute inset-y-0 right-0 z-10 w-12 md:w-24" />

        <div className="partners-marquee-viewport overflow-hidden">
          <div className="partners-marquee-track">
            <div className="partners-marquee-half flex shrink-0 items-center">
              {half.map((partner, index) => (
                <PartnerLogo
                  key={`${partner.id}-a-${index}`}
                  partner={partner}
                />
              ))}
            </div>
            <div
              className="partners-marquee-half partners-marquee-dup flex shrink-0 items-center"
              aria-hidden
            >
              {half.map((partner, index) => (
                <PartnerLogo
                  key={`${partner.id}-b-${index}`}
                  partner={partner}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
