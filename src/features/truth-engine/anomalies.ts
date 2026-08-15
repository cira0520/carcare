import type { DetectedConflict } from "./mileage";
import type { DuplicateCandidate } from "./duplicates";

export type AnomalyFinding = {
  code: string;
  severity: "low" | "medium" | "high";
  title: string;
  description: string;
  /** Always non-accusatory language. */
  guidance: string;
};

/**
 * Anomaly analysis — never accuse fraud.
 */
export function analyzeAnomalies(input: {
  conflicts: DetectedConflict[];
  duplicates: DuplicateCandidate[];
  vin: string | null;
  services: Array<{ servedAt: string }>;
  vehicleYear: number;
}): AnomalyFinding[] {
  const findings: AnomalyFinding[] = [];

  for (const c of input.conflicts) {
    findings.push({
      code: c.type,
      severity: c.severity,
      title: c.title,
      description: c.description,
      guidance: "Requires verification. Possible explanations may exist.",
    });
  }

  for (const d of input.duplicates) {
    findings.push({
      code: "possible_duplicate",
      severity: "low",
      title: "Possible duplicate record",
      description: d.reason,
      guidance: "Review and keep or merge manually — do not auto-delete.",
    });
  }

  const future = input.services.filter((s) => s.servedAt > new Date().toISOString().slice(0, 10));
  if (future.length > 0) {
    findings.push({
      code: "impossible_date",
      severity: "medium",
      title: "Data anomaly: future service date",
      description: `${future.length} service record(s) dated in the future.`,
      guidance: "Verification recommended — possible data entry error.",
    });
  }

  const beforeYear = input.services.filter(
    (s) => s.servedAt.slice(0, 4) < String(input.vehicleYear),
  );
  if (beforeYear.length > 0) {
    findings.push({
      code: "impossible_timeline",
      severity: "medium",
      title: "Possible timeline inconsistency",
      description:
        "A service date appears before the vehicle model year. This may be a typo.",
      guidance: "Further verification recommended.",
    });
  }

  if (input.vin && !/^[A-HJ-NPR-Z0-9]{11,17}$/i.test(input.vin.trim())) {
    findings.push({
      code: "vin_format",
      severity: "low",
      title: "VIN format needs verification",
      description: "Stored VIN does not match the expected format.",
      guidance: "Confirm VIN against registration documents.",
    });
  }

  return findings;
}
