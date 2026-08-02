import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import { ReminderForm } from "@/features/maintenance/ReminderForm";
import { getUserReminderChannelDefaults } from "@/features/maintenance/prefs";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function NewVehicleReminderPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const [vehicle, channelDefaults] = await Promise.all([
    getVehicleForUser(user.id, id),
    getUserReminderChannelDefaults(user.id),
  ]);
  if (!vehicle) notFound();

  const t = await getTranslations("reminders");

  return (
    <div>
      <Link
        href={`/app/vehicles/${vehicle.id}`}
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {vehicle.make} {vehicle.model}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("createTitle")}
      </h1>
      <p className="mt-2 text-muted">{t("createSubtitle")}</p>
      <div className="mt-8">
        <ReminderForm
          mode="create"
          defaultVehicleId={vehicle.id}
          returnTo="vehicle"
          channelDefaults={channelDefaults}
          vehicles={[
            {
              id: vehicle.id,
              make: vehicle.make,
              model: vehicle.model,
            },
          ]}
        />
      </div>
    </div>
  );
}
