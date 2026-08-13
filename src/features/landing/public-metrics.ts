import { isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { serviceRecords } from "@/lib/db/schema/service-records";
import { users } from "@/lib/db/schema/users";
import { vehicles } from "@/lib/db/schema/vehicles";
import { workshops } from "@/lib/db/schema/workshop";

export type LandingPublicMetrics = {
  accounts: number;
  vehicles: number;
  serviceRecords: number;
  workshops: number;
  /** Distinct locales among active accounts (capped display). */
  localesLive: number;
  /** True when at least one metric is > 0. */
  hasActivity: boolean;
};

const EMPTY: LandingPublicMetrics = {
  accounts: 0,
  vehicles: 0,
  serviceRecords: 0,
  workshops: 0,
  localesLive: 3, // EN + SR + DE shipped
  hasActivity: false,
};

/**
 * Lightweight, public-safe counters for the landing Trust section.
 * Never exposes PII — aggregates only.
 */
export async function getLandingPublicMetrics(): Promise<LandingPublicMetrics> {
  try {
    const db = await getDb();
    const [
      accountRows,
      vehicleRows,
      recordRows,
      workshopRows,
      localeRows,
    ] = await Promise.all([
      db
        .select({
          total: sql<number>`count(*) filter (where ${users.deletedAt} is null)::int`,
        })
        .from(users),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(vehicles)
        .where(isNull(vehicles.archivedAt)),
      db.select({ total: sql<number>`count(*)::int` }).from(serviceRecords),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(workshops)
        .where(isNull(workshops.archivedAt)),
      db
        .select({
          total: sql<number>`count(distinct ${users.locale}) filter (where ${users.deletedAt} is null)::int`,
        })
        .from(users),
    ]);

    const accounts = Number(accountRows[0]?.total ?? 0);
    const vehicleCount = Number(vehicleRows[0]?.total ?? 0);
    const records = Number(recordRows[0]?.total ?? 0);
    const workshopCount = Number(workshopRows[0]?.total ?? 0);
    const localesFromDb = Number(localeRows[0]?.total ?? 0);
    // Always show at least the three product locales we ship.
    const localesLive = Math.max(3, localesFromDb);

    return {
      accounts,
      vehicles: vehicleCount,
      serviceRecords: records,
      workshops: workshopCount,
      localesLive,
      hasActivity:
        accounts + vehicleCount + records + workshopCount > 0,
    };
  } catch {
    return EMPTY;
  }
}

export type LandingMetricCard = {
  key: string;
  value: number;
  suffix?: string;
  label: string;
};

/** Prefer live activity metrics; fall back to plan-capacity cards when empty. */
export function buildLandingMetricCards(
  live: LandingPublicMetrics,
  labels: {
    accounts: string;
    vehicles: string;
    records: string;
    workshops: string;
    locales: string;
    freeVehicles: string;
    plusVehicles: string;
    plusAi: string;
  },
): LandingMetricCard[] {
  if (live.hasActivity) {
    return [
      {
        key: "accounts",
        value: live.accounts,
        label: labels.accounts,
      },
      {
        key: "vehicles",
        value: live.vehicles,
        label: labels.vehicles,
      },
      {
        key: "records",
        value: live.serviceRecords,
        label: labels.records,
      },
      live.workshops > 0
        ? {
            key: "workshops",
            value: live.workshops,
            label: labels.workshops,
          }
        : {
            key: "locales",
            value: live.localesLive,
            label: labels.locales,
          },
    ];
  }

  // Honest fallback: product capacity, not invented users
  return [
    { key: "free", value: 1, label: labels.freeVehicles },
    { key: "plus", value: 3, label: labels.plusVehicles },
    { key: "ai", value: 300, suffix: "+", label: labels.plusAi },
    { key: "locales", value: 3, label: labels.locales },
  ];
}
