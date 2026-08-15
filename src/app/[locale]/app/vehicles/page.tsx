import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { inArray } from "drizzle-orm";
import { Link } from "@/i18n/navigation";
import { Car } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { VehicleCard } from "@/components/ui/VehicleCard";
import { getDashboardSummary } from "@/features/dashboard/service";
import {
  trustMapFromServices,
} from "@/features/dashboard/DashboardView";
import { getDisplayCurrency } from "@/features/expenses/get-currency";
import {
  healthScoreFromStatus,
  integrityFromTrust,
} from "@/features/vehicles/score-presentation";
import type { BadgeTone } from "@/components/ui/Badge";
import { getDb } from "@/lib/db/client";
import { serviceRecords } from "@/lib/db/schema";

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

  let trustByVehicle: Record<string, { score: number; total: number }> = {};
  if (vehicles.length > 0) {
    const ids = vehicles.map((v) => v.id);
    const db = await getDb();
    const rows: { vehicleId: string; verificationStatus: string }[] = await db
      .select({
        vehicleId: serviceRecords.vehicleId,
        verificationStatus: serviceRecords.verificationStatus,
      })
      .from(serviceRecords)
      .where(inArray(serviceRecords.vehicleId, ids));

    const byVehicle: Record<string, string[]> = {};
    for (const id of ids) byVehicle[id] = [];
    for (const row of rows) {
      byVehicle[row.vehicleId]?.push(row.verificationStatus);
    }
    trustByVehicle = trustMapFromServices(byVehicle);
  }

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
            const trust = trustByVehicle[vehicle.id] ?? { score: 0, total: 0 };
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
                  engine={vehicle.engine}
                  locale={locale}
                  statusLabel={td(`status.${status}`)}
                  statusTone={statusTone(status)}
                  healthScore={
                    health.level === "insufficient" ? null : health.score
                  }
                  integrityScore={
                    integrity.level === "insufficient" ? null : integrity.score
                  }
                  healthLabel={td("scores.health")}
                  integrityLabel={td("scores.integrity")}
                  attentionLine={
                    status === "due_soon" || status === "overdue"
                      ? td(`status.${status}`)
                      : null
                  }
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
