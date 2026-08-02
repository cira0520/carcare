import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ReminderWithVehicle } from "./service";
import type { ReminderType } from "@/lib/db/schema/maintenance-reminders";
import type { ReminderUrgency } from "./status";
import { ReminderList } from "./ReminderList";

type RemindersPanelProps = {
  vehicleId: string;
  reminders: ReminderWithVehicle[];
  locale: string;
};

export async function RemindersPanel({
  vehicleId,
  reminders,
  locale,
}: RemindersPanelProps) {
  const t = await getTranslations("reminders");

  return (
    <section className="mt-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
            {t("panelTitle")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("panelSubtitle")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/app/reminders?vehicle=${vehicleId}`}
            className="rounded border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:border-steel/40"
          >
            {t("viewAll")}
          </Link>
          <Link
            href={`/app/vehicles/${vehicleId}/reminders/new`}
            className="rounded bg-steel px-4 py-2.5 text-sm font-semibold text-hero-ink transition hover:brightness-125"
          >
            {t("add")}
          </Link>
        </div>
      </div>

      <ReminderList
        reminders={reminders.slice(0, 8)}
        locale={locale}
        showVehicle={false}
        returnTo="vehicle"
        labels={{
          emptyTitle: t("emptyTitle"),
          emptyHint: t("emptyHint"),
          edit: t("edit"),
          delete: t("delete"),
          complete: t("complete"),
          reopen: t("reopen"),
          emailOn: t("emailOn"),
          emailOff: t("emailOff"),
          channelEmail: t("channels.email"),
          channelWhatsapp: t("channels.whatsapp"),
          channelViber: t("channels.viber"),
          channelsOff: t("channelsOff"),
          type: (type: ReminderType) => t(`types.${type}`),
          urgency: (u: ReminderUrgency) => t(`urgency.${u}`),
          trigger: (mode: string) => t(`triggers.${mode}`),
        }}
      />
    </section>
  );
}
