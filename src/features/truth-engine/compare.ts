import type { VehicleIntegrityScore } from "./integrity";
import type { VehicleHealthScore } from "./health";

export type CompareVehicleSide = {
  id: string;
  label: string;
  price?: number | null;
  mileageKm: number;
  mileageConfidence: number;
  integrity: VehicleIntegrityScore;
  health: VehicleHealthScore;
  serviceCount: number;
  verifiedCount: number;
  openConflicts: number;
  missingCount: number;
};

export type VehicleComparison = {
  vehicles: CompareVehicleSide[];
  summary: string;
  notes: string[];
};

/**
 * Compare vehicles using Integrity + Health + evidence — not a single number alone.
 */
export function compareVehicles(
  vehicles: CompareVehicleSide[],
  locale?: string,
): VehicleComparison {
  const sr = locale === "sr";
  const notes: string[] = [];

  if (vehicles.length < 2) {
    return {
      vehicles,
      summary: sr
        ? "Dodajte najmanje dva vozila za poređenje."
        : "Add at least two vehicles to compare.",
      notes: [],
    };
  }

  const byIntegrity = [...vehicles].sort(
    (a, b) => b.integrity.totalScore - a.integrity.totalScore,
  );
  const bestDoc = byIntegrity[0];
  const weakest = byIntegrity[byIntegrity.length - 1];

  notes.push(
    sr
      ? `${bestDoc.label}: bolja dokumentacija (integritet ${bestDoc.integrity.totalScore}/100).`
      : `${bestDoc.label}: stronger documentation (integrity ${bestDoc.integrity.totalScore}/100).`,
  );

  if (bestDoc.integrity.totalScore - weakest.integrity.totalScore >= 15) {
    notes.push(
      sr
        ? `${weakest.label} ima znatno slabiju dokumentovanost istorije — to ne znači automatski loše mehaničko stanje.`
        : `${weakest.label} has notably weaker history documentation — that does not automatically mean worse mechanical condition.`,
    );
  }

  const byHealth = [...vehicles].sort(
    (a, b) => b.health.totalScore - a.health.totalScore,
  );
  if (byHealth[0].id !== bestDoc.id) {
    notes.push(
      sr
        ? `Po zdravlju prednjači ${byHealth[0].label} (${byHealth[0].health.totalScore}/100), dok je dokumentacija jača kod ${bestDoc.label}.`
        : `Health appears stronger for ${byHealth[0].label} (${byHealth[0].health.totalScore}/100), while documentation is stronger for ${bestDoc.label}.`,
    );
  }

  for (const v of vehicles) {
    if (v.openConflicts > 0) {
      notes.push(
        sr
          ? `${v.label}: ${v.openConflicts} otvorenih konflikata podataka — preporučena provera.`
          : `${v.label}: ${v.openConflicts} open data conflict(s) — verification recommended.`,
      );
    }
  }

  const summary = sr
    ? `Poređenje zasnovano na dostupnim dokazima. ${bestDoc.label} ima jaču dokumentaciju; mehaničko zdravlje ocenjujte odvojeno.`
    : `Comparison based on available evidence. ${bestDoc.label} has stronger documentation; evaluate mechanical health separately.`;

  return { vehicles, summary, notes };
}
