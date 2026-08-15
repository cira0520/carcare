import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Car } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { VehicleCard } from "@/components/ui/VehicleCard";
import { getDashboardSummary } from "@/features/dashboard/service";
import { getDisplayCurrency } from "@/features/expenses/get-currency";
import { healthScoreFromStatus } from "@/features/vehicles/score-presentation";
import type { BadgeTone } from "@/components/ui/Badge";

type PageProps = {
  params: Promise<{ locale: string }>;
};

function statusTone(
  status: "good" | "due_soon" | "overdue" | "unknown",
): BadgeTone {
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

export default async function VehiclesPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const t = await getTranslations("vehicles");
  const td = await getTranslations("dashboard");
  const vehicles = await listVehiclesForUser(user.id);
  const displayCurrency = await getDisplayCurrency();
  const summary = await getDashboardSummary(user.id, displayCurrency);
  const statusById = Object.fromEntries(
    summary.vehicles.map((v) => [v.id, v.status]),
  );

  return (
    <div>
      <PageHeader
        eyebrow={t("garageEyebrow")}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <Link href="/app/vehicles/new" className="btn-primary">
            {t("add")}
          </Link>
        }
      />

      {vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title={t("emptyTitle")}
          description={t("emptyHint")}
          action={{ href: "/app/vehicles/new", label: t("addFirst") }}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => {
            const status = statusById[vehicle.id] ?? "unknown";
            const health = healthScoreFromStatus(status);
            return (
              <li key={vehicle.id}>
                <VehicleCard
                  href={`/app/vehicles/${vehicle.id}`}
                  make={vehicle.make}
                  model={vehicle.model}
                  year={vehicle.year}
                  currentKm={vehicle.currentKm}
                  photoUrl={vehicle.photoUrl}
                  engine={vehicle.engine}
                  locale={locale}
                  statusLabel={td(`status.${status}`)}
                  statusTone={statusTone(status)}
                  healthScore={
                    health.level === "insufficient" ? null : health.score
                  }
                  healthLabel={td("scores.health")}
                  integrityLabel={td("scores.integrity")}
                  noPhotoLabel={t("noPhoto")}
                  viewLabel={td("viewVehicle")}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
