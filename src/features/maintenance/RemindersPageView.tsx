import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ReminderWithVehicle } from "./service";
import type { ReminderType } from "@/lib/db/schema/maintenance-reminders";
import type { ReminderUrgency } from "./status";
import { ReminderList } from "./ReminderList";
import { RunReminderEmailsButton } from "./RunReminderEmailsButton";

type RemindersPageViewProps = {
  locale: string;
  reminders: ReminderWithVehicle[];
  selectedVehicleId?: string;
  vehicles: { id: string; make: string; model: string }[];
};

export async function RemindersPageView({
  locale,
  reminders,
  selectedVehicleId,
  vehicles,
}: RemindersPageViewProps) {
  const t = await getTranslations("reminders");

  const active = reminders.filter((r) => r.status === "active");
  const overdue = active.filter((r) => r.urgency === "overdue").length;
  const dueSoon = active.filter((r) => r.urgency === "due_soon").length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
            {t("title")}
          </h1>
          <p className="mt-2 max-w-xl text-muted">{t("subtitle")}</p>
        </div>
        <Link
          href={
            selectedVehicleId
              ? `/app/vehicles/${selectedVehicleId}/reminders/new`
              : "/app/reminders/new"
          }
          className="rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          {t("add")}
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/app/reminders"
            className={`rounded px-3 py-1.5 text-sm ${
              !selectedVehicleId
                ? "bg-steel text-hero-ink"
                : "border border-border text-muted hover:text-foreground"
            }`}
          >
            {t("allVehicles")}
          </Link>
          {vehicles.map((v) => (
            <Link
              key={v.id}
              href={`/app/reminders?vehicle=${v.id}`}
              className={`rounded px-3 py-1.5 text-sm ${
                selectedVehicleId === v.id
                  ? "bg-steel text-hero-ink"
                  : "border border-border text-muted hover:text-foreground"
              }`}
            >
              {v.make} {v.model}
            </Link>
          ))}
        </div>
        <div className="ml-auto">
          <RunReminderEmailsButton />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: t("metrics.active"), value: String(active.length) },
          { label: t("metrics.dueSoon"), value: String(dueSoon) },
          { label: t("metrics.overdue"), value: String(overdue) },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-border bg-surface px-4 py-5"
          >
            <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
              {metric.label}
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums text-foreground">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
          {t("listTitle")}
        </h2>
        <ReminderList
          reminders={reminders}
          locale={locale}
          showVehicle={!selectedVehicleId}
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
    </div>
  );
}
