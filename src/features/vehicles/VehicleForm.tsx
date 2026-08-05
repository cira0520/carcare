"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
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
import type { DecodedVehicleData } from "@/features/vin/types";
import { sanitizeVin, validateVin } from "@/features/vin/validate";

const initialState: VehicleActionState = { ok: false };
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1989 }, (_, i) => currentYear - i);

const selectClass =
  "rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent disabled:cursor-not-allowed disabled:opacity-60";
const inputClass =
  "rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent";

type VehicleFormProps = {
  mode: "create" | "edit";
  vehicle?: Vehicle;
};

export function VehicleForm({ mode, vehicle }: VehicleFormProps) {
  const t = useTranslations("vehicles");
  const locale = useLocale();
  const action = mode === "create" ? createVehicleAction : updateVehicleAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const [vin, setVin] = useState(vehicle?.vin ?? "");
  const [vinError, setVinError] = useState<string | null>(null);
  const [decodeMessage, setDecodeMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [decoding, startDecode] = useTransition();

  const [make, setMake] = useState(vehicle?.make ?? "");
  const [model, setModel] = useState(vehicle?.model ?? "");
  const [engine, setEngine] = useState(vehicle?.engine ?? "");
  const [year, setYear] = useState(vehicle?.year?.toString() ?? "");
  const [bodyType, setBodyType] = useState(vehicle?.bodyType ?? "");
  const [fuel, setFuel] = useState(vehicle?.fuel ?? "petrol");
  const [transmission, setTransmission] = useState(
    vehicle?.transmission ?? "manual",
  );
  const [manufacturer, setManufacturer] = useState(
    vehicle?.manufacturer ?? "",
  );
  const [cylinders, setCylinders] = useState(
    vehicle?.cylinders?.toString() ?? "",
  );
  const [driveType, setDriveType] = useState(vehicle?.driveType ?? "");

  const makeOptions = useMemo(
    () =>
      ensureCatalogOption(
        VEHICLE_CATALOG.map((item) => item.name),
        make || vehicle?.make,
      ),
    [make, vehicle?.make],
  );

  const modelOptions = useMemo(() => {
    const fromCatalog = getModelsForMake(make).map((item) => item.name);
    return ensureCatalogOption(fromCatalog, model || null);
  }, [make, model]);

  const engineOptions = useMemo(() => {
    const fromCatalog = getEnginesForModel(make, model);
    return ensureCatalogOption(fromCatalog, engine || null);
  }, [make, model, engine]);

  function applyDecoded(data: DecodedVehicleData) {
    if (data.vin) setVin(data.vin);
    if (data.make) setMake(data.make);
    if (data.model) setModel(data.model);
    if (data.year) setYear(String(data.year));
    if (data.manufacturer) setManufacturer(data.manufacturer);
    if (data.engine) setEngine(data.engine);
    if (data.cylinders) setCylinders(String(data.cylinders));
    if (data.driveType) setDriveType(data.driveType);
    if (data.bodyType) setBodyType(data.bodyType);
    if (data.fuel) setFuel(data.fuel);
    if (data.transmission) setTransmission(data.transmission);
  }

  function onDecodeVin() {
    setDecodeMessage(null);
    const checked = validateVin(vin);
    if (!checked.ok) {
      setVinError(
        checked.error === "empty"
          ? t("vin.errors.empty")
          : checked.error === "length"
            ? t("vin.errors.length")
            : t("vin.errors.charset"),
      );
      return;
    }
    setVinError(null);
    setVin(checked.vin);

    startDecode(async () => {
      try {
        const res = await fetch("/api/v1/vehicles/vin/decode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vin: checked.vin }),
        });
        const json = (await res.json()) as {
          data?: { vehicle: DecodedVehicleData };
          error?: string;
          message?: string;
        };

        if (!res.ok || !json.data?.vehicle) {
          const code = json.error || "provider_error";
          const known = [
            "invalid_vin",
            "not_found",
            "provider_error",
            "timeout",
            "rate_limited",
          ] as const;
          const key = (known as readonly string[]).includes(code)
            ? (code as (typeof known)[number])
            : "provider_error";
          setDecodeMessage({
            type: "error",
            text: t(`vin.errors.${key}`),
          });
          return;
        }

        applyDecoded(json.data.vehicle);
        const v = json.data.vehicle;
        const partial = !v.model || !v.year;
        setDecodeMessage({
          type: "success",
          text: partial ? t("vin.successPartial") : t("vin.success"),
        });
      } catch {
        setDecodeMessage({ type: "error", text: t("vin.errors.provider_error") });
      }
    });
  }

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      {vehicle ? <input type="hidden" name="vehicleId" value={vehicle.id} /> : null}

      <section className="rounded-xl border border-border/70 bg-surface/50 p-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-semibold text-foreground">
            {t("vin.title")}
          </h2>
          <p className="text-xs text-muted">{t("vin.hint")}</p>
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <label htmlFor="vin" className="text-sm font-medium text-foreground">
              {t("fields.vin")}
            </label>
            <input
              id="vin"
              name="vin"
              value={vin}
              maxLength={17}
              autoComplete="off"
              spellCheck={false}
              placeholder={t("vin.placeholder")}
              onChange={(e) => {
                setVin(sanitizeVin(e.target.value).slice(0, 17));
                setVinError(null);
                setDecodeMessage(null);
              }}
              className={`${inputClass} font-mono tracking-wider uppercase`}
            />
          </div>
          <button
            type="button"
            onClick={onDecodeVin}
            disabled={decoding || pending}
            className="btn-primary inline-flex items-center justify-center gap-2 whitespace-nowrap sm:mb-0"
          >
            {decoding ? (
              <>
                <span className="btn-spinner" aria-hidden />
                {t("vin.decoding")}
              </>
            ) : (
              t("vin.decode")
            )}
          </button>
        </div>

        {vinError ? (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {vinError}
          </p>
        ) : null}
        {decodeMessage ? (
          <p
            className={`mt-2 text-sm ${
              decodeMessage.type === "success"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600"
            }`}
            role="status"
          >
            {decodeMessage.text}
          </p>
        ) : null}
      </section>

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

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="manufacturer"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.manufacturer")}
          </label>
          <input
            id="manufacturer"
            name="manufacturer"
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
            className={inputClass}
          />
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
            htmlFor="cylinders"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.cylinders")}
          </label>
          <input
            id="cylinders"
            name="cylinders"
            type="number"
            min={1}
            max={16}
            value={cylinders}
            onChange={(e) => setCylinders(e.target.value)}
            className={inputClass}
          />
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
            value={bodyType}
            onChange={(e) => setBodyType(e.target.value)}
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
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className={selectClass}
          >
            <option value="">{t("selectYear")}</option>
            {ensureCatalogOption(
              YEARS.map(String),
              year || null,
            ).map((y) => (
              <option key={y} value={y}>
                {y}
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
            value={fuel}
            onChange={(e) => setFuel(e.target.value)}
            className={selectClass}
          >
            {FUEL_TYPES.map((f) => (
              <option key={f} value={f}>
                {t(`fuel.${f}`)}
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
            value={transmission}
            onChange={(e) => setTransmission(e.target.value)}
            className={selectClass}
          >
            {TRANSMISSION_TYPES.map((item) => (
              <option key={item} value={item}>
                {t(`transmission.${item}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="driveType"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.driveType")}
          </label>
          <input
            id="driveType"
            name="driveType"
            value={driveType}
            onChange={(e) => setDriveType(e.target.value)}
            placeholder={t("driveTypePlaceholder")}
            className={inputClass}
          />
        </div>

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
        disabled={pending || decoding || !make || !model || !engine || !year}
        className="btn-primary mt-2 w-fit"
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
        className={inputClass}
      />
    </div>
  );
}
