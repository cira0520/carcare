import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function LocaleNotFound() {
  const t = await getTranslations("errorPages");

  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
        404
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("notFoundTitle")}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {t("notFoundBody")}
      </p>
      <Link href="/" className="btn-primary mt-8">
        {t("notFoundCta")}
      </Link>
    </div>
  );
}
