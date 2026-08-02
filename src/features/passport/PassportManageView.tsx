import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { OwnerPassportState } from "./service";
import {
  disablePassportAction,
  enablePassportAction,
  regeneratePassportAction,
} from "./actions";
import { CopyPassportLink } from "./CopyPassportLink";

type PassportManageViewProps = {
  locale: string;
  state: OwnerPassportState;
};

export async function PassportManageView({
  locale,
  state,
}: PassportManageViewProps) {
  const t = await getTranslations("passport");
  const { vehicle } = state;

  return (
    <div>
      <Link
        href={`/app/vehicles/${vehicle.id}`}
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {vehicle.make} {vehicle.model}
      </Link>

      <div className="mt-4">
        <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
          {t("eyebrow")}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
          {t("manageTitle")}
        </h1>
        <p className="mt-2 max-w-xl text-muted">{t("manageSubtitle")}</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {state.enabled ? t("statusOn") : t("statusOff")}
              </p>
              <p className="mt-1 text-sm text-muted">
                {state.enabled ? t("statusOnHint") : t("statusOffHint")}
              </p>
            </div>
            {state.enabled ? (
              <form action={disablePassportAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="vehicleId" value={vehicle.id} />
                <button
                  type="submit"
                  className="rounded border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
                >
                  {t("disable")}
                </button>
              </form>
            ) : (
              <form action={enablePassportAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="vehicleId" value={vehicle.id} />
                <button
                  type="submit"
                  className="rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
                >
                  {t("enable")}
                </button>
              </form>
            )}
          </div>

          {state.enabled && state.publicUrl ? (
            <div className="mt-6 space-y-4 border-t border-border pt-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
                  {t("publicLink")}
                </p>
                <a
                  href={state.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 block break-all text-sm font-medium text-accent underline"
                >
                  {state.publicUrl}
                </a>
              </div>
              <div className="flex flex-wrap gap-2">
                <CopyPassportLink url={state.publicUrl} />
                <a
                  href={state.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded bg-steel px-4 py-2.5 text-sm font-semibold text-hero-ink transition hover:brightness-125"
                >
                  {t("openPublic")}
                </a>
                <form action={regeneratePassportAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="vehicleId" value={vehicle.id} />
                  <button
                    type="submit"
                    className="rounded border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:border-steel/40"
                  >
                    {t("regenerate")}
                  </button>
                </form>
              </div>
              <p className="text-xs text-muted">{t("regenerateHint")}</p>
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-border bg-surface p-6 text-center">
          <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
            {t("qrTitle")}
          </p>
          {state.qrDataUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={state.qrDataUrl}
                alt={t("qrAlt")}
                className="mx-auto mt-4 h-56 w-56 rounded border border-border bg-white p-2"
              />
              <p className="mt-4 text-sm text-muted">{t("qrHint")}</p>
              <a
                href={state.qrDataUrl}
                download={`${vehicle.make}-${vehicle.model}-passport-qr.png`}
                className="mt-4 inline-flex rounded border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:border-steel/40"
              >
                {t("downloadQr")}
              </a>
            </>
          ) : (
            <p className="mt-10 text-sm text-muted">{t("qrDisabled")}</p>
          )}
        </section>
      </div>
    </div>
  );
}
