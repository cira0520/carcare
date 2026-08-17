import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function ProfileMarketplaceLinks() {
  const t = await getTranslations("profile.marketplace");

  return (
    <section className="dash-card space-y-3 rounded-2xl p-5">
      <div>
        <p className="text-xs font-semibold tracking-wide text-accent uppercase">
          {t("eyebrow")}
        </p>
        <h2 className="mt-1 text-lg font-semibold text-foreground">{t("title")}</h2>
        <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/marketplace" className="btn-primary text-sm">
          {t("browseCta")}
        </Link>
        <Link
          href="/app/marketplace"
          className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-accent/40"
        >
          {t("sellCta")}
        </Link>
      </div>
    </section>
  );
}
