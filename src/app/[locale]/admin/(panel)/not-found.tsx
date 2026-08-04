import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** Also shown when an admin role lacks permission for a section. */
export default async function AdminPanelNotFound() {
  const t = await getTranslations("errorPages");

  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
        {t("adminNotFoundTitle")}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {t("adminNotFoundBody")}
      </p>
      <Link href="/admin" className="btn-primary mt-8">
        {t("adminNotFoundCta")}
      </Link>
    </div>
  );
}
