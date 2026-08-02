"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  createServiceAction,
  updateServiceAction,
  type ServiceActionState,
} from "./actions";
import {
  SERVICE_TYPES,
  VERIFICATION_STATUSES,
} from "@/lib/db/constants/service-records";
import type { ServiceWithDetails } from "./service";
import { isVerificationStatus } from "./verification";

const initialState: ServiceActionState = { ok: false };

type PartRow = {
  key: string;
  name: string;
  partNumber: string;
  quantity: string;
  unitCost: string;
};

type ServiceFormProps = {
  mode: "create" | "edit";
  vehicleId: string;
  defaultKm?: number;
  service?: ServiceWithDetails;
};

export function ServiceForm({
  mode,
  vehicleId,
  defaultKm = 0,
  service,
}: ServiceFormProps) {
  const t = useTranslations("services");
  const locale = useLocale();
  const action = mode === "create" ? createServiceAction : updateServiceAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const [parts, setParts] = useState<PartRow[]>(() => {
    if (service?.parts.length) {
      return service.parts.map((part) => ({
        key: part.id,
        name: part.name,
        partNumber: part.partNumber ?? "",
        quantity: part.quantity ?? "1",
        unitCost: part.unitCost ?? "",
      }));
    }
    return [
      { key: "1", name: "", partNumber: "", quantity: "1", unitCost: "" },
    ];
  });

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="vehicleId" value={vehicleId} />
      {service ? <input type="hidden" name="serviceId" value={service.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="type" className="text-sm font-medium text-foreground">
            {t("fields.type")}
          </label>
          <select
            id="type"
            name="type"
            defaultValue={service?.type ?? "small_service"}
            className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
          >
            {SERVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`types.${type}`)}
              </option>
            ))}
          </select>
        </div>

        <Field
          label={t("fields.date")}
          name="servedAt"
          type="date"
          required
          defaultValue={service?.servedAt ?? new Date().toISOString().slice(0, 10)}
        />
        <Field
          label={t("fields.odometer")}
          name="odometerKm"
          type="number"
          required
          defaultValue={String(service?.odometerKm ?? defaultKm)}
        />
        <Field
          label={t("fields.workshop")}
          name="workshop"
          defaultValue={service?.workshop ?? ""}
        />
        <Field
          label={t("fields.cost")}
          name="costTotal"
          type="number"
          step="0.01"
          defaultValue={service?.costTotal ?? ""}
        />

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="verificationStatus"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.verification")}
          </label>
          <select
            id="verificationStatus"
            name="verificationStatus"
            defaultValue={
              isVerificationStatus(service?.verificationStatus)
                ? service.verificationStatus
                : "owner"
            }
            className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
          >
            {VERIFICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`verification.${status}`)}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted">{t("verificationHint")}</p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="notes" className="text-sm font-medium text-foreground">
          {t("fields.description")}
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={4}
          defaultValue={service?.notes ?? ""}
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
        />
      </div>

      <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-foreground">{t("partsTitle")}</p>
          <button
            type="button"
            onClick={() =>
              setParts((prev) => [
                ...prev,
                {
                  key: crypto.randomUUID(),
                  name: "",
                  partNumber: "",
                  quantity: "1",
                  unitCost: "",
                },
              ])
            }
            className="text-sm font-medium text-accent hover:text-accent-strong"
          >
            {t("addPart")}
          </button>
        </div>
        {parts.map((part, index) => (
          <div
            key={part.key}
            className="grid gap-2 border-t border-border/70 pt-3 sm:grid-cols-[1.4fr_1fr_0.6fr_0.8fr_auto]"
          >
            <input
              name="partName"
              placeholder={t("fields.partName")}
              defaultValue={part.name}
              className="rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <input
              name="partNumber"
              placeholder={t("fields.partNumber")}
              defaultValue={part.partNumber}
              className="rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <input
              name="partQty"
              type="number"
              step="0.01"
              placeholder={t("fields.qty")}
              defaultValue={part.quantity}
              className="rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <input
              name="partUnitCost"
              type="number"
              step="0.01"
              placeholder={t("fields.unitCost")}
              defaultValue={part.unitCost}
              className="rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <button
              type="button"
              onClick={() =>
                setParts((prev) =>
                  prev.length === 1
                    ? prev
                    : prev.filter((_, i) => i !== index),
                )
              }
              className="text-sm text-muted hover:text-foreground"
            >
              {t("removePart")}
            </button>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="images" className="text-sm font-medium text-foreground">
            {t("fields.images")}
          </label>
          <input
            id="images"
            name="images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="rounded border border-border bg-surface px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-steel file:px-3 file:py-1.5 file:text-sm file:text-hero-ink"
          />
          <p className="text-xs text-muted">{t("imagesHint")}</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="receiptPdf"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.pdf")}
          </label>
          <input
            id="receiptPdf"
            name="receiptPdf"
            type="file"
            accept="application/pdf"
            className="rounded border border-border bg-surface px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-steel file:px-3 file:py-1.5 file:text-sm file:text-hero-ink"
          />
          <p className="text-xs text-muted">{t("pdfHint")}</p>
        </div>
      </div>

      {service?.attachments && service.attachments.length > 0 ? (
        <div className="text-sm text-muted">
          {t("existingAttachments", { count: service.attachments.length })}
        </div>
      ) : null}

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
        disabled={pending}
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

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
  step,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  step?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        step={step}
        required={required}
        defaultValue={defaultValue}
        className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
      />
    </div>
  );
}
