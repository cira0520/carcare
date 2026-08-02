import { setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { listRemindersForUser } from "@/features/maintenance/service";
import { RemindersPageView } from "@/features/maintenance/RemindersPageView";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ vehicle?: string }>;
};

export default async function RemindersPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { vehicle: vehicleId } = await searchParams;
  setRequestLocale(locale);

  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicles = await listVehiclesForUser(user.id);
  const selected =
    vehicleId && vehicles.some((v) => v.id === vehicleId) ? vehicleId : undefined;

  const reminders = await listRemindersForUser(user.id, {
    vehicleId: selected,
    includeCompleted: true,
  });

  return (
    <RemindersPageView
      locale={locale}
      reminders={reminders}
      selectedVehicleId={selected}
      vehicles={vehicles.map((v) => ({
        id: v.id,
        make: v.make,
        model: v.model,
      }))}
    />
  );
}
