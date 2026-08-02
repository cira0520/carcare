"use client";

import { useTranslations } from "next-intl";
import { setDevPlanAction } from "@/features/billing/dev-actions";

type DevPlanFormProps = {
  locale: string;
  currentPlan: string;
};

export function DevPlanForm({ locale, currentPlan }: DevPlanFormProps) {
  const t = useTranslations("billing");

  return (
    <form
      action={setDevPlanAction}
      className="rounded-xl border border-dashed border-border p-4"
    >
      <input type="hidden" name="locale" value={locale} />
      <p className="text-sm font-medium text-foreground">{t("devPlanTitle")}</p>
      <p className="mt-1 text-xs text-muted">{t("devPlanHint")}</p>
      <select
        name="plan"
        defaultValue={currentPlan}
        className="mt-3 w-full rounded border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
      >
        <option value="free">{t("plans.free.name")}</option>
        <option value="premium">{t("plans.premium.name")}</option>
        <option value="pro">{t("plans.pro.name")}</option>
      </select>
      <button
        type="submit"
        className="mt-3 rounded bg-steel px-3 py-2 text-sm font-semibold text-hero-ink hover:brightness-125"
      >
        {t("devPlanSave")}
      </button>
    </form>
  );
}
