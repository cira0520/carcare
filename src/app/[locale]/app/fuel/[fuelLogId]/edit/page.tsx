import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { FuelLogForm } from "@/features/fuel/FuelLogForm";
import { getFuelLogForUser } from "@/features/fuel/service";
import { PageHeader } from "@/components/ui/PageHeader";
import { Surface } from "@/components/ui/Surface";

type PageProps = {
  params: Promise<{ locale: string; fuelLogId: string }>;
};

export default async function EditFuelLogPage({ params }: PageProps) {
  const { locale, fuelLogId } = await params;
  setRequestLocale(locale);

  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const fuelLog = await getFuelLogForUser(user.id, fuelLogId);
  if (!fuelLog) notFound();

  const t = await getTranslations("fuel");
  const vehicles = await listVehiclesForUser(user.id);

  return (
    <div>
      <PageHeader title={t("editTitle")} subtitle={t("editSubtitle")} />
      <Surface className="max-w-xl" tone="glass">
        <FuelLogForm
          mode="edit"
          fuelLog={fuelLog}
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
