import { getVehicleForUser } from "@/features/vehicles/service";
import { listServicesForVehicle } from "@/features/service-book/service";
import { listDocumentsForVehicle } from "@/features/documents/service";
import { listFaultsForVehicle } from "@/features/faults/service";
import { listRemindersForVehicle } from "@/features/maintenance/service";
import { getVehicleHealthScore } from "@/features/health/service";
import {
  observeServiceIntervalKm,
  predictNextService,
  type MaintenancePrediction,
} from "@/features/maintenance/prediction";
import { getVehicleCostAnalytics, type VehicleCostAnalytics } from "@/features/analytics/vehicle-cost";
import { computeHistoryTrust } from "@/features/service-book/verification";
import type { VehicleHealthScore } from "@/features/health/score";
import type { Vehicle } from "@/lib/db/schema";
import type { CurrencyCode } from "@/lib/db/schema/expenses";

export type VehiclePassportHub = {
  vehicle: Vehicle;
  health: VehicleHealthScore;
  prediction: MaintenancePrediction;
  costs: VehicleCostAnalytics;
  trustPercent: number;
  counts: {
    services: number;
    documents: number;
    activeFaults: number;
    activeDtcs: number;
    remindersDue: number;
  };
  recentServices: Array<{
    id: string;
    title: string;
    type: string;
    servedAt: string;
    odometerKm: number | null;
  }>;
  activeFaults: Array<{
    id: string;
    kind: string;
    code: string | null;
    title: string;
    severity: string | null;
  }>;
  provenance: {
    health: "SYSTEM";
    prediction: "SYSTEM";
    costs: "USER_RECORDS";
    services: "USER" | "MIXED";
  };
};

export async function getVehiclePassportHub(
  userId: string,
  vehicleId: string,
  options?: { locale?: string; currency?: CurrencyCode },
): Promise<VehiclePassportHub | null> {
  const locale = options?.locale;
  const currency = options?.currency ?? "EUR";
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return null;

  const [services, documents, faults, reminders, health, costs] =
    await Promise.all([
      listServicesForVehicle(userId, vehicleId),
      listDocumentsForVehicle(userId, vehicleId),
      listFaultsForVehicle(userId, vehicleId),
      listRemindersForVehicle(userId, vehicleId),
      getVehicleHealthScore(userId, vehicleId, locale),
      getVehicleCostAnalytics(userId, vehicleId, currency, locale),
    ]);

  if (!health || !costs) return null;

  const last = services[0] ?? null;
  const observed = observeServiceIntervalKm(services);
  const prediction = predictNextService({
    locale,
    currentKm: vehicle.currentKm,
    lastServiceAt: last?.servedAt ?? null,
    lastServiceKm: last?.odometerKm ?? null,
    observedIntervalKm: observed,
  });

  const activeFaults = faults.filter((f) => f.status === "active");
  const trust = computeHistoryTrust(services.map((s) => s.verificationStatus));
  const hasVerified = services.some((s) =>
    ["verified", "workshop_verified"].includes(s.verificationStatus),
  );

  return {
    vehicle,
    health,
    prediction,
    costs,
    trustPercent: trust.score,
    counts: {
      services: services.length,
      documents: documents.length,
      activeFaults: activeFaults.length,
      activeDtcs: activeFaults.filter((f) => f.kind === "dtc").length,
      remindersDue: reminders.filter(
        (r) =>
          r.status === "active" &&
          (r.urgency === "due_soon" || r.urgency === "overdue"),
      ).length,
    },
    recentServices: services.slice(0, 5).map((s) => ({
      id: s.id,
      title: s.title,
      type: s.type,
      servedAt: s.servedAt,
      odometerKm: s.odometerKm,
    })),
    activeFaults: activeFaults.slice(0, 8).map((f) => ({
      id: f.id,
      kind: f.kind,
      code: f.code,
      title: f.title,
      severity: f.severity,
    })),
    provenance: {
      health: "SYSTEM",
      prediction: "SYSTEM",
      costs: "USER_RECORDS",
      services: hasVerified ? "MIXED" : "USER",
    },
  };
}
