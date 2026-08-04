import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function AppNotFound() {
  const t = await getTranslations("errorPages");

  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
        404
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
        {t("notFoundTitle")}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {t("notFoundBody")}
      </p>
      <Link href="/app" className="btn-primary mt-8">
        {t("appNotFoundCta")}
      </Link>
    </div>
  );
}
