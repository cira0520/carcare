export type DuplicateCandidate = {
  aId: string;
  bId: string;
  fingerprint: string;
  reason: string;
};

/**
 * Flag possible duplicate service records — never auto-delete.
 */
export function detectDuplicateServices(
  services: Array<{
    id: string;
    servedAt: string;
    odometerKm: number | null;
    type: string;
    workshop: string | null;
    title: string;
  }>,
): DuplicateCandidate[] {
  const out: DuplicateCandidate[] = [];
  for (let i = 0; i < services.length; i++) {
    for (let j = i + 1; j < services.length; j++) {
      const a = services[i];
      const b = services[j];
      if (a.servedAt !== b.servedAt) continue;
      if (a.type !== b.type) continue;
      const kmMatch =
        a.odometerKm != null &&
        b.odometerKm != null &&
        a.odometerKm === b.odometerKm;
      const shopMatch =
        (a.workshop || "").trim().toLowerCase() ===
        (b.workshop || "").trim().toLowerCase();
      if (kmMatch || shopMatch) {
        const key = [a.id, b.id].sort().join(":");
        out.push({
          aId: a.id,
          bId: b.id,
          fingerprint: `dup:${key}`,
          reason:
            "Possible duplicate service record (same date / type / mileage or workshop). Review recommended — do not auto-delete.",
        });
      }
    }
  }
  return out;
}
