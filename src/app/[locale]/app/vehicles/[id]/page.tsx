import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import {
  AlertTriangle,
  Bell,
  FileWarning,
  Sparkles,
  Store,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import { deleteVehicleAction } from "@/features/vehicles/actions";
import { listServicesForVehicle } from "@/features/service-book/service";
import { ServiceTimeline } from "@/features/service-book/ServiceTimeline";
import { HistoryTrustMeter } from "@/features/service-book/VerificationBadge";
import { computeHistoryTrust } from "@/features/service-book/verification";
import type { VerificationStatus } from "@/lib/db/schema/service-records";
import { VERIFICATION_STATUSES } from "@/lib/db/schema/service-records";
import { listDocumentsForVehicle } from "@/features/documents/service";
import { DocumentsPanel } from "@/features/documents/DocumentsPanel";
import { VehicleLinkPanel } from "@/features/vehicles/VehicleLinkPanel";
import {
  listApprovedLinksForVehicle,
  listPendingLinkRequestsForUser,
} from "@/features/workshop/service/vehicle-links";
import { listExpensesForVehicle } from "@/features/expenses/service";
import { ExpensesPanel } from "@/features/expenses/ExpensesPanel";
import { AdvisorPanel } from "@/features/advisor/AdvisorPanel";
import { listRemindersForVehicle } from "@/features/maintenance/service";
import { RemindersPanel } from "@/features/maintenance/RemindersPanel";
import { listFaultsForVehicle } from "@/features/faults/service";
import { ScoreCard } from "@/components/ui/ScoreCard";
import { AttentionCenter } from "@/components/ui/AttentionCenter";
import { NextBestAction } from "@/components/ui/NextBestAction";
import {
  healthScoreFromStatus,
  integrityFromTrust,
} from "@/features/vehicles/score-presentation";
import { computeReminderUrgency } from "@/features/maintenance/status";
import { getVehicleTruthForUser } from "@/features/truth-engine";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function VehicleDetailPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicle = await getVehicleForUser(user.id, id);
  if (!vehicle) notFound();

  const settled = await Promise.allSettled([
    listServicesForVehicle(user.id, id),
    listDocumentsForVehicle(user.id, id),
    listExpensesForVehicle(user.id, id),
    listRemindersForVehicle(user.id, id),
    listPendingLinkRequestsForUser(user.id, id),
    listApprovedLinksForVehicle(user.id, id),
    listFaultsForVehicle(user.id, id),
  ]);
  const services =
    settled[0].status === "fulfilled" ? settled[0].value : [];
  const documents =
    settled[1].status === "fulfilled" ? settled[1].value : [];
  const expenseRows =
    settled[2].status === "fulfilled" ? settled[2].value : [];
  const reminders =
    settled[3].status === "fulfilled" ? settled[3].value : [];
  const pendingLinks =
    settled[4].status === "fulfilled" ? settled[4].value : [];
  const approvedLinks =
    settled[5].status === "fulfilled" ? settled[5].value : [];
  const faults =
    settled[6].status === "fulfilled" ? settled[6].value : [];
  for (const result of settled) {
    if (result.status === "rejected") {
      console.error("vehicle detail panel failed", result.reason);
    }
  }

  const t = await getTranslations("vehicles");
  const ts = await getTranslations("services");
  const tx = await getTranslations("expenses");
  const tr = await getTranslations("reminders");
  const tp = await getTranslations("passport");
  const td = await getTranslations("dashboard");
  const tt = await getTranslations("truthEngine");

  const trust = computeHistoryTrust(
    services.map((s) => s.verificationStatus),
  );
  const truth = await getVehicleTruthForUser(user.id, id, locale).catch(
    () => null,
  );
  const trustLegend = Object.fromEntries(
    VERIFICATION_STATUSES.map((status) => [
      status,
      ts(`verification.${status}`),
    ]),
  ) as Record<VerificationStatus, string>;

  const lastService = services[0];
  let maintenanceStatus: "good" | "due_soon" | "overdue" | "unknown" =
    "unknown";
  if (lastService) {
    const lastKm = lastService.odometerKm;
    const dueKm = lastKm != null ? lastKm + 10_000 : null;
    if (dueKm != null && vehicle.currentKm >= dueKm) {
      maintenanceStatus = "overdue";
    } else if (dueKm != null && vehicle.currentKm >= dueKm - 1_000) {
      maintenanceStatus = "due_soon";
    } else {
      maintenanceStatus = "good";
    }
  }

  const health = truth
    ? {
        score: truth.health.totalScore,
        level: truth.health.level,
      }
    : healthScoreFromStatus(maintenanceStatus);
  const integrity = truth
    ? {
        score: truth.integrity.totalScore,
        level: truth.integrity.level,
      }
    : integrityFromTrust(trust.score, trust.total);

  const activeFaults = faults.filter((f) => f.status === "active");
  const urgentReminders = reminders.filter((r) => {
    const u = computeReminderUrgency(r, vehicle.currentKm);
    return u === "due_soon" || u === "overdue";
  });

  const attentionItems = [
    ...activeFaults.slice(0, 3).map((f) => ({
      id: `fault-${f.id}`,
      title: f.code ? `${f.code}` : f.title,
      description: f.title,
      href: `/app/assistant?vehicle=${vehicle.id}`,
      tone: "danger" as const,
      badge: t("overview.dtcActive"),
      icon: AlertTriangle,
    })),
    ...urgentReminders.slice(0, 2).map((r) => ({
      id: `rem-${r.id}`,
      title: r.title || r.type,
      description: t("overview.reminderDue"),
      href: `/app/vehicles/${vehicle.id}/reminders/new`,
      tone: "warning" as const,
      badge: t("overview.maintenance"),
      icon: Bell,
    })),
    ...(documents.length === 0
      ? [
          {
            id: "docs-missing",
            title: t("overview.noDocuments"),
            description: t("overview.noDocumentsHint"),
            href: `/app/vehicles/${vehicle.id}/documents/new`,
            tone: "info" as const,
            badge: t("overview.documents"),
            icon: FileWarning,
          },
        ]
      : []),
  ];

  function vehicleLabel(namespace: string, value: string | null | undefined) {
    if (!value) return "—";
    const key = `${namespace}.${value}`;
    return t.has(key) ? t(key) : value;
  }

  const rows: { label: string; value: string }[] = [
    { label: t("fields.engine"), value: vehicle.engine || "—" },
    {
      label: t("fields.bodyType"),
      value: vehicleLabel("bodyType", vehicle.bodyType),
    },
    { label: t("fields.fuel"), value: vehicleLabel("fuel", vehicle.fuel) },
    {
      label: t("fields.transmission"),
      value: vehicleLabel("transmission", vehicle.transmission),
    },
    {
      label: t("fields.powerHp"),
      value: vehicle.powerHp ? `${vehicle.powerHp} HP` : "—",
    },
    { label: t("fields.vin"), value: vehicle.vin || "—" },
  ];

  const nextAction =
    maintenanceStatus === "overdue" || maintenanceStatus === "due_soon"
      ? {
          title: td("nextAction.title"),
          actionTitle:
            maintenanceStatus === "overdue"
              ? t("overview.serviceOverdue")
              : t("overview.serviceSoon"),
          reason: t("overview.serviceReason"),
          href: `/app/vehicles/${vehicle.id}/services/new`,
          cta: ts("add"),
        }
      : activeFaults[0]
        ? {
            title: td("nextAction.title"),
            actionTitle: t("overview.analyzeDtc", {
              code: activeFaults[0].code || activeFaults[0].title,
            }),
            reason: t("overview.analyzeDtcReason"),
            href: `/app/assistant?vehicle=${vehicle.id}`,
            cta: t("overview.openAi"),
          }
        : null;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/app/vehicles"
          className="text-sm font-medium text-muted transition-colors hover:text-foreground"
        >
          ← {t("backToGarage")}
        </Link>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
              {t("overview.eyebrow")}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              {vehicle.make} {vehicle.model}
            </h1>
            <p className="mt-1 text-sm text-muted md:text-base">
              {[vehicle.engine, vehicle.year, `${vehicle.currentKm.toLocaleString(locale)} km`]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/app/assistant?vehicle=${vehicle.id}`}
              className="btn-primary inline-flex !py-2.5"
            >
              <Sparkles className="mr-1.5 h-4 w-4" strokeWidth={1.75} aria-hidden />
              {t("overview.ai")}
            </Link>
            <Link
              href={`/app/vehicles/${vehicle.id}/passport`}
              className="btn-outline !py-2.5"
            >
              {t("overview.share")}
            </Link>
            <Link
              href={`/app/marketplace/new?vehicleId=${vehicle.id}`}
              className="btn-outline inline-flex !py-2.5"
            >
              <Store className="mr-1.5 h-4 w-4" strokeWidth={1.75} aria-hidden />
              {t("overview.sellVehicle")}
            </Link>
            <Link
              href={`/app/vehicles/${vehicle.id}/truth`}
              className="btn-outline !py-2.5"
            >
              {tt("open")}
            </Link>
            <details className="relative">
              <summary className="btn-outline list-none !py-2.5 [&::-webkit-details-marker]:hidden">
                {t("overview.more")}
              </summary>
              <div className="absolute right-0 z-20 mt-2 min-w-[12rem] rounded-xl border border-border bg-surface-elevated p-2 shadow-[var(--shadow-soft)]">
                <Link
                  href={`/app/vehicles/${vehicle.id}/services/new`}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-background"
                >
                  {ts("add")}
                </Link>
                <Link
                  href={`/app/vehicles/${vehicle.id}/intelligence`}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-background"
                >
                  {t("intelligence")}
                </Link>
                <Link
                  href={`/app/vehicles/${vehicle.id}/passport`}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-background"
                >
                  {tp("manageTitle")}
                </Link>
                <Link
                  href={`/app/vehicles/${vehicle.id}/expenses/new`}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-background"
                >
                  {tx("add")}
                </Link>
                <Link
                  href={`/app/vehicles/${vehicle.id}/reminders/new`}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-background"
                >
                  {tr("add")}
                </Link>
                <a
                  href={`/${locale}/app/vehicles/${vehicle.id}/report`}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-background"
                >
                  {t("pdfReport")}
                </a>
                <Link
                  href={`/app/vehicles/${vehicle.id}/edit`}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-background"
                >
                  {t("edit")}
                </Link>
                <form action={deleteVehicleAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="vehicleId" value={vehicle.id} />
                  <button
                    type="submit"
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-danger hover:bg-background"
                  >
                    {t("delete")}
                  </button>
                </form>
              </div>
            </details>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ScoreCard
          title={td("scores.health")}
          score={health.score}
          levelLabel={td(`levels.${health.level}`)}
          level={health.level as "excellent" | "good" | "fair" | "low" | "insufficient"}
          hint={td("scores.healthHint")}
          whyLabel={td("why")}
          variant="health"
          reasons={
            truth?.health.reasons?.length
              ? truth.health.reasons.map((r) => r.text)
              : health.level === "insufficient"
                ? [td("scores.insufficientHealth")]
                : [
                    td(`status.${maintenanceStatus}`),
                    lastService
                      ? `${ts("trust.title")}: ${lastService.title}`
                      : td("none"),
                  ]
          }
        />
        <ScoreCard
          title={td("scores.integrity")}
          score={integrity.score}
          levelLabel={td(`levels.${integrity.level}`)}
          level={integrity.level as "excellent" | "good" | "fair" | "low" | "insufficient"}
          hint={td("scores.integrityHint")}
          whyLabel={td("why")}
          variant="integrity"
          reasons={
            truth?.integrity.reasons?.length
              ? truth.integrity.reasons.map((r) => r.text)
              : [
                  trust.total === 0
                    ? ts("trust.empty")
                    : ts("trust.scoreLabel", { count: trust.total }),
                  `${trust.counts.workshop_confirmed} ${ts("verification.workshop_confirmed")}`,
                  `${trust.counts.receipt} ${ts("verification.receipt")}`,
                ]
          }
          components={
            truth
              ? Object.entries(truth.integrity.components).map(([k, v]) => ({
                  label: tt.has(`components.${k}`)
                    ? tt(`components.${k}`)
                    : k,
                  value: v,
                }))
              : [
                  {
                    label: ts("verification.workshop_confirmed"),
                    value: trust.counts.workshop_confirmed,
                  },
                  {
                    label: ts("verification.receipt"),
                    value: trust.counts.receipt,
                  },
                  { label: ts("verification.owner"), value: trust.counts.owner },
                ]
          }
        />
      </div>

      {nextAction ? <NextBestAction {...nextAction} /> : null}

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <div className="overflow-hidden dash-card rounded-2xl">
            {vehicle.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vehicle.photoUrl}
                alt={`${vehicle.make} ${vehicle.model}`}
                className="aspect-[16/10] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center bg-surface-elevated text-sm text-muted">
                {t("noPhoto")}
              </div>
            )}
          </div>
          <dl className="dash-card divide-y divide-border/70 rounded-2xl">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[8rem_1fr] gap-3 px-4 py-3 text-sm md:grid-cols-[10rem_1fr]"
              >
                <dt className="text-muted">{row.label}</dt>
                <dd className="font-medium text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <AttentionCenter
          title={td("attention.title")}
          emptyLabel={td("attention.empty")}
          items={attentionItems}
        />
      </div>

      <HistoryTrustMeter
        trust={trust}
        title={ts("trust.title")}
        subtitle={ts("trust.subtitle")}
        scoreLabel={
          trust.total === 0
            ? ts("trust.empty")
            : ts("trust.scoreLabel", { count: trust.total })
        }
        levelLabel={ts(`trust.levels.${trust.level}`)}
        legend={trustLegend}
      />

      <AdvisorPanel
        userId={user.id}
        vehicleId={vehicle.id}
        locale={locale}
        vehicleLabel={`${vehicle.make} ${vehicle.model} · ${vehicle.year} · ${vehicle.currentKm.toLocaleString(locale)} km`}
      />

      <VehicleLinkPanel
        locale={locale}
        pending={pendingLinks}
        approved={approvedLinks}
      />

      <ServiceTimeline
        vehicleId={vehicle.id}
        services={services}
        locale={locale}
      />

      <DocumentsPanel
        vehicleId={vehicle.id}
        documents={documents}
        locale={locale}
      />

      <ExpensesPanel
        vehicleId={vehicle.id}
        vehicleMake={vehicle.make}
        vehicleModel={vehicle.model}
        expenses={expenseRows}
        locale={locale}
      />

      <RemindersPanel
        vehicleId={vehicle.id}
        reminders={reminders}
        locale={locale}
      />
    </div>
  );
}
