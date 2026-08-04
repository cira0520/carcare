import { setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { FuelDashboard } from "@/features/fuel/FuelDashboard";
import { listFuelLogsForUser } from "@/features/fuel/service";
import { summarizeFuelLogs } from "@/features/fuel/consumption";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ vehicle?: string }>;
};

export default async function FuelPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { vehicle } = await searchParams;
  setRequestLocale(locale);

  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicles = await listVehiclesForUser(user.id);
  const selected =
    vehicle && vehicles.some((v) => v.id === vehicle) ? vehicle : undefined;

  const logs = await listFuelLogsForUser(user.id, selected);

  return (
    <FuelDashboard
      locale={locale}
      logs={logs}
      summary={summarizeFuelLogs(logs)}
      vehicles={vehicles.map((v) => ({
        id: v.id,
        make: v.make,
        model: v.model,
      }))}
      selectedVehicleId={selected}
    />
  );
}
