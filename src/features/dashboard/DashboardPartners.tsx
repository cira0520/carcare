import { getTranslations } from "next-intl/server";
import { getPartnersForPlacement } from "@/features/landing/partners";
import { PartnerLogoTile } from "@/components/landing/PartnerLogoTile";

/** Collaborator logos on the logged-in garage dashboard. */
export async function DashboardPartners() {
  const partners = await getPartnersForPlacement("dashboard");
  if (partners.length === 0) return null;

  const t = await getTranslations("dashboard.partners");

  return (
    <section className="dash-card rounded-2xl p-5 md:p-6">
      <p className="text-[11px] font-semibold tracking-[0.18em] text-accent uppercase">
        {t("eyebrow")}
      </p>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground">
        {t("title")}
      </h2>
      <p className="mt-1 max-w-xl text-sm text-muted">{t("subtitle")}</p>
      <ul className="mt-5 flex flex-wrap items-center gap-3 md:gap-4">
        {partners.map((partner) => (
          <li
            key={partner.id}
            className="rounded-xl border border-border/80 bg-background/80 px-2 py-1"
          >
            <PartnerLogoTile partner={partner} size="footer" />
          </li>
        ))}
      </ul>
    </section>
  );
}
