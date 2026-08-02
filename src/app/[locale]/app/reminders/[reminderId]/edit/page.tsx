import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { getReminderForUser } from "@/features/maintenance/service";
import { ReminderForm } from "@/features/maintenance/ReminderForm";

type PageProps = {
  params: Promise<{ locale: string; reminderId: string }>;
};

export default async function EditReminderPage({ params }: PageProps) {
  const { locale, reminderId } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const [reminder, vehicles] = await Promise.all([
    getReminderForUser(user.id, reminderId),
    listVehiclesForUser(user.id),
  ]);
  if (!reminder) notFound();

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
        {t("editTitle")}
      </h1>
      <div className="mt-8">
        <ReminderForm
          mode="edit"
          reminder={reminder}
          vehicles={vehicles.map((v) => ({
            id: v.id,
            make: v.make,
            model: v.model,
          }))}
        />
      </div>
    </div>
  );
}
