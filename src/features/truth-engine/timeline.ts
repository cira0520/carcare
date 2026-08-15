import type { TruthSource } from "@/lib/db/constants/truth-engine";
import { confidenceForSource, mapServiceVerification } from "./rules";
import type { MileageObservation } from "./mileage";

export type TimelineEvent = {
  id: string;
  date: string;
  kind:
    | "vehicle_created"
    | "mileage"
    | "service"
    | "dtc"
    | "document"
    | "workshop_verified"
    | "transfer"
    | "other";
  title: string;
  subtitle?: string;
  mileageKm?: number | null;
  source: TruthSource;
  verificationStatus: string;
  confidence: number;
  evidenceCount: number;
};

export function buildVehicleTimeline(input: {
  createdAt: Date | string;
  year: number;
  make: string;
  model: string;
  observations: MileageObservation[];
  services: Array<{
    id: string;
    servedAt: string;
    type: string;
    title: string;
    odometerKm: number | null;
    verificationStatus: string;
    workshop: string | null;
    attachmentCount: number;
  }>;
  faults: Array<{
    id: string;
    detectedAt: string | null;
    code: string | null;
    title: string;
    kind: string;
    status: string;
  }>;
  documents: Array<{
    id: string;
    type: string;
    title: string | null;
    createdAt: Date | string;
  }>;
}): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  const created =
    input.createdAt instanceof Date
      ? input.createdAt.toISOString().slice(0, 10)
      : String(input.createdAt).slice(0, 10);

  events.push({
    id: "created",
    date: created,
    kind: "vehicle_created",
    title: `${input.make} ${input.model}`,
    subtitle: `Record created · model year ${input.year}`,
    source: "SYSTEM",
    verificationStatus: "SUPPORTED",
    confidence: 50,
    evidenceCount: 0,
  });

  for (const s of input.services) {
    const mapped = mapServiceVerification(s.verificationStatus);
    const conf = confidenceForSource(mapped.source, {
      hasDocument: s.attachmentCount > 0,
    });
    events.push({
      id: `service:${s.id}`,
      date: s.servedAt,
      kind:
        mapped.verificationStatus === "VERIFIED"
          ? "workshop_verified"
          : "service",
      title: s.title,
      subtitle: s.workshop || s.type,
      mileageKm: s.odometerKm,
      source: mapped.source,
      verificationStatus: mapped.verificationStatus,
      confidence: conf.confidence,
      evidenceCount: s.attachmentCount,
    });
  }

  for (const o of input.observations) {
    if (o.id.startsWith("svc:")) continue; // already as service
    events.push({
      id: `mileage:${o.id}`,
      date: o.date,
      kind: "mileage",
      title: `${o.mileageKm.toLocaleString()} km`,
      subtitle: o.label || o.source,
      mileageKm: o.mileageKm,
      source: o.source,
      verificationStatus: o.verificationStatus,
      confidence: o.confidence || confidenceForSource(o.source).confidence,
      evidenceCount: o.evidenceCount ?? 0,
    });
  }

  for (const f of input.faults) {
    if (!f.detectedAt) continue;
    events.push({
      id: `fault:${f.id}`,
      date: f.detectedAt,
      kind: "dtc",
      title: f.code ? `${f.code} · ${f.title}` : f.title,
      subtitle: `${f.kind} · ${f.status}`,
      source: "USER",
      verificationStatus: "USER_REPORTED",
      confidence: 40,
      evidenceCount: 0,
    });
  }

  for (const d of input.documents) {
    const date =
      d.createdAt instanceof Date
        ? d.createdAt.toISOString().slice(0, 10)
        : String(d.createdAt).slice(0, 10);
    events.push({
      id: `doc:${d.id}`,
      date,
      kind: "document",
      title: d.title || d.type,
      subtitle: d.type,
      source: "DOCUMENT",
      verificationStatus: "SUPPORTED",
      confidence: 70,
      evidenceCount: 1,
    });
  }

  return events.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
