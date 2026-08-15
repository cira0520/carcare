/**
 * Lightweight "what changed since last service" helper.
 * Only reports facts present in service records — never invents parts/work.
 */

export type ServiceChangeSummary = {
  lastServiceAt: string | null;
  previousServiceAt: string | null;
  recordedTypes: string[];
  recordedTitles: string[];
  note: string;
};

export function summarizeChangesSincePreviousService(
  services: Array<{
    servedAt: string;
    type: string;
    title: string;
  }>,
  locale?: string,
): ServiceChangeSummary {
  const sr = locale?.startsWith("sr");
  const ordered = [...services].sort((a, b) =>
    a.servedAt < b.servedAt ? 1 : -1,
  );
  const last = ordered[0] ?? null;
  const previous = ordered[1] ?? null;

  if (!last) {
    return {
      lastServiceAt: null,
      previousServiceAt: null,
      recordedTypes: [],
      recordedTitles: [],
      note: sr
        ? "Nema servisnih zapisa za poređenje."
        : "No service records to compare.",
    };
  }

  return {
    lastServiceAt: last.servedAt,
    previousServiceAt: previous?.servedAt ?? null,
    recordedTypes: [last.type],
    recordedTitles: [last.title],
    note: previous
      ? sr
        ? `Od ${previous.servedAt} do ${last.servedAt} zabeleženo: ${last.title} (${last.type}). Prikazano je samo ono što postoji u zapisima.`
        : `From ${previous.servedAt} to ${last.servedAt} recorded: ${last.title} (${last.type}). Only data present in records is shown.`
      : sr
        ? `Poslednji zabeleženi servis: ${last.title}. Nema prethodnog zapisa za poređenje.`
        : `Latest recorded service: ${last.title}. No earlier record to compare.`,
  };
}
