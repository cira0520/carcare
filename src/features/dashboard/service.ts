import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  serviceRecords,
  vehicleFaults,
  vehicleDocuments,
  vehicles,
  type Vehicle,
} from "@/lib/db/schema";
import { sumExpensesByVehicle } from "@/features/expenses/service";
import { convertAmount, isCurrency } from "@/features/expenses/currency";
import type { CurrencyCode } from "@/lib/db/schema/expenses";
import { toDisplayMediaUrl } from "@/lib/storage/s3";
import { computeVehicleHealthScore } from "@/features/health/score";
import {
  observeServiceIntervalKm,
  predictNextService,
} from "@/features/maintenance/prediction";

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
  healthScore: number | null;
  healthStatus: string;
  activeDtcCount: number;
  passportEnabled: boolean;
};

export type DashboardSummary = {
  vehicleCount: number;
  totalKm: number;
  totalCosts: number;
  currency: string;
  statusCounts: Record<VehicleHealthStatus, number>;
  averageHealthScore: number | null;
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
  locale?: string,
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
      averageHealthScore: null,
      vehicles: [],
    };
  }

  const ids = userVehicles.map((v) => v.id);

  const [allServices, expenseMapBase, faultRows, docCounts] = await Promise.all([
    db
      .select()
      .from(serviceRecords)
      .where(inArray(serviceRecords.vehicleId, ids))
      .orderBy(desc(serviceRecords.servedAt)),
    sumExpensesByVehicle(ids, displayCurrency),
    db
      .select({
        vehicleId: vehicleFaults.vehicleId,
        kind: vehicleFaults.kind,
        status: vehicleFaults.status,
        severity: vehicleFaults.severity,
      })
      .from(vehicleFaults)
      .where(inArray(vehicleFaults.vehicleId, ids)),
    db
      .select({
        vehicleId: vehicleDocuments.vehicleId,
        c: sql<number>`count(*)::int`,
      })
      .from(vehicleDocuments)
      .where(inArray(vehicleDocuments.vehicleId, ids))
      .groupBy(vehicleDocuments.vehicleId),
  ]);

  const expenseMap = expenseMapBase;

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

  const servicesByVehicle = new Map<string, typeof allServices>();
  for (const service of allServices) {
    const list = servicesByVehicle.get(service.vehicleId) ?? [];
    list.push(service);
    servicesByVehicle.set(service.vehicleId, list);
  }

  const docCountMap = new Map(
    docCounts.map((r: { vehicleId: string; c: number }) => [r.vehicleId, r.c]),
  );
  const faultsByVehicle = new Map<
    string,
    Array<{
      vehicleId: string;
      kind: string;
      status: string;
      severity: string | null;
    }>
  >();
  for (const f of faultRows) {
    const list = faultsByVehicle.get(f.vehicleId) ?? [];
    list.push(f);
    faultsByVehicle.set(f.vehicleId, list);
  }

  const statusCounts: Record<VehicleHealthStatus, number> = {
    good: 0,
    due_soon: 0,
    overdue: 0,
    unknown: 0,
  };

  const healthScores: number[] = [];

  const items: VehicleDashboardItem[] = userVehicles.map((vehicle) => {
    const services = servicesByVehicle.get(vehicle.id) ?? [];
    const last = services[0] ?? null;
    const lastDate = last ? new Date(last.servedAt) : null;
    const computed = computeStatus({
      currentKm: vehicle.currentKm,
      lastServiceDate: lastDate,
      lastServiceKm: last?.odometerKm ?? null,
    });
    statusCounts[computed.status] += 1;

    const observed = observeServiceIntervalKm(services);
    const prediction = predictNextService({
      locale,
      currentKm: vehicle.currentKm,
      lastServiceAt: last?.servedAt ?? null,
      lastServiceKm: last?.odometerKm ?? null,
      observedIntervalKm: observed,
    });

    const faults = faultsByVehicle.get(vehicle.id) ?? [];
    const activeDtcs = faults.filter(
      (f: { status: string; kind: string }) =>
        f.status === "active" && f.kind === "dtc",
    ).length;

    const health = computeVehicleHealthScore({
      locale,
      currentKm: vehicle.currentKm,
      year: vehicle.year,
      services: services.map(
        (s: (typeof services)[number]) => ({
          type: s.type,
          title: s.title,
          servedAt: s.servedAt,
          odometerKm: s.odometerKm,
          verificationStatus: s.verificationStatus,
        }),
      ),
      faults: faults.map(
        (f: { kind: string; status: string; severity: string | null }) => ({
          kind: f.kind,
          status: f.status,
          severity: f.severity,
        }),
      ),
      documentsCount: Number(docCountMap.get(vehicle.id) ?? 0),
      reminderAlerts:
        prediction.status === "approaching" || prediction.status === "overdue"
          ? 1
          : 0,
      daysSinceLastService: lastDate
        ? daysBetween(lastDate, new Date())
        : null,
      kmSinceLastService:
        last?.odometerKm != null
          ? Math.max(0, vehicle.currentKm - last.odometerKm)
          : null,
    });

    if (health.total != null) healthScores.push(health.total);

    const totalCosts = expenseMap.get(vehicle.id) ?? 0;
    const nextDueKm =
      prediction.estimatedDueKm ?? computed.nextDueKm;
    const nextDueDate =
      prediction.estimatedDueDate ??
      (computed.nextDueDate
        ? computed.nextDueDate.toISOString().slice(0, 10)
        : null);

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
      nextService: nextDueDate
        ? {
            label: "service_interval",
            dueKm: nextDueKm,
            dueDate: nextDueDate,
          }
        : null,
      totalCosts,
      currency: displayCurrency,
      status: computed.status,
      healthScore: health.total,
      healthStatus: health.status,
      activeDtcCount: activeDtcs,
      passportEnabled: Boolean(vehicle.passportEnabled),
    };
  });

  return {
    vehicleCount: items.length,
    totalKm: items.reduce((sum, v) => sum + v.currentKm, 0),
    totalCosts: items.reduce((sum, v) => sum + v.totalCosts, 0),
    currency: displayCurrency,
    statusCounts,
    averageHealthScore:
      healthScores.length > 0
        ? Math.round(
            healthScores.reduce((a, b) => a + b, 0) / healthScores.length,
          )
        : null,
    vehicles: items,
  };
}
