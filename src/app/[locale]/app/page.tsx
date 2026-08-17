import { setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { inArray } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth/session";
import { getDashboardSummary } from "@/features/dashboard/service";
import {
  DashboardView,
  trustMapFromServices,
} from "@/features/dashboard/DashboardView";
import { getDisplayCurrency } from "@/features/expenses/get-currency";
import { getDb } from "@/lib/db/client";
import { serviceRecords } from "@/lib/db/schema";
import { searchListings } from "@/features/marketplace/service";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AppDashboardPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const displayCurrency = await getDisplayCurrency();
  const [summary, marketplaceListings] = await Promise.all([
    getDashboardSummary(user.id, displayCurrency, locale),
    searchListings({ limit: 6 }),
  ]);
  const displayName = user.name?.trim() || user.email.split("@")[0] || "Driver";

  let trustByVehicle: Record<string, { score: number; total: number }> = {};
  if (summary.vehicles.length > 0) {
    const ids = summary.vehicles.map((v) => v.id);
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
    <DashboardView
      summary={summary}
      userName={displayName}
      locale={locale}
      trustByVehicle={trustByVehicle}
      marketplaceListings={marketplaceListings}
    />
  );
}
