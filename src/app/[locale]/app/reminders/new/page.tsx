import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { ReminderForm } from "@/features/maintenance/ReminderForm";
import { getUserReminderChannelDefaults } from "@/features/maintenance/prefs";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function NewReminderPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const [vehicles, channelDefaults] = await Promise.all([
    listVehiclesForUser(user.id),
    getUserReminderChannelDefaults(user.id),
  ]);
  const t = await getTranslations("reminders");

  return (
    <div>
      <Link
        href="/app/reminders"
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {t("back")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("createTitle")}
      </h1>
      <p className="mt-2 text-muted">{t("createSubtitle")}</p>
      <div className="mt-8">
        {vehicles.length === 0 ? (
          <p className="text-sm text-muted">
            {t("needVehicle")}{" "}
            <Link
              href="/app/vehicles/new"
              className="font-medium text-accent underline"
            >
              {t("addVehicle")}
            </Link>
          </p>
        ) : (
          <ReminderForm
            mode="create"
            channelDefaults={channelDefaults}
            vehicles={vehicles.map((v) => ({
              id: v.id,
              make: v.make,
              model: v.model,
            }))}
          />
        )}
      </div>
    </div>
  );
}
