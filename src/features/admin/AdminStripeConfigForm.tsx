"use client";

import { adminUpdateStripeConfigAction } from "@/features/admin/actions";

const fieldClass =
  "mt-1 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none focus:border-accent";

type Props = {
  locale: string;
  canEdit: boolean;
  saved?: boolean;
  status: {
    source: "database" | "env" | "none";
    secretKeyHint: string | null;
    webhookSecretHint: string | null;
    checkoutEnabled: boolean;
    publishableKey: string;
    pricePremium: string;
    pricePremiumYearly: string;
    pricePro: string;
    priceProYearly: string;
    priceB2bStarter: string;
    priceB2bPro: string;
    priceB2bBusiness: string;
  };
  labels: {
    title: string;
    hint: string;
    secretKey: string;
    secretKeyPlaceholder: string;
    clearSecretKey: string;
    publishableKey: string;
    clearPublishableKey: string;
    webhookSecret: string;
    webhookSecretPlaceholder: string;
    clearWebhookSecret: string;
    checkoutEnabled: string;
    pricePremium: string;
    pricePremiumYearly: string;
    pricePro: string;
    priceProYearly: string;
    priceB2bStarter: string;
    priceB2bPro: string;
    priceB2bBusiness: string;
    status: string;
    sourceNone: string;
    sourceEnv: string;
    sourceDb: string;
    save: string;
    saved: string;
  };
};

export function AdminStripeConfigForm({
  locale,
  canEdit,
  saved,
  status,
  labels,
}: Props) {
  const sourceLabel =
    status.source === "database"
      ? labels.sourceDb
      : status.source === "env"
        ? labels.sourceEnv
        : labels.sourceNone;

  return (
    <form
      action={adminUpdateStripeConfigAction}
      className="mt-8 rounded-lg border border-border bg-surface p-5"
    >
      <input type="hidden" name="locale" value={locale} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            {labels.title}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">{labels.hint}</p>
        </div>
        <p className="rounded-md border border-border bg-background px-3 py-1.5 text-xs text-muted">
          {labels.status}:{" "}
          <span className="font-medium text-foreground">{sourceLabel}</span>
          {status.secretKeyHint ? ` · ${status.secretKeyHint}` : ""}
        </p>
      </div>

      {saved ? (
        <p
          className="mt-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          role="status"
        >
          {labels.saved}
        </p>
      ) : null}

      <label className="mt-5 flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          name="checkoutEnabled"
          value="1"
          defaultChecked={status.checkoutEnabled}
          disabled={!canEdit}
          className="size-4 rounded border-border"
        />
        {labels.checkoutEnabled}
      </label>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label
            htmlFor="stripeSecretKey"
            className="text-sm font-medium text-foreground"
          >
            {labels.secretKey}
          </label>
          <input
            id="stripeSecretKey"
            name="secretKey"
            type="password"
            autoComplete="off"
            placeholder={labels.secretKeyPlaceholder}
            disabled={!canEdit}
            className={fieldClass}
          />
          {canEdit ? (
            <label className="mt-2 flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                name="clearSecretKey"
                value="1"
                className="size-4 rounded border-border"
              />
              {labels.clearSecretKey}
            </label>
          ) : null}
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="stripePublishableKey"
            className="text-sm font-medium text-foreground"
          >
            {labels.publishableKey}
          </label>
          <input
            id="stripePublishableKey"
            name="publishableKey"
            type="text"
            autoComplete="off"
            spellCheck={false}
            defaultValue={status.publishableKey}
            disabled={!canEdit}
            className={fieldClass}
          />
          {canEdit ? (
            <label className="mt-2 flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                name="clearPublishableKey"
                value="1"
                className="size-4 rounded border-border"
              />
              {labels.clearPublishableKey}
            </label>
          ) : null}
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="stripeWebhookSecret"
            className="text-sm font-medium text-foreground"
          >
            {labels.webhookSecret}
          </label>
          <input
            id="stripeWebhookSecret"
            name="webhookSecret"
            type="password"
            autoComplete="off"
            placeholder={
              status.webhookSecretHint || labels.webhookSecretPlaceholder
            }
            disabled={!canEdit}
            className={fieldClass}
          />
          {canEdit ? (
            <label className="mt-2 flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                name="clearWebhookSecret"
                value="1"
                className="size-4 rounded border-border"
              />
              {labels.clearWebhookSecret}
            </label>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="pricePremium"
            className="text-sm font-medium text-foreground"
          >
            {labels.pricePremium}
          </label>
          <input
            id="pricePremium"
            name="pricePremium"
            type="text"
            defaultValue={status.pricePremium}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="pricePremiumYearly"
            className="text-sm font-medium text-foreground"
          >
            {labels.pricePremiumYearly}
          </label>
          <input
            id="pricePremiumYearly"
            name="pricePremiumYearly"
            type="text"
            defaultValue={status.pricePremiumYearly}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="pricePro"
            className="text-sm font-medium text-foreground"
          >
            {labels.pricePro}
          </label>
          <input
            id="pricePro"
            name="pricePro"
            type="text"
            defaultValue={status.pricePro}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="priceProYearly"
            className="text-sm font-medium text-foreground"
          >
            {labels.priceProYearly}
          </label>
          <input
            id="priceProYearly"
            name="priceProYearly"
            type="text"
            defaultValue={status.priceProYearly}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="priceB2bStarter"
            className="text-sm font-medium text-foreground"
          >
            {labels.priceB2bStarter}
          </label>
          <input
            id="priceB2bStarter"
            name="priceB2bStarter"
            type="text"
            defaultValue={status.priceB2bStarter}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="priceB2bPro"
            className="text-sm font-medium text-foreground"
          >
            {labels.priceB2bPro}
          </label>
          <input
            id="priceB2bPro"
            name="priceB2bPro"
            type="text"
            defaultValue={status.priceB2bPro}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="priceB2bBusiness"
            className="text-sm font-medium text-foreground"
          >
            {labels.priceB2bBusiness}
          </label>
          <input
            id="priceB2bBusiness"
            name="priceB2bBusiness"
            type="text"
            defaultValue={status.priceB2bBusiness}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
      </div>

      {canEdit ? (
        <button
          type="submit"
          className="btn-primary mt-6"
        >
          {labels.save}
        </button>
      ) : null}
    </form>
  );
}
