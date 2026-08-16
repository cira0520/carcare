import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import { listServicesForVehicle } from "@/features/service-book/service";
import { getVehicleTruthForUser } from "@/features/truth-engine";
import { ScoreCard } from "@/components/ui/ScoreCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { healthScoreFromStatus } from "@/features/vehicles/score-presentation";
import { HeartPulse } from "lucide-react";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function VehicleHealthPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicle = await getVehicleForUser(user.id, id);
  if (!vehicle) notFound();

  const t = await getTranslations("healthPage");
  const td = await getTranslations("dashboard");
  const ts = await getTranslations("services");

  const services = await listServicesForVehicle(user.id, id);
  const truth = await getVehicleTruthForUser(user.id, id, locale).catch(
    () => null,
  );

  let maintenanceStatus: "good" | "due_soon" | "overdue" | "unknown" =
    "unknown";
  const lastService = services[0];
  if (lastService?.odometerKm != null) {
    const dueKm = lastService.odometerKm + 10_000;
    if (vehicle.currentKm >= dueKm) maintenanceStatus = "overdue";
    else if (vehicle.currentKm >= dueKm - 1_000) maintenanceStatus = "due_soon";
    else maintenanceStatus = "good";
  }

  const health = truth
    ? { score: truth.health.totalScore, level: truth.health.level }
    : healthScoreFromStatus(maintenanceStatus);

  const reasons =
    truth?.health.reasons?.map((r) => r.text).filter(Boolean) ??
    (health.level === "insufficient"
      ? [t("insufficient")]
      : [
          td(`status.${maintenanceStatus}`),
          lastService
            ? `${ts("trust.title")}: ${lastService.title}`
            : td("none"),
        ]);

  return (
    <div className="space-y-8">
      <Link
        href={`/app/vehicles/${id}`}
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {t("back")}
      </Link>

      <PageHeader
        eyebrow={t("eyebrow")}
        title={`${vehicle.make} ${vehicle.model} · ${t("title")}`}
        subtitle={t("subtitle")}
      />

      {health.level === "insufficient" && !truth ? (
        <EmptyState
          icon={HeartPulse}
          title={t("insufficient")}
          description={t("subtitle")}
          action={{
            href: `/app/vehicles/${id}/services/new`,
            label: ts("add"),
          }}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <ScoreCard
            title={td("scores.health")}
            score={health.score}
            level={health.level as "excellent" | "good" | "fair" | "low" | "insufficient"}
            levelLabel={td(`levels.${health.level}`)}
            variant="health"
            whyLabel={t("why")}
            reasons={reasons}
            hint={td("scores.healthHint")}
          />
          <div className="dash-card flex flex-col justify-between rounded-2xl p-5 md:p-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">
                {vehicle.make} {vehicle.model}
              </p>
              <p className="mt-2 text-sm text-muted">
                {[
                  vehicle.engine,
                  vehicle.year,
                  `${vehicle.currentKm.toLocaleString(locale)} km`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p className="mt-4 text-sm text-muted">{td("scores.integrityHint")}</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href={`/app/vehicles/${id}/truth`}
                className="btn-primary inline-flex !py-2.5"
              >
                {t("openIntegrity")}
              </Link>
              <Link
                href={`/app/vehicles/${id}/intelligence`}
                className="btn-outline inline-flex !py-2.5"
              >
                {t("openIntelligence")}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
