"use client";

import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  askWorkshopAiAction,
  type WorkshopAiActionState,
} from "./actions";

const initial: WorkshopAiActionState = { ok: false };

type Props = {
  workshopId: string;
  locale: string;
  vehicles: { id: string; label: string }[];
  quotaLabel: string;
};

export function WorkshopAiChat({
  workshopId,
  locale,
  vehicles,
  quotaLabel,
}: Props) {
  const t = useTranslations("workshop.ai");
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id || "");
  const [state, formAction, pending] = useActionState(
    askWorkshopAiAction,
    initial,
  );
  const [answer, setAnswer] = useState<string | null>(null);

  useEffect(() => {
    if (state && "ok" in state && state.ok && "answer" in state) {
      setAnswer(state.answer);
    }
  }, [state]);

  if (vehicles.length === 0) {
    return <p className="text-sm text-muted">{t("noVehicles")}</p>;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{quotaLabel}</p>
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="workshopId" value={workshopId} />
        <input type="hidden" name="locale" value={locale} />
        <label className="block text-sm">
          <span className="text-muted">{t("vehicle")}</span>
          <select
            name="vehicleId"
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-foreground"
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("question")}</span>
          <textarea
            name="question"
            required
            rows={3}
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-foreground"
            placeholder={t("placeholder")}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {pending ? t("asking") : t("ask")}
        </button>
      </form>
      {state && "ok" in state && !state.ok && state.error ? (
        <p className="text-sm text-red-600" role="alert">
          {t(`errors.${state.error}` as "errors.server")}
        </p>
      ) : null}
      {answer ? (
        <div className="rounded border border-border bg-surface p-4 text-sm whitespace-pre-wrap text-foreground">
          {answer}
        </div>
      ) : null}
    </div>
  );
}
