import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  serviceRecords,
  vehicles,
  type Vehicle,
} from "@/lib/db/schema";
import { sumExpensesByVehicle } from "@/features/expenses/service";
import { convertAmount, isCurrency } from "@/features/expenses/currency";
import type { CurrencyCode } from "@/lib/db/schema/expenses";
import { toDisplayMediaUrl } from "@/lib/storage/s3";

export type VehicleHealthStatus = "good" | "due_soon" | "overdue" | "unknown";

export type VehicleDashboardItem = {
  id: string;
  make: string;
  model: string;
  year: number;
  currentKm: number;
  photoUrl: string | null;
  lastService: {
    title: string;
    servedAt: string;
    odometerKm: number | null;
  } | null;
  nextService: {
    label: string;
    dueKm: number | null;
    dueDate: string | null;
  } | null;
  totalCosts: number;
  currency: string;
  status: VehicleHealthStatus;
};

export type DashboardSummary = {
  vehicleCount: number;
  totalKm: number;
  totalCosts: number;
  currency: string;
  statusCounts: Record<VehicleHealthStatus, number>;
  vehicles: VehicleDashboardItem[];
};

const SERVICE_INTERVAL_KM = 10_000;
const SERVICE_INTERVAL_MONTHS = 12;
const DUE_SOON_KM = 1_000;
const DUE_SOON_DAYS = 30;

function addMonths(date: Date, months: number) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

function daysBetween(a: Date, b: Date) {
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

function computeStatus(input: {
  currentKm: number;
  lastServiceDate: Date | null;
  lastServiceKm: number | null;
}): { status: VehicleHealthStatus; nextDueKm: number | null; nextDueDate: Date | null } {
  if (!input.lastServiceDate) {
    return { status: "unknown", nextDueKm: null, nextDueDate: null };
  }

  const nextDueDate = addMonths(input.lastServiceDate, SERVICE_INTERVAL_MONTHS);
  const nextDueKm =
    input.lastServiceKm != null
      ? input.lastServiceKm + SERVICE_INTERVAL_KM
      : null;

  const now = new Date();
  const daysLeft = daysBetween(now, nextDueDate);
  const kmLeft =
    nextDueKm != null ? nextDueKm - input.currentKm : Number.POSITIVE_INFINITY;

  if (daysLeft < 0 || kmLeft < 0) {
    return { status: "overdue", nextDueKm, nextDueDate };
  }
  if (daysLeft <= DUE_SOON_DAYS || kmLeft <= DUE_SOON_KM) {
    return { status: "due_soon", nextDueKm, nextDueDate };
  }
  return { status: "good", nextDueKm, nextDueDate };
}

export async function getDashboardSummary(
  userId: string,
  displayCurrency: CurrencyCode = "EUR",
): Promise<DashboardSummary> {
  const db = await getDb();

  const userVehicles: Vehicle[] = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.userId, userId), isNull(vehicles.archivedAt)))
    .orderBy(desc(vehicles.updatedAt));

  if (userVehicles.length === 0) {
    return {
      vehicleCount: 0,
      totalKm: 0,
      totalCosts: 0,
      currency: displayCurrency,
      statusCounts: { good: 0, due_soon: 0, overdue: 0, unknown: 0 },
      vehicles: [],
    };
  }

  const ids = userVehicles.map((v) => v.id);

  const allServices = await db
    .select()
    .from(serviceRecords)
    .where(inArray(serviceRecords.vehicleId, ids))
    .orderBy(desc(serviceRecords.servedAt));

  const expenseMap = await sumExpensesByVehicle(ids, displayCurrency);

  const serviceCostRows = await db
    .select({
      vehicleId: serviceRecords.vehicleId,
      total: sql<string>`coalesce(sum(${serviceRecords.costTotal}), 0)`,
      currency: serviceRecords.currency,
    })
    .from(serviceRecords)
    .where(inArray(serviceRecords.vehicleId, ids))
    .groupBy(serviceRecords.vehicleId, serviceRecords.currency);

  for (const row of serviceCostRows) {
    const code = isCurrency(row.currency) ? row.currency : "EUR";
    const value = convertAmount(Number(row.total), code, displayCurrency);
    expenseMap.set(
      row.vehicleId,
      (expenseMap.get(row.vehicleId) ?? 0) + value,
    );
  }

  const latestServiceByVehicle = new Map<string, (typeof allServices)[number]>();
  for (const service of allServices) {
    if (!latestServiceByVehicle.has(service.vehicleId)) {
      latestServiceByVehicle.set(service.vehicleId, service);
    }
  }

  const statusCounts: Record<VehicleHealthStatus, number> = {
    good: 0,
    due_soon: 0,
    overdue: 0,
    unknown: 0,
  };

  const items: VehicleDashboardItem[] = userVehicles.map((vehicle) => {
    const last = latestServiceByVehicle.get(vehicle.id) ?? null;
    const lastDate = last ? new Date(last.servedAt) : null;
    const computed = computeStatus({
      currentKm: vehicle.currentKm,
      lastServiceDate: lastDate,
      lastServiceKm: last?.odometerKm ?? null,
    });
    statusCounts[computed.status] += 1;

    const totalCosts = expenseMap.get(vehicle.id) ?? 0;

    return {
      id: vehicle.id,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      currentKm: vehicle.currentKm,
      photoUrl: toDisplayMediaUrl(vehicle.photoUrl),
      lastService: last
        ? {
            title: last.title,
            servedAt: last.servedAt,
            odometerKm: last.odometerKm,
          }
        : null,
      nextService: computed.nextDueDate
        ? {
            label: "service_interval",
            dueKm: computed.nextDueKm,
            dueDate: computed.nextDueDate.toISOString().slice(0, 10),
          }
        : null,
      totalCosts,
      currency: displayCurrency,
      status: computed.status,
    };
  });

  return {
    vehicleCount: items.length,
    totalKm: items.reduce((sum, v) => sum + v.currentKm, 0),
    totalCosts: items.reduce((sum, v) => sum + v.totalCosts, 0),
    currency: displayCurrency,
    statusCounts,
    vehicles: items,
  };
}
