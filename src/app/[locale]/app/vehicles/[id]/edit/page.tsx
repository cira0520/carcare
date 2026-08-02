import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import { VehicleForm } from "@/features/vehicles/VehicleForm";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function EditVehiclePage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicle = await getVehicleForUser(user.id, id);
  if (!vehicle) notFound();

  const t = await getTranslations("vehicles");

  return (
    <div>
      <Link
        href={`/app/vehicles/${vehicle.id}`}
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {t("backToDetails")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("editTitle")}
      </h1>
      <p className="mt-2 text-muted">
        {vehicle.make} {vehicle.model}
      </p>
      <div className="mt-8">
        <VehicleForm mode="edit" vehicle={vehicle} />
      </div>
    </div>
  );
}
