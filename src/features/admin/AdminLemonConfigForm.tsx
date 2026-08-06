"use client";

import { adminUpdateLemonConfigAction } from "@/features/admin/actions";

const fieldClass =
  "mt-1 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none focus:border-accent";

type Props = {
  locale: string;
  canEdit: boolean;
  saved?: boolean;
  status: {
    source: "database" | "env" | "none";
    apiKeyHint: string | null;
    webhookSecretHint: string | null;
    checkoutEnabled: boolean;
    storeId: string;
    variantPremium: string;
    variantPremiumYearly: string;
    variantPro: string;
    variantProYearly: string;
    variantB2bStarter: string;
    variantB2bPro: string;
    variantB2bBusiness: string;
  };
  labels: {
    title: string;
    hint: string;
    apiKey: string;
    apiKeyPlaceholder: string;
    clearApiKey: string;
    storeId: string;
    webhookSecret: string;
    webhookSecretPlaceholder: string;
    clearWebhookSecret: string;
    checkoutEnabled: string;
    variantPremium: string;
    variantPremiumYearly: string;
    variantPro: string;
    variantProYearly: string;
    variantB2bStarter: string;
    variantB2bPro: string;
    variantB2bBusiness: string;
    status: string;
    sourceNone: string;
    sourceEnv: string;
    sourceDb: string;
    save: string;
    saved: string;
  };
};

export function AdminLemonConfigForm({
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
      action={adminUpdateLemonConfigAction}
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
          {status.apiKeyHint ? ` · ${status.apiKeyHint}` : ""}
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
            htmlFor="lemonApiKey"
            className="text-sm font-medium text-foreground"
          >
            {labels.apiKey}
          </label>
          <input
            id="lemonApiKey"
            name="apiKey"
            type="password"
            autoComplete="off"
            placeholder={labels.apiKeyPlaceholder}
            disabled={!canEdit}
            className={fieldClass}
          />
          {canEdit ? (
            <label className="mt-2 flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                name="clearApiKey"
                value="1"
                className="size-4 rounded border-border"
              />
              {labels.clearApiKey}
            </label>
          ) : null}
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="lemonStoreId"
            className="text-sm font-medium text-foreground"
          >
            {labels.storeId}
          </label>
          <input
            id="lemonStoreId"
            name="storeId"
            type="text"
            autoComplete="off"
            spellCheck={false}
            defaultValue={status.storeId}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="lemonWebhookSecret"
            className="text-sm font-medium text-foreground"
          >
            {labels.webhookSecret}
          </label>
          <input
            id="lemonWebhookSecret"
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
          <label htmlFor="variantPremium" className="text-sm font-medium text-foreground">
            {labels.variantPremium}
          </label>
          <input
            id="variantPremium"
            name="variantPremium"
            type="text"
            defaultValue={status.variantPremium}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="variantPremiumYearly" className="text-sm font-medium text-foreground">
            {labels.variantPremiumYearly}
          </label>
          <input
            id="variantPremiumYearly"
            name="variantPremiumYearly"
            type="text"
            defaultValue={status.variantPremiumYearly}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="variantPro" className="text-sm font-medium text-foreground">
            {labels.variantPro}
          </label>
          <input
            id="variantPro"
            name="variantPro"
            type="text"
            defaultValue={status.variantPro}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="variantProYearly" className="text-sm font-medium text-foreground">
            {labels.variantProYearly}
          </label>
          <input
            id="variantProYearly"
            name="variantProYearly"
            type="text"
            defaultValue={status.variantProYearly}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="variantB2bStarter" className="text-sm font-medium text-foreground">
            {labels.variantB2bStarter}
          </label>
          <input
            id="variantB2bStarter"
            name="variantB2bStarter"
            type="text"
            defaultValue={status.variantB2bStarter}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="variantB2bPro" className="text-sm font-medium text-foreground">
            {labels.variantB2bPro}
          </label>
          <input
            id="variantB2bPro"
            name="variantB2bPro"
            type="text"
            defaultValue={status.variantB2bPro}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="variantB2bBusiness" className="text-sm font-medium text-foreground">
            {labels.variantB2bBusiness}
          </label>
          <input
            id="variantB2bBusiness"
            name="variantB2bBusiness"
            type="text"
            defaultValue={status.variantB2bBusiness}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
      </div>

      {canEdit ? (
        <button type="submit" className="btn-primary mt-6">
          {labels.save}
        </button>
      ) : null}
    </form>
  );
}
