"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  createFaultAction,
  deleteFaultAction,
  resolveFaultAction,
  type FaultActionState,
} from "@/features/faults/actions";
import type { VehicleFault } from "@/lib/db/schema/vehicle-faults";

type FaultsPanelProps = {
  vehicleId: string;
  locale: string;
  faults: VehicleFault[];
};

const initial: FaultActionState = { ok: false };

export function FaultsPanel({ vehicleId, locale, faults }: FaultsPanelProps) {
  const t = useTranslations("faults");
  const router = useRouter();
  const [state, action, pending] = useActionState(createFaultAction, initial);

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state.ok, router]);

  const active = faults.filter((f) => f.status === "active");

  return (
    <section className="rounded-xl border border-border bg-surface">
      <div className="border-b border-border px-4 py-3">
        <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
          {t("title")}
        </h3>
        <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      </div>

      <ul className="divide-y divide-border">
        {active.length === 0 ? (
          <li className="px-4 py-3 text-sm text-muted">{t("empty")}</li>
        ) : (
          active.map((f) => (
            <li
              key={f.id}
              className="flex flex-wrap items-start justify-between gap-2 px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-foreground">
                  {f.kind === "dtc" && f.code ? (
                    <span className="mr-2 font-mono text-accent">{f.code}</span>
                  ) : null}
                  {f.title}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {t(`kind.${f.kind}`)}
                  {f.severity ? ` · ${t(`severity.${f.severity}`)}` : ""}
                  {f.detectedAt ? ` · ${f.detectedAt}` : ""}
                </p>
                {f.description ? (
                  <p className="mt-1 text-sm text-muted">{f.description}</p>
                ) : null}
              </div>
              <div className="flex gap-2">
                <form action={resolveFaultAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="vehicleId" value={vehicleId} />
                  <input type="hidden" name="faultId" value={f.id} />
                  <button
                    type="submit"
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    {t("resolve")}
                  </button>
                </form>
                <form action={deleteFaultAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="vehicleId" value={vehicleId} />
                  <input type="hidden" name="faultId" value={f.id} />
                  <button
                    type="submit"
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    {t("delete")}
                  </button>
                </form>
              </div>
            </li>
          ))
        )}
      </ul>

      <form action={action} className="border-t border-border px-4 py-4">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="vehicleId" value={vehicleId} />
        <p className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">
          {t("add")}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <select
            name="kind"
            defaultValue="dtc"
            className="rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          >
            <option value="dtc">{t("kind.dtc")}</option>
            <option value="fault">{t("kind.fault")}</option>
          </select>
          <input
            name="code"
            placeholder={t("fields.code")}
            className="rounded border border-border bg-background px-3 py-2 text-sm uppercase outline-none focus:border-accent"
            maxLength={32}
          />
          <input
            name="title"
            required
            placeholder={t("fields.title")}
            className="rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent sm:col-span-2"
            maxLength={160}
          />
          <textarea
            name="description"
            rows={2}
            placeholder={t("fields.description")}
            className="rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent sm:col-span-2"
            maxLength={4000}
          />
          <select
            name="severity"
            defaultValue=""
            className="rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          >
            <option value="">{t("fields.severityOptional")}</option>
            <option value="low">{t("severity.low")}</option>
            <option value="medium">{t("severity.medium")}</option>
            <option value="high">{t("severity.high")}</option>
          </select>
          <input
            type="date"
            name="detectedAt"
            className="rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        {state.error ? (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {t(`errors.${state.error}`)}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="mt-3 rounded bg-steel px-3 py-2 text-sm font-semibold text-hero-ink hover:brightness-125 disabled:opacity-60"
        >
          {pending ? t("saving") : t("save")}
        </button>
      </form>
    </section>
  );
}
