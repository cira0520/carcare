import type { Vehicle } from "@/lib/db/schema";

export type ScoreReason = {
  type: "plus" | "minus";
  text: string;
  weight?: number;
};

export type ScoreInput = {
  vehicle: Pick<Vehicle, "make" | "model" | "year" | "currentKm" | "engine">;
  services: Array<{
    type: string;
    title: string;
    servedAt: string;
    odometerKm: number | null;
    verificationStatus: string;
  }>;
  faults: Array<{
    kind: string;
    code: string | null;
    title: string;
    status: string;
    severity: string | null;
  }>;
  documentsCount: number;
  ownersCount: number;
  accidentReported: boolean;
  locale?: string;
};

export type ComputedVehicleScore = {
  totalScore: number;
  maintenanceScore: number;
  historyScore: number;
  mileageScore: number;
  dtcScore: number;
  ownershipScore: number;
  reasons: ScoreReason[];
  serviceHistorySummary: string;
};

function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function ageYears(year: number) {
  return Math.max(0, new Date().getFullYear() - year);
}

/**
 * Deterministic Vehicle Score 0–100 for verified marketplace trust.
 */
export function computeVehicleScore(input: ScoreInput): ComputedVehicleScore {
  const sr = input.locale === "sr";
  const reasons: ScoreReason[] = [];
  const services = [...input.services].sort((a, b) =>
    a.servedAt < b.servedAt ? 1 : -1,
  );
  const activeFaults = input.faults.filter((f) => f.status === "active");
  const activeDtcs = activeFaults.filter((f) => f.kind === "dtc");

  // History completeness (0–100)
  let historyScore = 20;
  if (services.length >= 3) {
    historyScore += 25;
    reasons.push({
      type: "plus",
      text: sr ? "Kompletna istorija servisa" : "Complete service history",
      weight: 25,
    });
  } else if (services.length > 0) {
    historyScore += 10;
    reasons.push({
      type: "plus",
      text: sr ? "Delimična istorija servisa" : "Partial service history",
      weight: 10,
    });
  } else {
    reasons.push({
      type: "minus",
      text: sr ? "Nema unetih servisnih zapisa" : "No service records logged",
      weight: 20,
    });
  }
  if (input.documentsCount >= 2) {
    historyScore += 15;
    reasons.push({
      type: "plus",
      text: sr ? "Priloženi dokumenti / računi" : "Supporting documents / invoices",
      weight: 15,
    });
  }
  const verified = services.filter((s) =>
    ["workshop_confirmed", "receipt", "verified", "workshop_verified"].includes(
      s.verificationStatus,
    ),
  ).length;
  if (verified > 0) {
    historyScore += Math.min(25, verified * 8);
    reasons.push({
      type: "plus",
      text: sr
        ? `${verified} verifikovanih servisnih zapisa`
        : `${verified} verified service records`,
      weight: verified * 8,
    });
  }
  historyScore = clamp(historyScore);

  // Maintenance regularity
  let maintenanceScore = 35;
  const oilish = services.filter((s) =>
    /oil|ulje|service|servis/i.test(`${s.type} ${s.title}`),
  );
  if (oilish.length >= 2) {
    maintenanceScore += 25;
    reasons.push({
      type: "plus",
      text: sr ? "Redovne zamene ulja" : "Regular oil changes",
      weight: 25,
    });
  } else if (oilish.length === 1) {
    maintenanceScore += 10;
  } else if (services.length > 0) {
    reasons.push({
      type: "minus",
      text: sr
        ? "Nedostaju jasni zapisi o zameni ulja"
        : "Missing clear oil-change records",
      weight: 15,
    });
    maintenanceScore -= 10;
  }

  const brakes = services.some((s) =>
    /brake|kočnic|kocnic|pads|discs/i.test(`${s.type} ${s.title}`),
  );
  if (brakes) {
    maintenanceScore += 15;
    reasons.push({
      type: "plus",
      text: sr ? "Zabeležena zamena / servis kočnica" : "Recorded brake service",
      weight: 15,
    });
  }

  const gearbox = services.some((s) =>
    /gear|menjač|menjac|transmission|dsg|powershift/i.test(
      `${s.type} ${s.title}`,
    ),
  );
  if (!gearbox && input.vehicle.currentKm > 120_000) {
    maintenanceScore -= 12;
    reasons.push({
      type: "minus",
      text: sr
        ? "Nedostaje zapis o servisu menjača"
        : "Missing gearbox service record",
      weight: 12,
    });
  } else if (gearbox) {
    maintenanceScore += 10;
    reasons.push({
      type: "plus",
      text: sr ? "Servis menjača zabeležen" : "Gearbox service recorded",
      weight: 10,
    });
  }
  maintenanceScore = clamp(maintenanceScore);

  // Mileage consistency
  let mileageScore = 70;
  const withKm = services
    .map((s) => s.odometerKm)
    .filter((k): k is number => typeof k === "number" && k >= 0);
  let inconsistent = false;
  for (let i = 1; i < withKm.length; i++) {
    if (withKm[i]! > withKm[i - 1]!) {
      inconsistent = true;
      break;
    }
  }
  if (withKm.length >= 2 && !inconsistent) {
    mileageScore += 20;
    reasons.push({
      type: "plus",
      text: sr
        ? "Dosledna kilometraža kroz servise"
        : "Consistent mileage across services",
      weight: 20,
    });
  } else if (inconsistent) {
    mileageScore -= 35;
    reasons.push({
      type: "minus",
      text: sr
        ? "Nekonzistentna kilometraža u zapisima"
        : "Inconsistent mileage in records",
      weight: 35,
    });
  }
  const expectedMax =
    ageYears(input.vehicle.year) * 25_000 + 40_000;
  if (input.vehicle.currentKm > expectedMax * 1.6) {
    mileageScore -= 15;
    reasons.push({
      type: "minus",
      text: sr
        ? "Kilometraža iznad tipičnog proseka za starost"
        : "Mileage above typical average for age",
      weight: 15,
    });
  }
  mileageScore = clamp(mileageScore);

  // DTC / faults
  let dtcScore = 85;
  if (activeDtcs.length === 0 && activeFaults.length === 0) {
    dtcScore = 95;
    reasons.push({
      type: "plus",
      text: sr ? "Nema aktivnih DTC / kvarova" : "No active DTCs / faults",
      weight: 10,
    });
  } else {
    dtcScore -= activeDtcs.length * 12 + (activeFaults.length - activeDtcs.length) * 8;
    reasons.push({
      type: "minus",
      text: sr
        ? `${activeFaults.length} aktivnih problema (uklj. DTC)`
        : `${activeFaults.length} active issues (incl. DTC)`,
      weight: 12,
    });
    const high = activeFaults.filter((f) => f.severity === "high").length;
    if (high) {
      dtcScore -= high * 10;
      reasons.push({
        type: "minus",
        text: sr
          ? `${high} problema visoke hitnosti`
          : `${high} high-urgency issues`,
        weight: 10,
      });
    }
  }
  dtcScore = clamp(dtcScore);

  // Ownership / accidents
  let ownershipScore = 80;
  if (input.ownersCount <= 1) {
    ownershipScore += 15;
    reasons.push({
      type: "plus",
      text: sr ? "Jedan vlasnik" : "Single owner",
      weight: 15,
    });
  } else if (input.ownersCount === 2) {
    ownershipScore += 5;
  } else {
    ownershipScore -= Math.min(30, (input.ownersCount - 2) * 10);
    reasons.push({
      type: "minus",
      text: sr
        ? `Više vlasnika (${input.ownersCount})`
        : `Multiple owners (${input.ownersCount})`,
      weight: 10,
    });
  }
  if (input.accidentReported) {
    ownershipScore -= 25;
    reasons.push({
      type: "minus",
      text: sr ? "Prijavljena šteta / udes" : "Reported accident / damage",
      weight: 25,
    });
  }
  ownershipScore = clamp(ownershipScore);

  const totalScore = clamp(
    historyScore * 0.25 +
      maintenanceScore * 0.25 +
      mileageScore * 0.2 +
      dtcScore * 0.2 +
      ownershipScore * 0.1,
  );

  const recent = services.slice(0, 5);
  const serviceHistorySummary =
    recent.length === 0
      ? sr
        ? "Nema zabeleženih servisa."
        : "No service records on file."
      : recent
          .map(
            (s) =>
              `• ${s.servedAt.slice(0, 10)} — ${s.title}${
                s.odometerKm != null ? ` (${s.odometerKm} km)` : ""
              }`,
          )
          .join("\n");

  return {
    totalScore,
    maintenanceScore,
    historyScore,
    mileageScore,
    dtcScore,
    ownershipScore,
    reasons: reasons.slice(0, 12),
    serviceHistorySummary,
  };
}
