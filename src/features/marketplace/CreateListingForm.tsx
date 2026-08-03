"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import {
  createListingAction,
  type MarketplaceActionState,
} from "@/features/marketplace/actions";

type VehicleOption = {
  id: string;
  label: string;
};

const initial: MarketplaceActionState = { ok: false };

export function CreateListingForm({
  locale,
  vehicles,
  dealerId,
}: {
  locale: string;
  vehicles: VehicleOption[];
  dealerId?: string | null;
}) {
  const t = useTranslations("marketplace");
  const [state, action, pending] = useActionState(createListingAction, initial);

  return (
    <form action={action} className="mx-auto max-w-xl space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {dealerId ? <input type="hidden" name="dealerId" value={dealerId} /> : null}

      <label className="block text-sm">
        <span className="text-muted">{t("form.vehicle")}</span>
        <select
          name="vehicleId"
          required
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
        >
          <option value="">{t("form.pickVehicle")}</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-muted">{t("form.price")}</span>
          <input
            name="priceAmount"
            required
            type="number"
            min="0"
            step="1"
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("form.currency")}</span>
          <input
            name="currency"
            defaultValue="EUR"
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-muted">{t("form.city")}</span>
          <input
            name="locationCity"
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("form.country")}</span>
          <input
            name="locationCountry"
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="text-muted">{t("form.owners")}</span>
        <input
          name="ownersCount"
          type="number"
          min="1"
          defaultValue={1}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
        />
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="accidentReported" />
        {t("form.accident")}
      </label>

      <label className="block text-sm">
        <span className="text-muted">{t("form.description")}</span>
        <textarea
          name="description"
          rows={4}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
          placeholder={t("form.descriptionHint")}
        />
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="publish" defaultChecked />
        {t("form.publish")}
      </label>

      {state.error ? (
        <p className="text-sm text-rose-600">{t(`errors.${state.error}`)}</p>
      ) : null}
      {state.ok && state.slug ? (
        <p className="text-sm text-emerald-600">{t("form.saved")}</p>
      ) : null}

      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? t("form.saving") : t("form.submit")}
      </button>
    </form>
  );
}
