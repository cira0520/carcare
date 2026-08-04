"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { BadgeCheck, Clock, Link2 } from "lucide-react";
import {
  requestVehicleLinkAction,
  type WorkshopActionState,
} from "./actions";
import type { WorkshopLinkState } from "./service/vehicle-links";

const initialState: WorkshopActionState = { ok: false };

type VehicleLinkRequestPanelProps = {
  workshopId: string;
  vehicleId: string;
  hasVin: boolean;
  linkState: WorkshopLinkState;
  canWrite: boolean;
};

export function VehicleLinkRequestPanel({
  workshopId,
  vehicleId,
  hasVin,
  linkState,
  canWrite,
}: VehicleLinkRequestPanelProps) {
  const t = useTranslations("workshop.vehicles.link");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(
    requestVehicleLinkAction,
    initialState,
  );

  const linked = linkState.status === "approved" && linkState.linkedVehicleId;
  const awaiting = linkState.status === "pending" || (state.ok && !linked);

  return (
    <section className="mt-8 rounded-xl border border-border bg-surface p-5">
      <div className="flex items-start gap-3">
        {linked ? (
          <BadgeCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500"
            strokeWidth={1.75}
            aria-hidden
          />
        ) : awaiting ? (
          <Clock
            className="mt-0.5 h-5 w-5 shrink-0 text-accent"
            strokeWidth={1.75}
            aria-hidden
          />
        ) : (
          <Link2
            className="mt-0.5 h-5 w-5 shrink-0 text-muted"
            strokeWidth={1.75}
            aria-hidden
          />
        )}
        <div className="min-w-0">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-foreground">
            {t("title")}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {linked
              ? t("linked")
              : awaiting
                ? t("awaiting")
                : hasVin
                  ? t("body")
                  : t("vinRequired")}
          </p>
        </div>
      </div>

      {!linked && !awaiting && canWrite && hasVin ? (
        <form action={formAction} className="mt-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={workshopId} />
          <input type="hidden" name="vehicleId" value={vehicleId} />
          <button
            type="submit"
            disabled={pending}
            className="btn-primary px-4 py-2.5 text-sm"
          >
            {pending ? t("requesting") : t("request")}
          </button>
        </form>
      ) : null}

      {state.error ? (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
          {t(`errors.${state.error}`)}
        </p>
      ) : null}
    </section>
  );
}
