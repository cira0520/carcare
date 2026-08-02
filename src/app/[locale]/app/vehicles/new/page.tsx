import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { VehicleForm } from "@/features/vehicles/VehicleForm";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function NewVehiclePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const t = await getTranslations("vehicles");

  return (
    <div>
      <Link
        href="/app/vehicles"
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {t("back")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("createTitle")}
      </h1>
      <p className="mt-2 text-muted">{t("createSubtitle")}</p>
      <div className="mt-8">
        <VehicleForm mode="create" />
      </div>
    </div>
  );
}
