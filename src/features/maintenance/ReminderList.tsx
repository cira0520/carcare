import { Link } from "@/i18n/navigation";
import type { ReminderWithVehicle } from "./service";
import type { ReminderType } from "@/lib/db/schema/maintenance-reminders";
import type { ReminderUrgency } from "./status";
import {
  completeReminderAction,
  deleteReminderAction,
  reopenReminderAction,
} from "./actions";

type ReminderListProps = {
  reminders: ReminderWithVehicle[];
  locale: string;
  showVehicle?: boolean;
  returnTo?: "reminders" | "vehicle";
  labels: {
    emptyTitle: string;
    emptyHint: string;
    edit: string;
    delete: string;
    complete: string;
    reopen: string;
    emailOn: string;
    emailOff: string;
    channelEmail: string;
    channelWhatsapp: string;
    channelViber: string;
    channelsOff: string;
    type: (t: ReminderType) => string;
    urgency: (u: ReminderUrgency) => string;
    trigger: (mode: string) => string;
  };
};

function urgencyClass(urgency: ReminderUrgency) {
  if (urgency === "overdue") {
    return "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300";
  }
  if (urgency === "due_soon") {
    return "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200";
  }
  if (urgency === "completed") {
    return "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300";
  }
  return "bg-background text-muted";
}

export function ReminderList({
  reminders,
  locale,
  showVehicle = true,
  returnTo = "reminders",
  labels,
}: ReminderListProps) {
  if (reminders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
        <p className="font-medium text-foreground">{labels.emptyTitle}</p>
        <p className="mt-2 text-sm text-muted">{labels.emptyHint}</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
      {reminders.map((item) => {
        const title =
          item.title?.trim() || labels.type(item.type as ReminderType);
        const meta: string[] = [labels.trigger(item.triggerMode)];
        if (item.dueDate) meta.push(item.dueDate);
        if (item.dueKm != null) {
          meta.push(`${item.dueKm.toLocaleString(locale)} km`);
        }
        meta.push(
          item.notifyEmail || item.emailEnabled || item.notifyWhatsapp || item.notifyViber
            ? [
                item.notifyEmail || item.emailEnabled ? labels.channelEmail : null,
                item.notifyWhatsapp ? labels.channelWhatsapp : null,
                item.notifyViber ? labels.channelViber : null,
              ]
                .filter(Boolean)
                .join(", ") || labels.channelsOff
            : labels.channelsOff,
        );

        return (
          <li
            key={item.id}
            className="flex flex-wrap items-center gap-3 px-4 py-3 md:px-5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-foreground">
                  {title}
                  {showVehicle ? (
                    <span className="font-normal text-muted">
                      {" "}
                      · {item.vehicleMake} {item.vehicleModel}
                    </span>
                  ) : null}
                </p>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-medium ${urgencyClass(item.urgency)}`}
                >
                  {labels.urgency(item.urgency)}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted">
                {meta.join(" · ")}
                {item.note ? ` · ${item.note}` : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {item.status === "active" ? (
                <form action={completeReminderAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="reminderId" value={item.id} />
                  <input type="hidden" name="vehicleId" value={item.vehicleId} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <button
                    type="submit"
                    className="rounded border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:border-steel/40"
                  >
                    {labels.complete}
                  </button>
                </form>
              ) : (
                <form action={reopenReminderAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="reminderId" value={item.id} />
                  <input type="hidden" name="vehicleId" value={item.vehicleId} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <button
                    type="submit"
                    className="rounded border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:border-steel/40"
                  >
                    {labels.reopen}
                  </button>
                </form>
              )}
              <Link
                href={`/app/reminders/${item.id}/edit`}
                className="rounded border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:border-steel/40"
              >
                {labels.edit}
              </Link>
              <form action={deleteReminderAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="reminderId" value={item.id} />
                <input type="hidden" name="vehicleId" value={item.vehicleId} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <button
                  type="submit"
                  className="rounded border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
                >
                  {labels.delete}
                </button>
              </form>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
