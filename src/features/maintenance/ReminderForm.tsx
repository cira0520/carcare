"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  REMINDER_TRIGGERS,
  REMINDER_TYPES,
  type ReminderTrigger,
} from "@/lib/db/constants/reminders";
import type { MaintenanceReminder } from "@/lib/db/schema/maintenance-reminders";
import {
  createReminderAction,
  updateReminderAction,
  type ReminderActionState,
} from "./actions";

const initialState: ReminderActionState = { ok: false };

type VehicleOption = {
  id: string;
  make: string;
  model: string;
};

export type ReminderChannelDefaults = {
  notifyEmail: boolean;
  notifyWhatsapp: boolean;
  notifyViber: boolean;
};

type ReminderFormProps = {
  mode: "create" | "edit";
  vehicles: VehicleOption[];
  defaultVehicleId?: string;
  reminder?: MaintenanceReminder;
  channelDefaults?: ReminderChannelDefaults;
  returnTo?: "reminders" | "vehicle";
};

export function ReminderForm({
  mode,
  vehicles,
  defaultVehicleId,
  reminder,
  channelDefaults,
  returnTo = "reminders",
}: ReminderFormProps) {
  const t = useTranslations("reminders");
  const locale = useLocale();
  const action = mode === "create" ? createReminderAction : updateReminderAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const [triggerMode, setTriggerMode] = useState<ReminderTrigger>(
    (reminder?.triggerMode as ReminderTrigger) ?? "date",
  );

  const vehicleId =
    reminder?.vehicleId ?? defaultVehicleId ?? vehicles[0]?.id ?? "";

  const showDate = triggerMode === "date" || triggerMode === "both";
  const showKm = triggerMode === "mileage" || triggerMode === "both";

  const emailDefault =
    reminder?.notifyEmail ??
    reminder?.emailEnabled ??
    channelDefaults?.notifyEmail ??
    true;
  const whatsappDefault =
    reminder?.notifyWhatsapp ?? channelDefaults?.notifyWhatsapp ?? false;
  const viberDefault =
    reminder?.notifyViber ?? channelDefaults?.notifyViber ?? false;

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="returnTo" value={returnTo} />
      {reminder ? (
        <input type="hidden" name="reminderId" value={reminder.id} />
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="vehicleId" className="text-sm font-medium text-foreground">
          {t("fields.vehicle")}
        </label>
        <select
          id="vehicleId"
          name="vehicleId"
          required
          defaultValue={vehicleId}
          disabled={vehicles.length === 1}
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent disabled:opacity-70"
        >
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.make} {v.model}
            </option>
          ))}
        </select>
        {vehicles.length === 1 ? (
          <input type="hidden" name="vehicleId" value={vehicleId} />
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="type" className="text-sm font-medium text-foreground">
            {t("fields.type")}
          </label>
          <select
            id="type"
            name="type"
            defaultValue={reminder?.type ?? "oil_change"}
            className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
          >
            {REMINDER_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`types.${type}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="triggerMode"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.trigger")}
          </label>
          <select
            id="triggerMode"
            name="triggerMode"
            value={triggerMode}
            onChange={(e) => setTriggerMode(e.target.value as ReminderTrigger)}
            className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
          >
            {REMINDER_TRIGGERS.map((mode) => (
              <option key={mode} value={mode}>
                {t(`triggers.${mode}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium text-foreground">
          {t("fields.title")}
        </label>
        <input
          id="title"
          name="title"
          type="text"
          defaultValue={reminder?.title ?? ""}
          placeholder={t("titlePlaceholder")}
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {showDate ? (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="dueDate"
              className="text-sm font-medium text-foreground"
            >
              {t("fields.dueDate")}
            </label>
            <input
              id="dueDate"
              name="dueDate"
              type="date"
              required={showDate}
              defaultValue={reminder?.dueDate ?? ""}
              className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
        ) : (
          <input type="hidden" name="dueDate" value="" />
        )}

        {showKm ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="dueKm" className="text-sm font-medium text-foreground">
              {t("fields.dueKm")}
            </label>
            <input
              id="dueKm"
              name="dueKm"
              type="number"
              min={0}
              required={showKm}
              defaultValue={reminder?.dueKm ?? ""}
              className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
        ) : (
          <input type="hidden" name="dueKm" value="" />
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {showDate ? (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="notifyDaysBefore"
              className="text-sm font-medium text-foreground"
            >
              {t("fields.notifyDaysBefore")}
            </label>
            <input
              id="notifyDaysBefore"
              name="notifyDaysBefore"
              type="number"
              min={0}
              defaultValue={reminder?.notifyDaysBefore ?? 14}
              className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
        ) : (
          <input type="hidden" name="notifyDaysBefore" value="14" />
        )}

        {showKm ? (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="notifyKmBefore"
              className="text-sm font-medium text-foreground"
            >
              {t("fields.notifyKmBefore")}
            </label>
            <input
              id="notifyKmBefore"
              name="notifyKmBefore"
              type="number"
              min={0}
              defaultValue={reminder?.notifyKmBefore ?? 500}
              className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
        ) : (
          <input type="hidden" name="notifyKmBefore" value="500" />
        )}
      </div>

      <fieldset className="rounded-lg border border-border bg-surface px-3 py-3">
        <legend className="px-1 text-sm font-medium text-foreground">
          {t("fields.channels")}
        </legend>
        <p className="mb-3 text-xs text-muted">{t("channelsHint")}</p>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              name="notifyEmail"
              value="true"
              defaultChecked={emailDefault}
              className="size-4 rounded border-border"
            />
            {t("channels.email")}
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              name="notifyWhatsapp"
              value="true"
              defaultChecked={whatsappDefault}
              className="size-4 rounded border-border"
            />
            {t("channels.whatsapp")}
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              name="notifyViber"
              value="true"
              defaultChecked={viberDefault}
              className="size-4 rounded border-border"
            />
            {t("channels.viber")}
          </label>
        </div>
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-medium text-foreground">
          {t("fields.note")}
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          defaultValue={reminder?.note ?? ""}
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
        />
      </div>

      {state.error ? (
        <p
          className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          role="alert"
        >
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending || vehicles.length === 0}
        className="w-fit rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
      >
        {pending
          ? t("saving")
          : mode === "create"
            ? t("createSubmit")
            : t("editSubmit")}
      </button>
    </form>
  );
}
