"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import {
  createDealerAction,
  type MarketplaceActionState,
} from "@/features/marketplace/actions";

const initial: MarketplaceActionState = { ok: false };

export function DealerForm({ locale }: { locale: string }) {
  const t = useTranslations("marketplace");
  const [state, action, pending] = useActionState(createDealerAction, initial);

  return (
    <form action={action} className="max-w-lg space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <label className="block text-sm">
        <span className="text-muted">{t("dealer.company")}</span>
        <input
          name="companyName"
          required
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-muted">{t("dealer.city")}</span>
          <input
            name="city"
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("dealer.country")}</span>
          <input
            name="country"
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
          />
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-muted">{t("dealer.phone")}</span>
        <input
          name="phone"
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
        />
      </label>
      {state.error ? (
        <p className="text-sm text-rose-600">{t(`errors.${state.error}`)}</p>
      ) : null}
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? t("form.saving") : t("dealer.submit")}
      </button>
    </form>
  );
}
