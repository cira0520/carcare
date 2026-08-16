import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  getVehicleTruthForUser,
  refreshVehicleTruthCache,
} from "@/features/truth-engine";
import { TruthEnginePanel } from "@/features/truth-engine/TruthEnginePanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { refreshTruthAction } from "@/features/truth-engine/actions";
import { getVehicleForUser } from "@/features/vehicles/service";
import { isPaidPlan } from "@/features/billing/plans";
import { getUserPlanRow } from "@/features/billing/entitlements";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function VehicleTruthReportPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicle = await getVehicleForUser(user.id, id);
  if (!vehicle) notFound();

  await refreshVehicleTruthCache(id, locale);
  const snap = await getVehicleTruthForUser(user.id, id, locale);
  if (!snap) notFound();

  const t = await getTranslations("truthEngine");
  const { plan } = await getUserPlanRow(user.id);
  const premium = isPaidPlan(plan);

  const labels = {
    integrityTitle: t("integrity.title"),
    healthTitle: t("health.title"),
    integrityHint: t("integrity.hint"),
    healthHint: t("health.hint"),
    why: t("why"),
    whatWeKnow: t("whatWeKnow"),
    missing: t("missing"),
    conflicts: t("conflicts"),
    timeline: t("timeline"),
    viewReport: t("viewReport"),
    sharePassport: t("sharePassport"),
    transferPassport: t("transferPassport"),
    carcareVerified: t("carcareVerified"),
    purchaseTitle: t("purchase.title"),
    level: {
      excellent: t("levels.excellent"),
      good: t("levels.good"),
      fair: t("levels.fair"),
      low: t("levels.low"),
      insufficient: t("levels.insufficient"),
    },
    badge: {
      verified: t("badges.verified"),
      supported: t("badges.supported"),
      user_reported: t("badges.user_reported"),
      estimated: t("badges.estimated"),
      conflicted: t("badges.conflicted"),
      unknown: t("badges.unknown"),
    },
    components: {
      mileage: t("components.mileage"),
      serviceEvidence: t("components.serviceEvidence"),
      documentation: t("components.documentation"),
      sourceDiversity: t("components.sourceDiversity"),
      timeline: t("components.timeline"),
      consistency: t("components.consistency"),
      workshop: t("components.workshop"),
      vin: t("components.vin"),
      dtcCompleteness: t("components.dtcCompleteness"),
    },
    resolve: t("resolve"),
    ignore: t("ignore"),
    noConflicts: t("noConflicts"),
    noMissing: t("noMissing"),
    evidenceScore: t("evidenceScore"),
    sourcesConfirmed: t("sourcesConfirmed"),
    viewDetails: t("viewDetails"),
  };

  return (
    <div>
      <Link
        href={`/app/vehicles/${id}`}
        className="text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        ← {t("back")}
      </Link>

      <div className="mt-4">
        <PageHeader
          title={t("reportTitle")}
          subtitle={`${vehicle.make} ${vehicle.model} · ${vehicle.year}`}
          actions={
            <form action={refreshTruthAction}>
              <input type="hidden" name="vehicleId" value={id} />
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" className="btn-primary !py-2.5">
                {t("recalculate")}
              </button>
            </form>
          }
        />
      </div>

      <p className="mt-2 max-w-2xl text-sm text-muted">{t("reportIntro")}</p>

      {!premium ? (
        <p className="mt-4 rounded-lg border border-border/80 bg-muted/30 px-4 py-3 text-sm text-muted">
          {t("premiumHint")}
        </p>
      ) : null}

      <TruthEnginePanel
        vehicleId={id}
        snap={snap}
        locale={locale}
        labels={labels}
      />

      {premium ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <div className="dash-card rounded-xl p-5">
            <h3 className="font-semibold text-foreground">
              {t("sellerQuestions")}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {snap.sellerQuestions.length === 0 ? (
                <li>{t("noQuestions")}</li>
              ) : (
                snap.sellerQuestions.map((q, i) => <li key={i}>• {q}</li>)
              )}
            </ul>
          </div>
          <div className="dash-card rounded-xl p-5">
            <h3 className="font-semibold text-foreground">
              {t("inspectionChecklist")}
            </h3>
            <div className="mt-3 space-y-3">
              {snap.inspectionChecklist.map((section) => (
                <div key={section.section}>
                  <p className="text-sm font-semibold text-foreground">
                    {section.section}
                  </p>
                  <ul className="mt-1 space-y-1 text-sm text-muted">
                    {section.items.map((item) => (
                      <li key={item}>☐ {item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
