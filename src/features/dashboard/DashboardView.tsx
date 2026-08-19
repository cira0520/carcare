import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  Car,
  Gauge,
  Wallet,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type {
  DashboardSummary,
  VehicleDashboardItem,
  VehicleHealthStatus,
} from "./service";
import { toBcp47 } from "@/lib/i18n/locale";
import { DashboardMobileDownload } from "./DashboardMobileDownload";
import { VehicleCard } from "@/components/ui/VehicleCard";
import { AttentionCenter } from "@/components/ui/AttentionCenter";
import { NextBestAction } from "@/components/ui/NextBestAction";
import { GarageOnboarding } from "@/features/dashboard/GarageOnboarding";
import { MarketplaceSpotlight } from "@/features/dashboard/MarketplaceSpotlight";
import { DashboardPartners } from "@/features/dashboard/DashboardPartners";
import type { MarketplaceListing } from "@/lib/db/schema";
import {
  healthScoreFromStatus,
  integrityFromTrust,
} from "@/features/vehicles/score-presentation";
import type { BadgeTone } from "@/components/ui/Badge";
import { computeHistoryTrust } from "@/features/service-book/verification";

type DashboardViewProps = {
  summary: DashboardSummary;
  userName: string;
  locale: string;
  /** Optional trust scores per vehicle id (from service verification). */
  trustByVehicle?: Record<string, { score: number; total: number }>;
  marketplaceListings?: Array<{
    listing: MarketplaceListing;
    photos: Array<{ url: string; isCover: boolean }>;
  }>;
};

function statusTone(status: VehicleHealthStatus): BadgeTone {
  switch (status) {
    case "good":
      return "success";
    case "due_soon":
      return "warning";
    case "overdue":
      return "danger";
    default:
      return "neutral";
  }
}

function formatMoney(amount: number, locale: string, currency: string) {
  return new Intl.NumberFormat(toBcp47(locale), {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function greetingKey(hour: number): "morning" | "afternoon" | "evening" {
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

export async function DashboardView({
  summary,
  userName,
  locale,
  trustByVehicle = {},
  marketplaceListings = [],
}: DashboardViewProps) {
  const t = await getTranslations("dashboard");
  const tv = await getTranslations("vehicles");
  const hour = new Date().getHours();
  const greet = t(`greeting.${greetingKey(hour)}`, { name: userName });

  if (summary.vehicleCount === 0) {
    const steps = t.raw("onboarding.steps") as Array<{
      title: string;
      body: string;
    }>;
    return (
      <div className="space-y-8">
        <GarageOnboarding
          name={userName}
          eyebrow={t("eyebrow")}
          title={t("emptyTitle")}
          hint={t("emptyHint")}
          cta={t("addVehicle")}
          timeNote={t("onboarding.timeNote")}
          steps={steps}
        />
        <MarketplaceSpotlight
          listings={marketplaceListings.slice(0, 6)}
          locale={locale}
        />
        <DashboardPartners />
        <DashboardMobileDownload />
      </div>
    );
  }

  const marketplacePreview = marketplaceListings.slice(0, 6);

  const attentionItems = summary.vehicles
    .filter((v) => v.status === "due_soon" || v.status === "overdue")
    .slice(0, 4)
    .map((v) => ({
      id: v.id,
      title: `${v.make} ${v.model}`,
      description:
        v.status === "overdue"
          ? t("attention.overdueDesc")
          : t("attention.dueSoonDesc"),
      href: `/app/vehicles/${v.id}`,
      tone: statusTone(v.status),
      badge: t(`status.${v.status}`),
      icon: TriangleAlert,
    }));

  const nextVehicle = summary.vehicles.find(
    (v) => v.status === "overdue" || v.status === "due_soon",
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {greet}
          </h1>
          <p className="mt-2 max-w-lg text-sm text-muted md:text-base">
            {t("subtitle")}
          </p>
        </div>
        <Link href="/app/vehicles/new" className="btn-primary">
          {t("addVehicle")}
        </Link>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
      </section>

      {nextVehicle ? (
        <NextBestAction
          title={t("nextAction.title")}
          actionTitle={
            nextVehicle.status === "overdue"
              ? t("nextAction.overdueTitle", {
                  vehicle: `${nextVehicle.make} ${nextVehicle.model}`,
                })
              : t("nextAction.dueTitle", {
                  vehicle: `${nextVehicle.make} ${nextVehicle.model}`,
                })
          }
          reason={
            nextVehicle.nextService?.dueKm != null
              ? t("nextAction.reasonKm", {
                  km: nextVehicle.nextService.dueKm.toLocaleString(locale),
                })
              : t("nextAction.reasonGeneric")
          }
          href={`/app/vehicles/${nextVehicle.id}`}
          cta={t("nextAction.cta")}
        />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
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
          <ul className="grid gap-4 sm:grid-cols-2">
            {summary.vehicles.map((vehicle) => {
              const health = healthScoreFromStatus(vehicle.status);
              const trust = trustByVehicle[vehicle.id] ?? {
                score: 0,
                total: 0,
              };
              const integrity = integrityFromTrust(trust.score, trust.total);
              return (
                <li key={vehicle.id}>
                  <VehicleCard
                    href={`/app/vehicles/${vehicle.id}`}
                    make={vehicle.make}
                    model={vehicle.model}
                    year={vehicle.year}
                    currentKm={vehicle.currentKm}
                    photoUrl={vehicle.photoUrl}
                    locale={locale}
                    statusLabel={t(`status.${vehicle.status}`)}
                    statusTone={statusTone(vehicle.status)}
                    healthScore={
                      health.level === "insufficient" ? null : health.score
                    }
                    integrityScore={
                      integrity.level === "insufficient"
                        ? null
                        : integrity.score
                    }
                    healthLabel={t("scores.health")}
                    integrityLabel={t("scores.integrity")}
                    noPhotoLabel={tv("noPhoto")}
                    viewLabel={t("viewVehicle")}
                  />
                </li>
              );
            })}
          </ul>
        </section>

        <AttentionCenter
          title={t("attention.title")}
          emptyLabel={t("attention.empty")}
          items={attentionItems}
        />
      </div>

      <MarketplaceSpotlight listings={marketplacePreview} locale={locale} />

      <DashboardPartners />

      <DashboardMobileDownload />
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
    <div className="dash-card rounded-2xl p-4 md:p-5">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-surface-elevated text-accent">
          <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] tracking-[0.14em] text-muted uppercase">
            {label}
          </p>
          <p className="mt-1 truncate font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Keep export for type consumers; unused in new layout. */
export type { VehicleDashboardItem };

/** Helper used by page to attach trust if available without changing dashboard service. */
export function trustMapFromServices(
  byVehicle: Record<string, string[]>,
): Record<string, { score: number; total: number }> {
  const out: Record<string, { score: number; total: number }> = {};
  for (const [id, statuses] of Object.entries(byVehicle)) {
    const trust = computeHistoryTrust(statuses);
    out[id] = { score: trust.score, total: trust.total };
  }
  return out;
}
