export type MissingInfoItem = {
  code: string;
  severity: "info" | "attention";
  text: string;
};

/**
 * Explicit "what we don't know" — unknown ≠ negative / fraudulent.
 */
export function detectMissingInformation(input: {
  hasVin: boolean;
  hasObdMileage: boolean;
  services: Array<{
    type: string;
    title: string;
    verificationStatus: string;
    servedAt: string;
    hasEvidence: boolean;
  }>;
  documents: Array<{ type: string }>;
  hasInsuranceDoc: boolean;
  currentKm: number;
  year: number;
  locale?: string;
}): MissingInfoItem[] {
  const sr = input.locale === "sr";
  const items: MissingInfoItem[] = [];

  if (!input.hasVin) {
    items.push({
      code: "vin_unknown",
      severity: "attention",
      text: sr ? "VIN nije unet — nepoznato" : "VIN not on file — unknown",
    });
  }

  if (!input.hasObdMileage) {
    items.push({
      code: "obd_missing",
      severity: "info",
      text: sr
        ? "Nema OBD očitavanja kilometraže"
        : "No OBD mileage reading available",
    });
  }

  const timing = input.services.some((s) =>
    /timing|kaiš|kais|zupčasti|belt/i.test(`${s.type} ${s.title}`),
  );
  if (!timing && input.currentKm > 90_000) {
    items.push({
      code: "timing_belt_unknown",
      severity: "attention",
      text: sr
        ? "Datum zamene zupčastog kaiša nepoznat"
        : "Timing belt replacement date unknown",
    });
  }

  const unverified = input.services.filter(
    (s) =>
      s.verificationStatus === "owner" ||
      s.verificationStatus === "unverified" ||
      !s.hasEvidence,
  );
  if (unverified.length > 0) {
    items.push({
      code: "services_without_evidence",
      severity: "info",
      text: sr
        ? `${unverified.length} servisnih zapisa bez jake evidencije`
        : `${unverified.length} service record(s) without strong evidence`,
    });
  }

  if (!input.hasInsuranceDoc) {
    items.push({
      code: "insurance_missing",
      severity: "info",
      text: sr
        ? "Podaci o osiguranju nedostaju — nepoznato"
        : "Insurance information missing — unknown",
    });
  }

  if (input.services.length === 0) {
    items.push({
      code: "no_service_history",
      severity: "attention",
      text: sr
        ? "Servisna istorija nije uneta — nepoznato"
        : "Service history not entered — unknown",
    });
  }

  return items;
}
