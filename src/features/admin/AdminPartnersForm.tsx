"use client";

import {
  adminAddPartnerAction,
  adminDeletePartnerAction,
  adminUpdatePartnerAction,
} from "@/features/admin/actions";
import type { PartnerItem } from "@/features/landing/partners";

const fieldClass =
  "mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent";

type Labels = {
  addTitle: string;
  addHint: string;
  name: string;
  href: string;
  hrefHint: string;
  blurb: string;
  blurbHint: string;
  logo: string;
  logoHint: string;
  sortOrder: string;
  enabled: string;
  placementsTitle: string;
  placementStrip: string;
  placementDashboard: string;
  placementVin: string;
  placementFooter: string;
  add: string;
  listTitle: string;
  empty: string;
  save: string;
  delete: string;
  replaceLogo: string;
  saved: string;
  errorMissing: string;
  errorUpload: string;
};

type Props = {
  locale: string;
  canEdit: boolean;
  items: PartnerItem[];
  labels: Labels;
  saved?: boolean;
  error?: string | null;
};

function PlacementChecks({
  labels,
  canEdit,
  defaults,
}: {
  labels: Labels;
  canEdit: boolean;
  defaults?: PartnerItem["placements"];
}) {
  const strip = defaults?.strip ?? true;
  const dashboard = defaults?.dashboard ?? true;
  const vin = defaults?.vin ?? true;
  const footer = defaults?.footer ?? true;
  return (
    <fieldset className="sm:col-span-2">
      <legend className="text-sm text-muted">{labels.placementsTitle}</legend>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-foreground">
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            name="placement_strip"
            value="1"
            defaultChecked={strip}
            disabled={!canEdit}
            className="rounded border-border"
          />
          {labels.placementStrip}
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            name="placement_dashboard"
            value="1"
            defaultChecked={dashboard}
            disabled={!canEdit}
            className="rounded border-border"
          />
          {labels.placementDashboard}
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            name="placement_vin"
            value="1"
            defaultChecked={vin}
            disabled={!canEdit}
            className="rounded border-border"
          />
          {labels.placementVin}
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            name="placement_footer"
            value="1"
            defaultChecked={footer}
            disabled={!canEdit}
            className="rounded border-border"
          />
          {labels.placementFooter}
        </label>
      </div>
    </fieldset>
  );
}

export function AdminPartnersForm({
  locale,
  canEdit,
  items,
  labels,
  saved,
  error,
}: Props) {
  return (
    <div className="space-y-8">
      {saved ? (
        <p
          className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          role="status"
        >
          {labels.saved}
        </p>
      ) : null}
      {error === "missing" ? (
        <p
          className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
          role="alert"
        >
          {labels.errorMissing}
        </p>
      ) : null}
      {error === "upload" ? (
        <p
          className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
          role="alert"
        >
          {labels.errorUpload}
        </p>
      ) : null}

      <form
        action={adminAddPartnerAction}
        encType="multipart/form-data"
        className="rounded-lg border border-border bg-surface p-5"
      >
        <input type="hidden" name="locale" value={locale} />
        <h2 className="text-sm font-semibold text-foreground">
          {labels.addTitle}
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">{labels.addHint}</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-muted">{labels.name}</span>
            <input
              name="name"
              required
              disabled={!canEdit}
              className={fieldClass}
              maxLength={120}
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted">{labels.href}</span>
            <input
              name="href"
              type="url"
              placeholder="https://"
              disabled={!canEdit}
              className={fieldClass}
            />
            <span className="mt-1 block text-xs text-muted">
              {labels.hrefHint}
            </span>
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="text-muted">{labels.blurb}</span>
            <input
              name="blurb"
              disabled={!canEdit}
              className={fieldClass}
              maxLength={160}
              placeholder={labels.blurbHint}
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted">{labels.logo}</span>
            <input
              name="logo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              required
              disabled={!canEdit}
              className={fieldClass}
            />
            <span className="mt-1 block text-xs text-muted">
              {labels.logoHint}
            </span>
          </label>
          <label className="block text-sm">
            <span className="text-muted">{labels.sortOrder}</span>
            <input
              name="sortOrder"
              type="number"
              defaultValue={items.length}
              disabled={!canEdit}
              className={fieldClass}
            />
          </label>
          <PlacementChecks labels={labels} canEdit={canEdit} />
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="enabled"
            value="1"
            defaultChecked
            disabled={!canEdit}
            className="rounded border-border"
          />
          {labels.enabled}
        </label>

        <div className="mt-5">
          <button
            type="submit"
            disabled={!canEdit}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {labels.add}
          </button>
        </div>
      </form>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-foreground">
          {labels.listTitle}
        </h2>
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
            {labels.empty}
          </p>
        ) : (
          <ul className="space-y-4">
            {items.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <form
                  action={adminUpdatePartnerAction}
                  encType="multipart/form-data"
                  className="grid gap-4 lg:grid-cols-[120px_1fr]"
                >
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={item.id} />
                  <div className="flex items-center justify-center rounded-md border border-border bg-background p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.logoUrl}
                      alt={item.name}
                      className="max-h-14 max-w-full object-contain"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-sm">
                      <span className="text-muted">{labels.name}</span>
                      <input
                        name="name"
                        required
                        defaultValue={item.name}
                        disabled={!canEdit}
                        className={fieldClass}
                        maxLength={120}
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="text-muted">{labels.href}</span>
                      <input
                        name="href"
                        type="url"
                        defaultValue={item.href ?? ""}
                        disabled={!canEdit}
                        className={fieldClass}
                      />
                    </label>
                    <label className="block text-sm sm:col-span-2">
                      <span className="text-muted">{labels.blurb}</span>
                      <input
                        name="blurb"
                        defaultValue={item.blurb ?? ""}
                        disabled={!canEdit}
                        className={fieldClass}
                        maxLength={160}
                        placeholder={labels.blurbHint}
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="text-muted">{labels.replaceLogo}</span>
                      <input
                        name="logo"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        disabled={!canEdit}
                        className={fieldClass}
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="text-muted">{labels.sortOrder}</span>
                      <input
                        name="sortOrder"
                        type="number"
                        defaultValue={item.sortOrder}
                        disabled={!canEdit}
                        className={fieldClass}
                      />
                    </label>
                    <PlacementChecks
                      labels={labels}
                      canEdit={canEdit}
                      defaults={item.placements}
                    />
                    <label className="flex items-center gap-2 text-sm text-foreground sm:col-span-2">
                      <input
                        type="checkbox"
                        name="enabled"
                        value="1"
                        defaultChecked={item.enabled}
                        disabled={!canEdit}
                        className="rounded border-border"
                      />
                      {labels.enabled}
                    </label>
                    <div className="flex flex-wrap gap-2 sm:col-span-2">
                      <button
                        type="submit"
                        disabled={!canEdit}
                        className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                      >
                        {labels.save}
                      </button>
                    </div>
                  </div>
                </form>
                <form
                  action={adminDeletePartnerAction}
                  className="mt-3 border-t border-border pt-3"
                >
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={item.id} />
                  <button
                    type="submit"
                    disabled={!canEdit}
                    className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-700 disabled:opacity-50 dark:border-red-900 dark:text-red-300"
                  >
                    {labels.delete}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
