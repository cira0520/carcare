import type { TruthSource } from "@/lib/db/constants/truth-engine";
import { mapServiceVerification } from "./rules";
import type { MileageObservation } from "./mileage";

export type ObservationSourceRow = {
  vehicleCurrentKm: number;
  vehicleUpdatedAt: Date | string | null;
  vin: string | null;
  services: Array<{
    id: string;
    servedAt: string;
    odometerKm: number | null;
    type: string;
    title: string;
    verificationStatus: string;
    attachmentCount: number;
  }>;
  fuelLogs: Array<{
    id: string;
    filledAt: string;
    odometerKm: number;
  }>;
};

/**
 * Build mileage observations from existing CarCare data (no invented history).
 */
export function buildMileageObservations(
  vehicleId: string,
  input: ObservationSourceRow,
): MileageObservation[] {
  const out: MileageObservation[] = [];

  const currentDate =
    input.vehicleUpdatedAt instanceof Date
      ? input.vehicleUpdatedAt.toISOString().slice(0, 10)
      : typeof input.vehicleUpdatedAt === "string"
        ? input.vehicleUpdatedAt.slice(0, 10)
        : new Date().toISOString().slice(0, 10);

  if (input.vehicleCurrentKm > 0) {
    out.push({
      id: `veh-current:${vehicleId}`,
      date: currentDate,
      mileageKm: input.vehicleCurrentKm,
      source: "USER" as TruthSource,
      verificationStatus: "USER_REPORTED",
      confidence: 40,
      label: "current",
      evidenceCount: 0,
    });
  }

  for (const s of input.services) {
    if (s.odometerKm == null) continue;
    const mapped = mapServiceVerification(s.verificationStatus);
    out.push({
      id: `svc:${s.id}`,
      date: s.servedAt,
      mileageKm: s.odometerKm,
      source: mapped.source,
      verificationStatus: mapped.verificationStatus,
      confidence: 0, // filled by confidence engine below by caller if needed
      label: s.type,
      serviceRecordId: s.id,
      evidenceCount: s.attachmentCount,
    });
  }

  for (const f of input.fuelLogs) {
    out.push({
      id: `fuel:${f.id}`,
      date: f.filledAt,
      mileageKm: f.odometerKm,
      source: "USER",
      verificationStatus: "USER_REPORTED",
      confidence: 35,
      label: "fuel",
      evidenceCount: 0,
    });
  }

  return out;
}
