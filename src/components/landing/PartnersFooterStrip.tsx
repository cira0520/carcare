import { getTranslations } from "next-intl/server";
import { getPartnersForPlacement } from "@/features/landing/partners";
import { PartnerLogoTile } from "./PartnerLogoTile";

/** Partner logo row for the site footer — light plates, readable size. */
export async function PartnersFooterStrip() {
  const partners = await getPartnersForPlacement("footer");
  if (partners.length === 0) return null;

  const t = await getTranslations("partners");

  return (
    <div className="relative border-t border-border dark:border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-5 py-8 md:px-8">
        <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase dark:text-hero-ink/55">
          {t("footer.eyebrow")}
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-4 md:gap-5">
          {partners.map((partner) => (
            <li key={partner.id}>
              <PartnerLogoTile partner={partner} size="footer" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
