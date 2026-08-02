"use client";

import { useActionState, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  createVehicleAction,
  updateVehicleAction,
  type VehicleActionState,
} from "@/features/vehicles/actions";
import {
  FUEL_TYPES,
  TRANSMISSION_TYPES,
} from "@/features/vehicles/validators";
import {
  BODY_TYPES,
  VEHICLE_CATALOG,
  ensureCatalogOption,
  getEnginesForModel,
  getModelsForMake,
} from "@/features/vehicles/catalog";
import type { Vehicle } from "@/lib/db/schema";

const initialState: VehicleActionState = { ok: false };
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1989 }, (_, i) => currentYear - i);

const selectClass =
  "rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent disabled:cursor-not-allowed disabled:opacity-60";

type VehicleFormProps = {
  mode: "create" | "edit";
  vehicle?: Vehicle;
};

export function VehicleForm({ mode, vehicle }: VehicleFormProps) {
  const t = useTranslations("vehicles");
  const locale = useLocale();
  const action = mode === "create" ? createVehicleAction : updateVehicleAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const [make, setMake] = useState(vehicle?.make ?? "");
  const [model, setModel] = useState(vehicle?.model ?? "");
  const [engine, setEngine] = useState(vehicle?.engine ?? "");

  const makeOptions = useMemo(
    () => ensureCatalogOption(
      VEHICLE_CATALOG.map((item) => item.name),
      vehicle?.make,
    ),
    [vehicle?.make],
  );

  const modelOptions = useMemo(() => {
    const fromCatalog = getModelsForMake(make).map((item) => item.name);
    return ensureCatalogOption(fromCatalog, make === vehicle?.make ? vehicle?.model : null);
  }, [make, vehicle?.make, vehicle?.model]);

  const engineOptions = useMemo(() => {
    const fromCatalog = getEnginesForModel(make, model);
    return ensureCatalogOption(
      fromCatalog,
      make === vehicle?.make && model === vehicle?.model ? vehicle?.engine : null,
    );
  }, [make, model, vehicle?.make, vehicle?.model, vehicle?.engine]);

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      {vehicle ? <input type="hidden" name="vehicleId" value={vehicle.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="make" className="text-sm font-medium text-foreground">
            {t("fields.make")}
          </label>
          <select
            id="make"
            name="make"
            required
            value={make}
            onChange={(e) => {
              setMake(e.target.value);
              setModel("");
              setEngine("");
            }}
            className={selectClass}
          >
            <option value="">{t("selectMake")}</option>
            {makeOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="model" className="text-sm font-medium text-foreground">
            {t("fields.model")}
          </label>
          <select
            id="model"
            name="model"
            required
            value={model}
            disabled={!make}
            onChange={(e) => {
              setModel(e.target.value);
              setEngine("");
            }}
            className={selectClass}
          >
            <option value="">{t("selectModel")}</option>
            {modelOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="engine" className="text-sm font-medium text-foreground">
            {t("fields.engine")}
          </label>
          <input
            id="engine"
            name="engine"
            list="engine-options"
            required
            value={engine}
            disabled={!model}
            onChange={(e) => setEngine(e.target.value)}
            placeholder={t("selectEngine")}
            className={selectClass}
            autoComplete="off"
          />
          <datalist id="engine-options">
            {engineOptions.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="bodyType"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.bodyType")}
          </label>
          <select
            id="bodyType"
            name="bodyType"
            defaultValue={vehicle?.bodyType ?? ""}
            className={selectClass}
          >
            <option value="">{t("selectBodyType")}</option>
            {BODY_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`bodyType.${type}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="year" className="text-sm font-medium text-foreground">
            {t("fields.year")}
          </label>
          <select
            id="year"
            name="year"
            required
            defaultValue={vehicle?.year?.toString() ?? ""}
            className={selectClass}
          >
            <option value="">{t("selectYear")}</option>
            {YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <Field
          label={t("fields.currentKm")}
          name="currentKm"
          type="number"
          required
          defaultValue={vehicle?.currentKm?.toString() ?? "0"}
        />
        <Field
          label={t("fields.powerHp")}
          name="powerHp"
          type="number"
          defaultValue={vehicle?.powerHp?.toString() ?? ""}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fuel" className="text-sm font-medium text-foreground">
            {t("fields.fuel")}
          </label>
          <select
            id="fuel"
            name="fuel"
            defaultValue={vehicle?.fuel ?? "petrol"}
            className={selectClass}
          >
            {FUEL_TYPES.map((fuel) => (
              <option key={fuel} value={fuel}>
                {t(`fuel.${fuel}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="transmission"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.transmission")}
          </label>
          <select
            id="transmission"
            name="transmission"
            defaultValue={vehicle?.transmission ?? "manual"}
            className={selectClass}
          >
            {TRANSMISSION_TYPES.map((item) => (
              <option key={item} value={item}>
                {t(`transmission.${item}`)}
              </option>
            ))}
          </select>
        </div>

        <Field
          label={t("fields.vin")}
          name="vin"
          defaultValue={vehicle?.vin ?? ""}
          className="sm:col-span-2"
        />

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="photo" className="text-sm font-medium text-foreground">
            {t("fields.photo")}
          </label>
          <input
            id="photo"
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="rounded border border-border bg-surface px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-steel file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-hero-ink"
          />
          <p className="text-xs text-muted">{t("photoHint")}</p>
          {vehicle?.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={vehicle.photoUrl}
              alt=""
              className="mt-2 h-32 w-auto rounded border border-border object-cover"
            />
          ) : null}
        </div>
      </div>

      {state.error ? (
        <p
          className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending || !make || !model || !engine}
        className="mt-2 w-fit rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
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

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
  className = "",
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={name} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
      />
    </div>
  );
}
