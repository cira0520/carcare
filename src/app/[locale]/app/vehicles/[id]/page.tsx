import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import { deleteVehicleAction } from "@/features/vehicles/actions";
import { listServicesForVehicle } from "@/features/service-book/service";
import { ServiceTimeline } from "@/features/service-book/ServiceTimeline";
import {
  HistoryTrustMeter,
} from "@/features/service-book/VerificationBadge";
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
import { PageHeader } from "@/components/ui/PageHeader";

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
  const tt = await getTranslations("truthEngine");

  const trust = computeHistoryTrust(
    services.map((s) => s.verificationStatus),
  );
  const trustLegend = Object.fromEntries(
    VERIFICATION_STATUSES.map((status) => [
      status,
      ts(`verification.${status}`),
    ]),
  ) as Record<VerificationStatus, string>;

  function vehicleLabel(namespace: string, value: string | null | undefined) {
    if (!value) return "—";
    const key = `${namespace}.${value}`;
    return t.has(key) ? t(key) : value;
  }

  const rows: { label: string; value: string }[] = [
    { label: t("fields.make"), value: vehicle.make },
    { label: t("fields.model"), value: vehicle.model },
    { label: t("fields.year"), value: String(vehicle.year) },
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
    {
      label: t("fields.currentKm"),
      value: `${vehicle.currentKm.toLocaleString(locale)} km`,
    },
  ];

  return (
    <div>
      <Link
        href="/app/vehicles"
        className="text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        ← {t("back")}
      </Link>

      <div className="mt-4">
        <PageHeader
          title={`${vehicle.make} ${vehicle.model}`}
          subtitle={`${vehicle.year} · ${vehicle.currentKm.toLocaleString(locale)} km`}
          actions={
            <>
              <Link
                href={`/app/vehicles/${vehicle.id}/services/new`}
                className="btn-primary !py-2.5"
              >
                {ts("add")}
              </Link>
              <Link
                href={`/app/vehicles/${vehicle.id}/expenses/new`}
                className="rounded-lg bg-steel px-4 py-2.5 text-sm font-semibold text-hero-ink hover:brightness-125"
              >
                {tx("add")}
              </Link>
              <Link
                href={`/app/vehicles/${vehicle.id}/reminders/new`}
                className="rounded-lg border border-border/80 px-4 py-2.5 text-sm font-semibold text-foreground hover:border-accent/40"
              >
                {tr("add")}
              </Link>
              <Link
                href={`/app/vehicles/${vehicle.id}/passport`}
                className="rounded-lg border border-border/80 px-4 py-2.5 text-sm font-semibold text-foreground hover:border-accent/40"
              >
                {tp("open")}
              </Link>
              <Link
                href={`/app/vehicles/${vehicle.id}/truth`}
                className="rounded-lg border border-border/80 px-4 py-2.5 text-sm font-semibold text-foreground hover:border-accent/40"
              >
                {tt("open")}
              </Link>
              <a
                href={`/${locale}/app/vehicles/${vehicle.id}/report`}
                className="rounded-lg border border-border/80 px-4 py-2.5 text-sm font-semibold text-foreground hover:border-accent/40"
              >
                {t("pdfReport")}
              </a>
              <Link
                href={`/app/vehicles/${vehicle.id}/edit`}
                className="rounded-lg border border-border/80 px-4 py-2.5 text-sm font-semibold text-foreground hover:border-accent/40"
              >
                {t("edit")}
              </Link>
              <form action={deleteVehicleAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="vehicleId" value={vehicle.id} />
                <button
                  type="submit"
                  className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                >
                  {t("delete")}
                </button>
              </form>
            </>
          }
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="overflow-hidden dash-card rounded-xl">
          {vehicle.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={vehicle.photoUrl}
              alt={`${vehicle.make} ${vehicle.model}`}
              className="aspect-[16/10] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[16/10] items-center justify-center text-sm text-muted">
              {t("noPhoto")}
            </div>
          )}
        </div>

        <dl className="divide-y divide-border/80 dash-card rounded-xl">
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

      <div className="mt-8">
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
      </div>

      <div className="mt-6">
        <Link
          href={`/app/vehicles/${vehicle.id}/truth`}
          className="dash-card flex items-center justify-between rounded-xl p-4 transition hover:border-accent/40"
        >
          <div>
            <p className="text-sm font-semibold text-foreground">
              {tt("integrity.title")}
            </p>
            <p className="mt-1 text-xs text-muted">{tt("cardHint")}</p>
          </div>
          <span className="text-sm font-semibold text-accent">
            {tt("open")} →
          </span>
        </Link>
      </div>

      <AdvisorPanel
        userId={user.id}
        vehicleId={vehicle.id}
        locale={locale}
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
