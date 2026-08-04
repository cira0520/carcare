"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CURRENCIES } from "@/lib/db/constants/expenses";
import { FUEL_LOG_TYPES } from "@/lib/db/constants/fuel-logs";
import type { FuelLog } from "@/lib/db/schema/fuel-logs";
import {
  createFuelLogAction,
  updateFuelLogAction,
  type FuelActionState,
} from "./actions";

const initialState: FuelActionState = { ok: false };

type VehicleOption = {
  id: string;
  make: string;
  model: string;
  currentKm: number | null;
  fuel: string | null;
};

type FuelLogFormProps = {
  mode: "create" | "edit";
  vehicles: VehicleOption[];
  defaultVehicleId?: string;
  fuelLog?: FuelLog;
};

const inputClass =
  "rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent";

export function FuelLogForm({
  mode,
  vehicles,
  defaultVehicleId,
  fuelLog,
}: FuelLogFormProps) {
  const t = useTranslations("fuel");
  const locale = useLocale();
  const action = mode === "create" ? createFuelLogAction : updateFuelLogAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const selectedId =
    fuelLog?.vehicleId ?? defaultVehicleId ?? vehicles[0]?.id ?? "";
  const selected = vehicles.find((v) => v.id === selectedId);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      {fuelLog ? (
        <input type="hidden" name="fuelLogId" value={fuelLog.id} />
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="vehicleId"
          className="text-sm font-medium text-foreground"
        >
          {t("fields.vehicle")}
        </label>
        <select
          id="vehicleId"
          name="vehicleId"
          required
          defaultValue={selectedId}
          className={inputClass}
        >
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.make} {v.model}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="filledAt"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.filledAt")}
          </label>
          <input
            id="filledAt"
            name="filledAt"
            type="date"
            required
            max={today}
            defaultValue={fuelLog?.filledAt ?? today}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="odometerKm"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.odometerKm")}
          </label>
          <input
            id="odometerKm"
            name="odometerKm"
            type="number"
            min={0}
            step={1}
            required
            defaultValue={fuelLog?.odometerKm ?? selected?.currentKm ?? ""}
            className={inputClass}
          />
          <p className="text-xs text-muted">{t("fields.odometerHint")}</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="liters" className="text-sm font-medium text-foreground">
            {t("fields.liters")}
          </label>
          <input
            id="liters"
            name="liters"
            type="number"
            min="0.01"
            step="0.01"
            required
            defaultValue={fuelLog?.liters ?? ""}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="totalCost"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.totalCost")}
          </label>
          <input
            id="totalCost"
            name="totalCost"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={fuelLog?.totalCost ?? ""}
            className={inputClass}
          />
          <p className="text-xs text-muted">{t("fields.priceHint")}</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="fuelType"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.fuelType")}
          </label>
          <select
            id="fuelType"
            name="fuelType"
            defaultValue={fuelLog?.fuelType ?? "diesel"}
            className={inputClass}
          >
            {FUEL_LOG_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`types.${type}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="currency"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.currency")}
          </label>
          <select
            id="currency"
            name="currency"
            defaultValue={fuelLog?.currency ?? "EUR"}
            className={inputClass}
          >
            {CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="station" className="text-sm font-medium text-foreground">
          {t("fields.station")}
        </label>
        <input
          id="station"
          name="station"
          type="text"
          maxLength={120}
          defaultValue={fuelLog?.station ?? ""}
          className={inputClass}
        />
      </div>

      <fieldset className="rounded-lg border border-border bg-surface px-3 py-3">
        <legend className="px-1 text-sm font-medium text-foreground">
          {t("fields.tank")}
        </legend>
        <label className="mt-1 flex items-start gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="isFullTank"
            defaultChecked={fuelLog?.isFullTank ?? true}
            className="mt-0.5 size-4 rounded border-border"
          />
          <span>
            {t("fields.isFullTank")}
            <span className="mt-0.5 block text-xs text-muted">
              {t("fields.isFullTankHint")}
            </span>
          </span>
        </label>
        <label className="mt-3 flex items-start gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="missedFillUp"
            defaultChecked={fuelLog?.missedFillUp ?? false}
            className="mt-0.5 size-4 rounded border-border"
          />
          <span>
            {t("fields.missedFillUp")}
            <span className="mt-0.5 block text-xs text-muted">
              {t("fields.missedFillUpHint")}
            </span>
          </span>
        </label>
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-medium text-foreground">
          {t("fields.note")}
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          maxLength={2000}
          defaultValue={fuelLog?.note ?? ""}
          className={inputClass}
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

      <button type="submit" disabled={pending} className="btn-primary mt-2 w-fit">
        {pending ? t("saving") : mode === "create" ? t("create") : t("save")}
      </button>
    </form>
  );
}
