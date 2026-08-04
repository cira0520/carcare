import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { FuelLogForm } from "@/features/fuel/FuelLogForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { Surface } from "@/components/ui/Surface";
import { Link } from "@/i18n/navigation";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ vehicle?: string }>;
};

export default async function NewFuelLogPage({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;
  const { vehicle } = await searchParams;
  setRequestLocale(locale);

  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const t = await getTranslations("fuel");
  const vehicles = await listVehiclesForUser(user.id);

  if (vehicles.length === 0) {
    return (
      <div>
        <PageHeader title={t("createTitle")} subtitle={t("noVehicles")} />
        <Link href="/app/vehicles/new" className="btn-primary">
          {t("addVehicle")}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={t("createTitle")} subtitle={t("createSubtitle")} />
      <Surface className="max-w-xl" tone="glass">
        <FuelLogForm
          mode="create"
          defaultVehicleId={vehicle}
          vehicles={vehicles.map((v) => ({
            id: v.id,
            make: v.make,
            model: v.model,
            currentKm: v.currentKm,
            fuel: v.fuel,
          }))}
        />
      </Surface>
    </div>
  );
}
