import type { PassportState, ServiceRecord, Vehicle } from "../../api/vehicles";

export type VerificationStatus =
  | "workshop_confirmed"
  | "receipt"
  | "owner"
  | "unverified";

export function verificationLabel(status?: string | null) {
  switch (status) {
    case "workshop_confirmed":
      return { label: "Verified", tone: "success" as const };
    case "receipt":
      return { label: "Documented", tone: "accent" as const };
    case "owner":
      return { label: "User added", tone: "muted" as const };
    default:
      return { label: "Unverified", tone: "warning" as const };
  }
}

export function computeHistoryScore(services: ServiceRecord[]) {
  if (services.length === 0) return null;
  let points = 0;
  for (const s of services) {
    const st = (s as ServiceRecord & { verificationStatus?: string })
      .verificationStatus;
    if (st === "workshop_confirmed") points += 25;
    else if (st === "receipt") points += 18;
    else if (st === "owner") points += 10;
    else points += 4;
  }
  return Math.min(100, Math.round(points / Math.max(services.length, 1) + services.length * 4));
}

export function passportCompleteness(
  services: ServiceRecord[],
  passport: PassportState | null,
) {
  let score = 0;
  if (services.length > 0) score += 35;
  if (services.length >= 3) score += 20;
  const verified = services.some(
    (s) =>
      (s as ServiceRecord & { verificationStatus?: string }).verificationStatus ===
      "workshop_confirmed",
  );
  if (verified) score += 20;
  if (passport?.enabled) score += 25;
  return Math.min(100, score);
}

export function passportMissingItems(
  services: ServiceRecord[],
  passport: PassportState | null,
  vehicle?: Pick<Vehicle, "vin"> | null,
) {
  const missing: string[] = [];
  if (services.length === 0) missing.push("Add at least one service record");
  else if (services.length < 3) missing.push("Add more service history (3+ records)");
  const verified = services.some(
    (s) =>
      (s as ServiceRecord & { verificationStatus?: string }).verificationStatus ===
      "workshop_confirmed",
  );
  if (services.length > 0 && !verified) {
    missing.push("Add workshop-verified or receipt-backed records");
  }
  if (!passport?.enabled) missing.push("Publish passport for sharing");
  if (vehicle && !vehicle.vin) missing.push("Add VIN for buyer trust");
  return missing;
}

export type AttentionItem = {
  id: string;
  title: string;
  detail: string;
  tone: "warning" | "accent" | "muted";
};

export function buildAttentionItems(
  vehicle: Vehicle,
  services: ServiceRecord[],
  passport: PassportState | null,
): AttentionItem[] {
  const items: AttentionItem[] = [];
  if (services.length === 0) {
    items.push({
      id: "no-services",
      title: "No service history",
      detail: "Add your first service or scan a receipt.",
      tone: "accent",
    });
  }
  if (!passport?.enabled) {
    items.push({
      id: "no-passport",
      title: "Passport not shared",
      detail: "Enable QR passport when selling or visiting a workshop.",
      tone: "muted",
    });
  }
  if (!vehicle.vin) {
    items.push({
      id: "no-vin",
      title: "VIN missing",
      detail: "Add VIN for stronger buyer trust.",
      tone: "muted",
    });
  }
  const unverified = services.filter(
    (s) =>
      !(s as ServiceRecord & { verificationStatus?: string }).verificationStatus ||
      (s as ServiceRecord & { verificationStatus?: string }).verificationStatus ===
        "unverified",
  );
  if (unverified.length > 0) {
    items.push({
      id: "unverified",
      title: `${unverified.length} unverified record(s)`,
      detail: "Attach receipts or workshop confirmation where possible.",
      tone: "warning",
    });
  }
  return items.slice(0, 4);
}

export function nextMaintenanceHint(services: ServiceRecord[], currentKm: number) {
  if (services.length === 0) {
    return "Add a service record to track upcoming maintenance.";
  }
  const latest = [...services].sort((a, b) =>
    b.servedAt.localeCompare(a.servedAt),
  )[0];
  const lastKm = latest.odometerKm ?? currentKm;
  const delta = currentKm - lastKm;
  if (delta >= 12000) {
    return `Last service ${latest.type.replace(/_/g, " ")} — ${delta.toLocaleString()} km ago. Consider scheduling maintenance.`;
  }
  return `Next check around ${(lastKm + 15000).toLocaleString()} km (estimate from last ${latest.type.replace(/_/g, " ")}).`;
}
