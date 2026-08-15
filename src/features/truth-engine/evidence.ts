import { clamp, mapServiceVerification } from "./rules";

export type ServiceEvidenceInput = {
  verificationStatus: string;
  hasPdfAttachment: boolean;
  hasImageAttachment: boolean;
  hasParts: boolean;
  workshopName: boolean;
  odometerKm: number | null;
};

/**
 * Evidence Score 0–100 for a single service record.
 * User-only entries score low; workshop + invoice score high.
 */
export function computeEvidenceScore(input: ServiceEvidenceInput): {
  score: number;
  label: "strong" | "moderate" | "weak" | "none";
  factors: string[];
} {
  const factors: string[] = [];
  let score = 20;
  const mapped = mapServiceVerification(input.verificationStatus);

  if (mapped.verificationStatus === "VERIFIED") {
    score += 45;
    factors.push("workshop_verified");
  } else if (mapped.verificationStatus === "SUPPORTED") {
    score += 30;
    factors.push("document_supported");
  } else if (mapped.verificationStatus === "USER_REPORTED") {
    score += 10;
    factors.push("user_reported");
  }

  if (input.hasPdfAttachment) {
    score += 15;
    factors.push("invoice_or_pdf");
  }
  if (input.hasImageAttachment) {
    score += 5;
    factors.push("photo");
  }
  if (input.hasParts) {
    score += 5;
    factors.push("parts_listed");
  }
  if (input.workshopName) {
    score += 5;
    factors.push("workshop_named");
  }
  if (input.odometerKm != null) {
    score += 5;
    factors.push("mileage_recorded");
  }

  const final = clamp(score);
  let label: "strong" | "moderate" | "weak" | "none" = "weak";
  if (final >= 80) label = "strong";
  else if (final >= 55) label = "moderate";
  else if (final < 25) label = "none";

  return { score: final, label, factors };
}
