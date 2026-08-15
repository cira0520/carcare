import { listServicesForVehicle } from "@/features/service-book/service";
import { listDocumentsForVehicle } from "@/features/documents/service";
import { listFaultsForVehicle } from "@/features/faults/service";
import { listRemindersForVehicle } from "@/features/maintenance/service";
import { getVehicleForUser } from "@/features/vehicles/service";
import {
  computeVehicleHealthScore,
  type VehicleHealthScore,
} from "./score";

function daysBetween(a: Date, b: Date) {
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export async function getVehicleHealthScore(
  userId: string,
  vehicleId: string,
  locale?: string,
): Promise<VehicleHealthScore | null> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return null;

  const [services, documents, faults, reminders] = await Promise.all([
    listServicesForVehicle(userId, vehicleId),
    listDocumentsForVehicle(userId, vehicleId),
    listFaultsForVehicle(userId, vehicleId),
    listRemindersForVehicle(userId, vehicleId),
  ]);

  const last = services[0] ?? null;
  const lastDate = last ? new Date(last.servedAt) : null;
  const daysSinceLastService = lastDate
    ? daysBetween(lastDate, new Date())
    : null;
  const kmSinceLastService =
    last?.odometerKm != null
      ? Math.max(0, vehicle.currentKm - last.odometerKm)
      : null;

  const reminderAlerts = reminders.filter(
    (r) => r.status === "active" && (r.urgency === "due_soon" || r.urgency === "overdue"),
  ).length;

  return computeVehicleHealthScore({
    locale,
    currentKm: vehicle.currentKm,
    year: vehicle.year,
    services: services.map((s) => ({
      type: s.type,
      title: s.title,
      servedAt: s.servedAt,
      odometerKm: s.odometerKm,
      verificationStatus: s.verificationStatus,
    })),
    faults: faults.map((f) => ({
      kind: f.kind,
      status: f.status,
      severity: f.severity,
    })),
    documentsCount: documents.length,
    reminderAlerts,
    daysSinceLastService,
    kmSinceLastService,
  });
}
