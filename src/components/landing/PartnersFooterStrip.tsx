import { getTranslations } from "next-intl/server";
import { getPartnersForPlacement } from "@/features/landing/partners";

/** Compact partner logo row for the site footer. */
export async function PartnersFooterStrip() {
  const partners = await getPartnersForPlacement("footer");
  if (partners.length === 0) return null;

  const t = await getTranslations("partners");

  return (
    <div className="relative border-t border-border dark:border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-6 md:flex-row md:justify-between md:px-8">
        <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase dark:text-hero-ink/55">
          {t("footer.eyebrow")}
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {partners.map((partner) => {
            const logo = (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={partner.logoUrl}
                alt={partner.name}
                className="max-h-7 w-auto max-w-[110px] object-contain opacity-70 transition-opacity hover:opacity-100 dark:opacity-60 dark:hover:opacity-90"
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
      </div>
    </div>
  );
}
