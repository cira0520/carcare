import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { FileBarChart, Car } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ vehicle?: string }>;
};

export default async function ReportsCenterPage({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;
  const { vehicle: vehicleId } = await searchParams;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const t = await getTranslations("reports");
  const vehicles = await listVehiclesForUser(user.id);
  const selected =
    vehicles.find((v) => v.id === vehicleId) ?? vehicles[0] ?? null;

  if (vehicles.length === 0) {
    return (
      <div>
        <PageHeader eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
        <EmptyState
          icon={Car}
          title={t("emptyTitle")}
          description={t("emptyHint")}
          action={{ href: "/app/vehicles/new", label: t("pickVehicle") }}
        />
      </div>
    );
  }

  const id = selected!.id;
  const cards = [
    {
      title: t("vehicleReport"),
      body: t("vehicleReportDesc"),
      primary: { href: `/app/vehicles/${id}/report`, label: t("download") },
      secondary: { href: `/app/vehicles/${id}`, label: t("view") },
    },
    {
      title: t("integrityReport"),
      body: t("integrityReportDesc"),
      primary: { href: `/app/vehicles/${id}/truth`, label: t("view") },
    },
    {
      title: t("passportReport"),
      body: t("passportReportDesc"),
      primary: { href: `/app/vehicles/${id}/passport`, label: t("view") },
    },
    {
      title: t("maintenanceReport"),
      body: t("maintenanceReportDesc"),
      primary: {
        href: `/app/vehicles/${id}/reminders/new`,
        label: t("view"),
      },
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <div>
        <p className="mb-2 text-sm font-medium text-muted">{t("pickVehicle")}</p>
        <div className="flex flex-wrap gap-2">
          {vehicles.map((v) => (
            <Link
              key={v.id}
              href={`/app/reports?vehicle=${v.id}`}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                v.id === id
                  ? "border-accent/50 bg-accent/10 text-foreground"
                  : "border-border/70 bg-background/40 text-muted hover:border-accent/30"
              }`}
            >
              {v.make} {v.model}
            </Link>
          ))}
        </div>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.title} className="dash-card flex flex-col rounded-2xl p-5 md:p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border/70 bg-surface-elevated text-accent">
              <FileBarChart className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-lg font-semibold">
              {card.title}
            </h2>
            <p className="mt-2 flex-1 text-sm text-muted">{card.body}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href={card.primary.href} className="btn-primary !py-2.5">
                {card.primary.label}
              </Link>
              {card.secondary ? (
                <Link href={card.secondary.href} className="btn-outline !py-2.5">
                  {card.secondary.label}
                </Link>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
