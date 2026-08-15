import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { VehiclePassportHub } from "@/features/passport/hub";
import { toBcp47 } from "@/lib/i18n/locale";

type Props = {
  hub: VehiclePassportHub;
  locale: string;
};

function money(amount: number, locale: string, currency: string) {
  return new Intl.NumberFormat(toBcp47(locale), {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function statusClass(status: string) {
  switch (status) {
    case "good":
      return "text-emerald-600 dark:text-emerald-400";
    case "fair":
      return "text-accent";
    case "attention":
      return "text-amber-600 dark:text-amber-300";
    case "critical":
      return "text-red-600 dark:text-red-400";
    default:
      return "text-muted";
  }
}

export async function PassportHubView({ hub, locale }: Props) {
  const t = await getTranslations("vehicleIntelligence");
  const { vehicle, health, prediction, costs, counts } = hub;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-steel text-hero-ink shadow-[var(--shadow-soft)]">
        <div className="absolute inset-0 mesh-bg-dark opacity-90" aria-hidden />
        <div className="relative px-6 py-8 md:px-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            {t("passportEyebrow")}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {vehicle.make} {vehicle.model}
            {vehicle.engine ? ` ${vehicle.engine}` : ""}
          </h1>
          <p className="mt-2 text-hero-ink/70">
            {vehicle.year} · {vehicle.currentKm.toLocaleString(locale)} km
            {vehicle.vin ? ` · VIN ${vehicle.vin}` : ""}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-hero-ink/50">
                {t("health")}
              </p>
              <p
                className={`mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold ${statusClass(health.status)}`}
              >
                {health.total != null ? `${health.total}/100` : "—"}
              </p>
              <p className="mt-1 text-xs text-hero-ink/60">
                {t(`healthStatus.${health.status}`)}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-hero-ink/50">
                {t("nextService")}
              </p>
              <p className="mt-1 text-lg font-semibold text-hero-ink">
                {prediction.kmRemaining != null
                  ? prediction.kmRemaining > 0
                    ? `~${prediction.kmRemaining.toLocaleString(locale)} km`
                    : t("overdue")
                  : t("unknown")}
              </p>
              <p className="mt-1 text-xs text-hero-ink/60">
                {t(`confidence.${prediction.confidence}`)} ·{" "}
                {t(`predictionStatus.${prediction.status}`)}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-hero-ink/50">
                {t("alerts")}
              </p>
              <p className="mt-1 text-lg font-semibold text-hero-ink">
                {counts.activeDtcs > 0
                  ? t("dtcCount", { count: counts.activeDtcs })
                  : t("noDtc")}
              </p>
              <p className="mt-1 text-xs text-hero-ink/60">
                {t("remindersDue", { count: counts.remindersDue })}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-hero-ink/50">
                {t("ownershipCost")}
              </p>
              <p className="mt-1 text-lg font-semibold text-hero-ink">
                {money(costs.totalCost, locale, costs.currency)}
              </p>
              <p className="mt-1 text-xs text-hero-ink/60">
                {costs.costPerKm != null
                  ? t("costPerKm", {
                      value: costs.costPerKm.toFixed(2),
                      currency: costs.currency,
                    })
                  : t("basedOnRecords")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <p className="text-sm text-muted">{health.summary}</p>
      <p className="text-xs text-muted">
        {t("provenanceNote")} · {t(`source.${hub.provenance.services}`)}
      </p>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
          {t("healthBreakdown")}
        </h2>
        <ul className="mt-4 space-y-3">
          {health.categories.map((cat) => (
            <li key={cat.id}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-foreground">
                  {t(`categories.${cat.labelKey}`)}
                </span>
                <span className="text-muted">
                  {cat.insufficient
                    ? t("insufficient")
                    : `${cat.score}/100`}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{
                    width: cat.insufficient
                      ? "0%"
                      : `${Math.max(4, cat.score ?? 0)}%`,
                  }}
                />
              </div>
              {cat.notes[0] ? (
                <p className="mt-1 text-xs text-muted">{cat.notes[0]}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
          {t("predictionTitle")}
        </h2>
        <p className="mt-2 text-sm text-muted">{prediction.reason}</p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
          <div>
            <dt className="text-muted">{t("estimatedKm")}</dt>
            <dd className="font-medium text-foreground">
              {prediction.estimatedDueKm?.toLocaleString(locale) ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">{t("estimatedDate")}</dt>
            <dd className="font-medium text-foreground">
              {prediction.estimatedDueDate ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">{t("confidenceLabel")}</dt>
            <dd className="font-medium text-foreground">
              {t(`confidence.${prediction.confidence}`)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
          {t("costTitle")}
        </h2>
        <p className="mt-1 text-xs text-muted">{costs.note}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <Stat
            label={t("totalCost")}
            value={money(costs.totalCost, locale, costs.currency)}
          />
          <Stat
            label={t("monthlyAvg")}
            value={
              costs.monthlyAverage != null
                ? money(costs.monthlyAverage, locale, costs.currency)
                : "—"
            }
          />
          <Stat
            label={t("serviceCost")}
            value={money(costs.serviceCost, locale, costs.currency)}
          />
          <Stat
            label={t("fuelCost")}
            value={money(costs.fuelCost, locale, costs.currency)}
          />
        </div>
        {costs.fuelAvgLPer100 != null ? (
          <p className="mt-3 text-sm text-muted">
            {t("fuelAvg", { value: costs.fuelAvgLPer100.toFixed(1) })}
          </p>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
            {t("recentServices")}
          </h2>
          {hub.recentServices.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t("noServices")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {hub.recentServices.map((s) => (
                <li key={s.id} className="py-2 text-sm">
                  <p className="font-medium text-foreground">{s.title}</p>
                  <p className="text-xs text-muted">
                    {s.servedAt}
                    {s.odometerKm != null
                      ? ` · ${s.odometerKm.toLocaleString(locale)} km`
                      : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={`/app/vehicles/${vehicle.id}`}
            className="mt-3 inline-block text-sm font-medium text-accent hover:underline"
          >
            {t("viewVehicle")}
          </Link>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
            {t("activeIssues")}
          </h2>
          {hub.activeFaults.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t("noIssues")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {hub.activeFaults.map((f) => (
                <li key={f.id} className="py-2 text-sm">
                  <p className="font-medium text-foreground">
                    {f.code ? `${f.code} · ` : ""}
                    {f.title}
                  </p>
                  <p className="text-xs text-muted">
                    {f.kind}
                    {f.severity ? ` · ${f.severity}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-muted">{t("dtcDisclaimer")}</p>
        </section>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/app/vehicles/${vehicle.id}/passport`}
          className="btn-primary"
        >
          {t("sharePassport")}
        </Link>
        <a
          href={`/${locale}/app/vehicles/${vehicle.id}/report`}
          className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:border-accent/40"
        >
          {t("downloadReport")}
        </a>
        <Link
          href={`/app/vehicles/${vehicle.id}/documents/new`}
          className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:border-accent/40"
        >
          {t("addDocument")} ({counts.documents})
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-0.5 font-semibold text-foreground">{value}</p>
    </div>
  );
}
