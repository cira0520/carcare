import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  Car,
  Gauge,
  Wallet,
  TriangleAlert,
  Activity,
  type LucideIcon,
} from "lucide-react";
import type {
  DashboardSummary,
  VehicleDashboardItem,
  VehicleHealthStatus,
} from "./service";
import { toBcp47 } from "@/lib/i18n/locale";
import { DashboardMobileDownload } from "./DashboardMobileDownload";

type DashboardViewProps = {
  summary: DashboardSummary;
  userName: string;
  locale: string;
};

function statusTone(status: VehicleHealthStatus) {
  switch (status) {
    case "good":
      return "bg-accent/15 text-accent-strong";
    case "due_soon":
      return "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200";
    case "overdue":
      return "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300";
    default:
      return "bg-muted/15 text-muted";
  }
}

function formatMoney(amount: number, locale: string, currency: string) {
  return new Intl.NumberFormat(toBcp47(locale), {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(toBcp47(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export async function DashboardView({
  summary,
  userName,
  locale,
}: DashboardViewProps) {
  const t = await getTranslations("dashboard");

  if (summary.vehicleCount === 0) {
    return (
      <div className="panel-soft-diag overflow-hidden rounded-2xl border border-border/80 bg-surface text-foreground shadow-[var(--shadow-soft)]">
        <div className="grid gap-8 px-6 py-12 md:grid-cols-[1.2fr_0.8fr] md:px-10 md:py-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
              {t("eyebrow")}
            </p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              {t("emptyTitle", { name: userName })}
            </h1>
            <p className="mt-4 max-w-md text-muted">{t("emptyHint")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/app/vehicles/new" className="btn-primary">
                {t("addVehicle")}
              </Link>
            </div>
            <div className="mt-8">
              <DashboardMobileDownload />
            </div>
          </div>
          <div className="hidden items-end justify-end md:flex">
            <div className="w-full max-w-xs border-l border-border pl-6">
              <p className="font-[family-name:var(--font-display)] text-5xl font-semibold text-muted/30">
                01
              </p>
              <p className="mt-2 text-sm text-muted">{t("emptyStep")}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-steel text-hero-ink shadow-[var(--shadow-soft)]">
        <div className="absolute inset-0 mesh-bg-dark opacity-90" aria-hidden />
        <div
          className="absolute inset-0 grid-overlay opacity-[0.05]"
          aria-hidden
        />
        <div className="relative px-6 py-8 md:px-10 md:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
                {t("eyebrow")}
              </p>
              <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
                {t("title", { name: userName })}
              </h1>
              <p className="mt-2 max-w-lg text-hero-ink/70">{t("subtitle")}</p>
            </div>
            <Link href="/app/vehicles/new" className="btn-primary">
              {t("addVehicle")}
            </Link>
          </div>

          <div className="mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-5">
            <Metric
              label={t("metrics.vehicles")}
              value={String(summary.vehicleCount)}
              Icon={Car}
            />
            <Metric
              label={t("metrics.mileage")}
              value={`${summary.totalKm.toLocaleString(locale)} km`}
              Icon={Gauge}
            />
            <Metric
              label={t("metrics.costs")}
              value={formatMoney(summary.totalCosts, locale, summary.currency)}
              Icon={Wallet}
            />
            <Metric
              label={t("metrics.attention")}
              value={String(
                summary.statusCounts.due_soon + summary.statusCounts.overdue,
              )}
              Icon={TriangleAlert}
            />
            <Metric
              label={t("metrics.health")}
              value={
                summary.averageHealthScore != null
                  ? `${summary.averageHealthScore}`
                  : "—"
              }
              Icon={Activity}
            />
          </div>
        </div>
      </section>

      <DashboardMobileDownload />

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground">
              {t("fleetTitle")}
            </h2>
            <p className="mt-1 text-sm text-muted">{t("fleetSubtitle")}</p>
          </div>
          <Link
            href="/app/vehicles"
            className="text-sm font-medium text-accent hover:text-accent-strong"
          >
            {t("viewAll")}
          </Link>
        </div>

        <ul className="space-y-4">
          {summary.vehicles.map((vehicle) => (
            <VehicleDashRow
              key={vehicle.id}
              vehicle={vehicle}
              locale={locale}
            />
          ))}
        </ul>
      </section>
    </div>
  );
}

function Metric({
  label,
  value,
  Icon,
}: {
  label: string;
  value: string;
  Icon: LucideIcon;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent">
        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </span>
      <div>
        <p className="text-xs tracking-[0.14em] text-hero-ink/55 uppercase">
          {label}
        </p>
        <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">
          {value}
        </p>
      </div>
    </div>
  );
}

async function VehicleDashRow({
  vehicle,
  locale,
}: {
  vehicle: VehicleDashboardItem;
  locale: string;
}) {
  const t = await getTranslations("dashboard");

  return (
    <li>
      <Link
        href={`/app/vehicles/${vehicle.id}/intelligence`}
        className="hover-glow group grid overflow-hidden rounded-xl border border-border/80 bg-surface shadow-[var(--shadow-soft)] lg:grid-cols-[11rem_1fr]"
      >
        <div className="aspect-[16/10] bg-background lg:aspect-auto lg:min-h-[9.5rem]">
          {vehicle.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={vehicle.photoUrl}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full min-h-[9.5rem] items-center justify-center bg-[linear-gradient(135deg,#2a3441_0%,#1a222c_100%)] text-sm text-hero-ink/50">
              {vehicle.make.slice(0, 1)}
              {vehicle.model.slice(0, 1)}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-5 p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground">
                {vehicle.make} {vehicle.model}
              </p>
              <p className="mt-1 text-sm text-muted">
                {vehicle.year} · {vehicle.currentKm.toLocaleString(locale)} km
              </p>
            </div>
            <span
              className={`rounded px-2.5 py-1 text-xs font-semibold tracking-wide uppercase ${statusTone(vehicle.status)}`}
            >
              {vehicle.healthScore != null
                ? t("healthBadge", { score: vehicle.healthScore })
                : t(`status.${vehicle.status}`)}
            </span>
          </div>

          <div className="grid gap-4 border-t border-border/80 pt-4 sm:grid-cols-4">
            <DashCell
              label={t("fields.lastService")}
              value={
                vehicle.lastService
                  ? `${vehicle.lastService.title} · ${formatDate(vehicle.lastService.servedAt, locale)}`
                  : t("none")
              }
            />
            <DashCell
              label={t("fields.nextService")}
              value={
                vehicle.nextService?.dueDate
                  ? [
                      formatDate(vehicle.nextService.dueDate, locale),
                      vehicle.nextService.dueKm != null
                        ? `${vehicle.nextService.dueKm.toLocaleString(locale)} km`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")
                  : t("notScheduled")
              }
            />
            <DashCell
              label={t("fields.dtc")}
              value={
                vehicle.activeDtcCount > 0
                  ? String(vehicle.activeDtcCount)
                  : t("none")
              }
            />
            <DashCell
              label={t("fields.totalCosts")}
              value={formatMoney(vehicle.totalCosts, locale, vehicle.currency)}
            />
          </div>
        </div>
      </Link>
    </li>
  );
}

function DashCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] tracking-[0.14em] text-muted uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}
