"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import {
  createListingAction,
  type MarketplaceActionState,
} from "@/features/marketplace/actions";
import type { ListingTrustTier } from "@/features/marketplace/tiers";
import { TIER_META } from "@/features/marketplace/tiers";
import { TierChecklist } from "@/features/marketplace/TierChecklist";

type VehicleOption = {
  id: string;
  label: string;
};

const initial: MarketplaceActionState = { ok: false };

export function CreateListingForm({
  locale,
  vehicles,
  dealerId,
  allowedTiers,
  defaultVehicleId,
}: {
  locale: string;
  vehicles: VehicleOption[];
  dealerId?: string | null;
  allowedTiers: ListingTrustTier[];
  defaultVehicleId?: string;
}) {
  const t = useTranslations("marketplace");
  const [state, action, pending] = useActionState(createListingAction, initial);
  const tiers =
    allowedTiers.length > 0 ? allowedTiers : (["basic"] as ListingTrustTier[]);
  const defaultTier = tiers.includes("verified")
    ? "verified"
    : tiers[tiers.length - 1]!;
  const initialVehicle =
    defaultVehicleId && vehicles.some((v) => v.id === defaultVehicleId)
      ? defaultVehicleId
      : "";
  const [vehicleId, setVehicleId] = useState(initialVehicle);
  const [trustTier, setTrustTier] = useState<ListingTrustTier>(defaultTier);
  const [diagnosticsCaptured, setDiagnosticsCaptured] = useState(false);

  return (
    <form action={action} className="mx-auto max-w-xl space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {dealerId ? <input type="hidden" name="dealerId" value={dealerId} /> : null}

      {vehicles.length > 0 ? (
        <div className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm leading-relaxed text-foreground/90">
          <p className="font-semibold">{t("form.fromGarageTitle")}</p>
          <p className="mt-1 text-muted">{t("form.fromGarageHint")}</p>
        </div>
      ) : null}

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-foreground">
          {t("form.trustTier")}
        </legend>
        <p className="text-sm text-muted">{t("form.trustTierHint")}</p>
        <div className="space-y-2">
          {(["basic", "verified", "certified"] as ListingTrustTier[]).map(
            (tier) => {
              const locked = !tiers.includes(tier);
              const meta = TIER_META[tier];
              return (
                <label
                  key={tier}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-3 text-sm ${
                    locked
                      ? "border-border/50 opacity-50"
                      : "border-border hover:border-accent/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="trustTier"
                    value={tier}
                    checked={trustTier === tier}
                    disabled={locked}
                    onChange={() => setTrustTier(tier)}
                    className="mt-1"
                  />
                  <span>
                    <span className={`font-medium ${meta.colorClass}`}>
                      {meta.emoji}{" "}
                      {locale === "sr" ? meta.labelSr : meta.labelEn}
                    </span>
                    <span className="mt-0.5 block text-muted">
                      {locale === "sr" ? meta.shortSr : meta.shortEn}
                      {locked ? ` — ${t("form.tierLocked")}` : ""}
                    </span>
                  </span>
                </label>
              );
            },
          )}
        </div>
      </fieldset>

      <label className="block text-sm">
        <span className="text-muted">{t("form.vehicle")}</span>
        <select
          name="vehicleId"
          required
          value={vehicleId}
          onChange={(e) => setVehicleId(e.target.value)}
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

      <TierChecklist
        locale={locale}
        vehicleId={vehicleId}
        trustTier={trustTier}
        diagnosticsCaptured={diagnosticsCaptured}
      />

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

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          name="diagnosticsCaptured"
          className="mt-1"
          checked={diagnosticsCaptured}
          onChange={(e) => setDiagnosticsCaptured(e.target.checked)}
        />
        <span>
          {t("form.diagnostics")}
          <span className="mt-0.5 block text-muted">
            {t("form.diagnosticsHint")}
          </span>
        </span>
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

      {state.error === "tier" && state.missing?.length ? (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-3 text-sm text-amber-200">
          <p className="font-medium">{t("errors.tier")}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {state.missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {state.error && state.error !== "tier" ? (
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
