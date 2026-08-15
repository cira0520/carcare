import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  fuelLogs,
  serviceAttachments,
  serviceRecords,
  vehicleConflicts,
  vehicleDocuments,
  vehicleFaults,
  vehicleIntegrityScores,
  vehicles,
  type FuelLog,
  type ServiceAttachment,
  type ServiceRecord,
  type Vehicle,
  type VehicleDocument,
  type VehicleFault,
} from "@/lib/db/schema";
import { getVehicleForUser } from "@/features/vehicles/service";
import { computeEvidenceScore } from "./evidence";
import { computeMileageIntegrity, type MileageObservation } from "./mileage";
import { computeVehicleIntegrityScore } from "./integrity";
import { computeVehicleHealthScore } from "./health";
import { buildMileageObservations } from "./observations";
import { buildVehicleTimeline } from "./timeline";
import { detectMissingInformation } from "./missing";
import { detectDuplicateServices } from "./duplicates";
import { analyzeAnomalies } from "./anomalies";
import { assessPurchase } from "./purchase";
import {
  generateInspectionChecklist,
  generateSellerQuestions,
} from "./seller-questions";
import { confidenceForSource, mapServiceVerification } from "./rules";
import { hashServiceRecord, verifyServiceRecordHash } from "./hash";
import { appendTruthAuditEvent } from "./audit";

export type WhatWeKnowItem = {
  key: string;
  label: string;
  value: string;
  status: string;
  confidence: number;
  source: string;
  badge: "verified" | "supported" | "user_reported" | "estimated" | "conflicted" | "unknown";
};

export type VehicleTruthSnapshot = {
  vehicleId: string;
  integrity: ReturnType<typeof computeVehicleIntegrityScore>;
  health: ReturnType<typeof computeVehicleHealthScore>;
  mileage: ReturnType<typeof computeMileageIntegrity>;
  observations: MileageObservation[];
  timeline: ReturnType<typeof buildVehicleTimeline>;
  whatWeKnow: WhatWeKnowItem[];
  missing: ReturnType<typeof detectMissingInformation>;
  conflicts: ReturnType<typeof computeMileageIntegrity>["conflicts"];
  anomalies: ReturnType<typeof analyzeAnomalies>;
  duplicates: ReturnType<typeof detectDuplicateServices>;
  purchase: ReturnType<typeof assessPurchase>;
  sellerQuestions: string[];
  inspectionChecklist: ReturnType<typeof generateInspectionChecklist>;
  services: Array<{
    id: string;
    title: string;
    servedAt: string;
    evidenceScore: ReturnType<typeof computeEvidenceScore>;
    verificationStatus: string;
    locked: boolean;
    hashValid: boolean | null;
  }>;
  carcareVerified: {
    eligible: boolean;
    integrity: number;
    evidenceAvg: number;
    verifiedRecords: number;
    sources: number;
    lastComputedAt: string;
    meaning: string;
  };
};

async function loadTruthInputs(vehicleId: string) {
  const db = await getDb();
  const vehicleRows: Vehicle[] = await db
    .select()
    .from(vehicles)
    .where(eq(vehicles.id, vehicleId))
    .limit(1);
  const vehicle = vehicleRows[0];
  if (!vehicle) return null;

  const services: ServiceRecord[] = await db
    .select()
    .from(serviceRecords)
    .where(eq(serviceRecords.vehicleId, vehicleId))
    .orderBy(desc(serviceRecords.servedAt));

  const serviceIds = services.map((s: ServiceRecord) => s.id);
  const { inArray } = await import("drizzle-orm");
  const attachmentsForVehicle: ServiceAttachment[] =
    serviceIds.length === 0
      ? []
      : await db
          .select()
          .from(serviceAttachments)
          .where(inArray(serviceAttachments.serviceRecordId, serviceIds));

  const fuels: FuelLog[] = await db
    .select()
    .from(fuelLogs)
    .where(eq(fuelLogs.vehicleId, vehicleId));

  const documents: VehicleDocument[] = await db
    .select()
    .from(vehicleDocuments)
    .where(eq(vehicleDocuments.vehicleId, vehicleId));

  const faults: VehicleFault[] = await db
    .select()
    .from(vehicleFaults)
    .where(eq(vehicleFaults.vehicleId, vehicleId));

  return {
    vehicle,
    services,
    attachmentsForVehicle,
    fuels,
    documents,
    faults,
  };
}

function badgeForStatus(
  status: string,
): WhatWeKnowItem["badge"] {
  switch (status) {
    case "VERIFIED":
      return "verified";
    case "SUPPORTED":
      return "supported";
    case "ESTIMATED":
      return "estimated";
    case "CONFLICTED":
      return "conflicted";
    case "USER_REPORTED":
      return "user_reported";
    default:
      return "unknown";
  }
}

export async function buildVehicleTruthSnapshot(
  vehicleId: string,
  locale = "en",
): Promise<VehicleTruthSnapshot | null> {
  const data = await loadTruthInputs(vehicleId);
  if (!data) return null;

  const { vehicle, services, attachmentsForVehicle, fuels, documents, faults } =
    data;

  const serviceViews = services.map((s) => {
    const atts = attachmentsForVehicle.filter((a) => a.serviceRecordId === s.id);
    const evidenceScore = computeEvidenceScore({
      verificationStatus: s.verificationStatus,
      hasPdfAttachment: atts.some((a) => a.kind === "pdf"),
      hasImageAttachment: atts.some((a) => a.kind === "image"),
      hasParts: false,
      workshopName: Boolean(s.workshop),
      odometerKm: s.odometerKm,
    });
    const hashInput = {
      vin: vehicle.vin,
      servedAt: s.servedAt,
      odometerKm: s.odometerKm,
      type: s.type,
      title: s.title,
      workshop: s.workshop,
      verificationStatus: s.verificationStatus,
      verifiedAtIso: s.verifiedAt?.toISOString() ?? null,
    };
    const hashValid =
      s.contentHash != null
        ? verifyServiceRecordHash(hashInput, s.contentHash)
        : null;

    return {
      record: s,
      attachmentCount: atts.length,
      evidenceScore,
      locked: Boolean(s.lockedAt),
      hashValid,
    };
  });

  let observations = buildMileageObservations(vehicle.id, {
    vehicleCurrentKm: vehicle.currentKm,
    vehicleUpdatedAt: vehicle.updatedAt,
    vin: vehicle.vin,
    services: serviceViews.map((s) => ({
      id: s.record.id,
      servedAt: s.record.servedAt,
      odometerKm: s.record.odometerKm,
      type: s.record.type,
      title: s.record.title,
      verificationStatus: s.record.verificationStatus,
      attachmentCount: s.attachmentCount,
    })),
    fuelLogs: fuels.map((f) => ({
      id: f.id,
      filledAt: f.filledAt,
      odometerKm: f.odometerKm,
    })),
  });

  observations = observations.map((o) => {
    const conf = confidenceForSource(o.source, {
      hasDocument: (o.evidenceCount ?? 0) > 0,
    });
    return {
      ...o,
      confidence: o.confidence || conf.confidence,
      verificationStatus: o.verificationStatus || conf.verificationStatus,
    };
  });

  const mileage = computeMileageIntegrity(observations);
  const duplicates = detectDuplicateServices(
    services.map((s) => ({
      id: s.id,
      servedAt: s.servedAt,
      odometerKm: s.odometerKm,
      type: s.type,
      workshop: s.workshop,
      title: s.title,
    })),
  );

  const integrity = computeVehicleIntegrityScore({
    mileage,
    services: serviceViews.map((s) => ({
      verificationStatus: s.record.verificationStatus,
      evidence: s.evidenceScore,
      servedAt: s.record.servedAt,
    })),
    documentsCount: documents.length,
    hasVin: Boolean(vehicle.vin?.trim()),
    faultCount: faults.length,
    vehicleAgeYears: Math.max(0, new Date().getFullYear() - vehicle.year),
    locale,
  });

  const health = computeVehicleHealthScore({
    services: services.map((s) => ({
      type: s.type,
      title: s.title,
      servedAt: s.servedAt,
    })),
    activeFaults: faults
      .filter((f) => f.status === "active")
      .map((f) => ({ kind: f.kind, severity: f.severity })),
    currentKm: vehicle.currentKm,
    year: vehicle.year,
    locale,
  });

  const missing = detectMissingInformation({
    hasVin: Boolean(vehicle.vin?.trim()),
    hasObdMileage: observations.some((o) => o.source === "OBD"),
    services: serviceViews.map((s) => ({
      type: s.record.type,
      title: s.record.title,
      verificationStatus: s.record.verificationStatus,
      servedAt: s.record.servedAt,
      hasEvidence: s.attachmentCount > 0 || s.evidenceScore.score >= 70,
    })),
    documents: documents.map((d) => ({ type: d.type })),
    hasInsuranceDoc: documents.some((d) =>
      /insurance|osiguran/i.test(d.type + (d.title || "")),
    ),
    currentKm: vehicle.currentKm,
    year: vehicle.year,
    locale,
  });

  const anomalies = analyzeAnomalies({
    conflicts: mileage.conflicts,
    duplicates,
    vin: vehicle.vin,
    services: services.map((s) => ({ servedAt: s.servedAt })),
    vehicleYear: vehicle.year,
  });

  const purchase = assessPurchase({
    integrity,
    health,
    missing,
    anomalies,
    locale,
  });

  const sellerQuestions = generateSellerQuestions({
    missing,
    conflicts: mileage.conflicts,
    locale,
  });

  const inspectionChecklist = generateInspectionChecklist({
    missing,
    hasActiveDtc: faults.some((f) => f.status === "active" && f.kind === "dtc"),
    currentKm: vehicle.currentKm,
    locale,
  });

  const timeline = buildVehicleTimeline({
    createdAt: vehicle.createdAt,
    year: vehicle.year,
    make: vehicle.make,
    model: vehicle.model,
    observations,
    services: serviceViews.map((s) => ({
      id: s.record.id,
      servedAt: s.record.servedAt,
      type: s.record.type,
      title: s.record.title,
      odometerKm: s.record.odometerKm,
      verificationStatus: s.record.verificationStatus,
      workshop: s.record.workshop,
      attachmentCount: s.attachmentCount,
    })),
    faults: faults.map((f) => ({
      id: f.id,
      detectedAt: f.detectedAt,
      code: f.code,
      title: f.title,
      kind: f.kind,
      status: f.status,
    })),
    documents: documents.map((d) => ({
      id: d.id,
      type: d.type,
      title: d.title,
      createdAt: d.createdAt,
    })),
  });

  const trusted = mileage.trustedCurrent;
  const lastService = services[0];
  const activeDtc = faults.find(
    (f) => f.status === "active" && f.kind === "dtc",
  );

  const whatWeKnow: WhatWeKnowItem[] = [];
  if (trusted) {
    const conflicted = mileage.decreases > 0;
    whatWeKnow.push({
      key: "mileage",
      label: locale === "sr" ? "Kilometraža" : "Mileage",
      value: `${trusted.mileageKm.toLocaleString(locale)} km`,
      status: conflicted ? "CONFLICTED" : trusted.status,
      confidence: trusted.confidence,
      source: trusted.sources.join(" + "),
      badge: conflicted ? "conflicted" : badgeForStatus(trusted.status),
    });
  }

  if (lastService) {
    const mapped = mapServiceVerification(lastService.verificationStatus);
    whatWeKnow.push({
      key: "last_service",
      label: locale === "sr" ? "Poslednji servis" : "Last service",
      value: `${lastService.servedAt} · ${lastService.title}`,
      status: mapped.verificationStatus,
      confidence: confidenceForSource(mapped.source, {
        hasDocument: attachmentsForVehicle.some(
          (a) => a.serviceRecordId === lastService.id,
        ),
      }).confidence,
      source: mapped.source,
      badge: badgeForStatus(mapped.verificationStatus),
    });
  }

  if (activeDtc) {
    whatWeKnow.push({
      key: "dtc",
      label: "DTC",
      value: activeDtc.code
        ? `${activeDtc.code} · ${activeDtc.title}`
        : activeDtc.title,
      status: "USER_REPORTED",
      confidence: 40,
      source: "USER",
      badge: "user_reported",
    });
  }

  if (vehicle.vin) {
    whatWeKnow.push({
      key: "vin",
      label: "VIN",
      value: vehicle.vin,
      status: "SUPPORTED",
      confidence: 70,
      source: "USER",
      badge: "supported",
    });
  }

  const evidenceAvg =
    serviceViews.length === 0
      ? 0
      : Math.round(
          serviceViews.reduce((s, x) => s + x.evidenceScore.score, 0) /
            serviceViews.length,
        );

  const carcareVerified = {
    eligible:
      integrity.totalScore >= 80 &&
      integrity.verifiedServiceCount >= 1 &&
      mileage.decreases === 0,
    integrity: integrity.totalScore,
    evidenceAvg,
    verifiedRecords: integrity.verifiedServiceCount,
    sources: mileage.independentSources,
    lastComputedAt: new Date().toISOString(),
    meaning:
      locale === "sr"
        ? "CarCare Verified znači da je integritet dostupnih zapisa proveren prema sistemu verifikacije — ne garantuje da je vozilo mehanički ispravno ili bez rizika."
        : "CarCare Verified means CarCare checked the integrity of available records under its verification system — it does not guarantee the vehicle is mechanically sound or risk-free.",
  };

  return {
    vehicleId,
    integrity,
    health,
    mileage,
    observations,
    timeline,
    whatWeKnow,
    missing,
    conflicts: mileage.conflicts,
    anomalies,
    duplicates,
    purchase,
    sellerQuestions,
    inspectionChecklist,
    services: serviceViews.map((s) => ({
      id: s.record.id,
      title: s.record.title,
      servedAt: s.record.servedAt,
      evidenceScore: s.evidenceScore,
      verificationStatus: s.record.verificationStatus,
      locked: s.locked,
      hashValid: s.hashValid,
    })),
    carcareVerified,
  };
}

export async function getVehicleTruthForUser(
  userId: string,
  vehicleId: string,
  locale = "en",
): Promise<VehicleTruthSnapshot | null> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return null;
  return buildVehicleTruthSnapshot(vehicleId, locale);
}

/** Persist integrity cache + open conflicts (idempotent by fingerprint). */
export async function refreshVehicleTruthCache(
  vehicleId: string,
  locale = "en",
): Promise<VehicleTruthSnapshot | null> {
  const snap = await buildVehicleTruthSnapshot(vehicleId, locale);
  if (!snap) return null;

  const db = await getDb();
  const existing = await db
    .select()
    .from(vehicleIntegrityScores)
    .where(eq(vehicleIntegrityScores.vehicleId, vehicleId))
    .limit(1);

  const payload = {
    totalScore: snap.integrity.totalScore,
    mileageScore: snap.integrity.components.mileage,
    serviceEvidenceScore: snap.integrity.components.serviceEvidence,
    documentationScore: snap.integrity.components.documentation,
    sourceDiversityScore: snap.integrity.components.sourceDiversity,
    timelineScore: snap.integrity.components.timeline,
    consistencyScore: snap.integrity.components.consistency,
    workshopScore: snap.integrity.components.workshop,
    vinScore: snap.integrity.components.vin,
    dtcCompletenessScore: snap.integrity.components.dtcCompleteness,
    level: snap.integrity.level,
    reasonsJson: snap.integrity.reasons,
    componentsJson: snap.integrity.components,
    computedAt: new Date(),
  };

  if (existing[0]) {
    await db
      .update(vehicleIntegrityScores)
      .set(payload)
      .where(eq(vehicleIntegrityScores.vehicleId, vehicleId));
  } else {
    await db.insert(vehicleIntegrityScores).values({
      vehicleId,
      ...payload,
    });
  }

  for (const c of snap.conflicts) {
    await db
      .insert(vehicleConflicts)
      .values({
        vehicleId,
        type: c.type,
        severity: c.severity,
        title: c.title,
        description: c.description,
        fingerprint: c.fingerprint,
        metadata: c.metadata ?? {},
        resolution: "open",
      })
      .onConflictDoNothing({
        target: [vehicleConflicts.vehicleId, vehicleConflicts.fingerprint],
      });
  }

  return snap;
}

export async function lockAndHashServiceRecord(input: {
  vehicleId: string;
  serviceId: string;
  actorUserId?: string | null;
  vin?: string | null;
}) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(serviceRecords)
    .where(eq(serviceRecords.id, input.serviceId))
    .limit(1);
  const record = rows[0];
  if (!record || record.vehicleId !== input.vehicleId) return null;
  if (record.verificationStatus !== "workshop_confirmed") return record;

  const contentHash = hashServiceRecord({
    vin: input.vin,
    servedAt: record.servedAt,
    odometerKm: record.odometerKm,
    type: record.type,
    title: record.title,
    workshop: record.workshop,
    verificationStatus: record.verificationStatus,
    verifiedAtIso: record.verifiedAt?.toISOString() ?? new Date().toISOString(),
  });

  const updated = await db
    .update(serviceRecords)
    .set({
      contentHash,
      lockedAt: record.lockedAt ?? new Date(),
      verifiedAt: record.verifiedAt ?? new Date(),
      updatedAt: new Date(),
    })
    .where(eq(serviceRecords.id, input.serviceId))
    .returning();

  await appendTruthAuditEvent({
    vehicleId: input.vehicleId,
    eventType: "WORKSHOP_VERIFIED",
    entityType: "service_record",
    entityId: input.serviceId,
    actorUserId: input.actorUserId,
    newValue: {
      verificationStatus: "workshop_confirmed",
      contentHash,
    },
    contentHash,
  });

  await appendTruthAuditEvent({
    vehicleId: input.vehicleId,
    eventType: "RECORD_LOCKED",
    entityType: "service_record",
    entityId: input.serviceId,
    actorUserId: input.actorUserId,
    contentHash,
  });

  return updated[0] ?? null;
}

export async function resolveVehicleConflict(input: {
  userId: string;
  conflictId: string;
  resolution: "reviewed" | "resolved" | "ignored";
  note?: string;
}) {
  const db = await getDb();
  const rows = await db
    .select({
      conflict: vehicleConflicts,
      ownerId: vehicles.userId,
    })
    .from(vehicleConflicts)
    .innerJoin(vehicles, eq(vehicleConflicts.vehicleId, vehicles.id))
    .where(eq(vehicleConflicts.id, input.conflictId))
    .limit(1);

  const row = rows[0];
  if (!row || row.ownerId !== input.userId) return null;

  const updated = await db
    .update(vehicleConflicts)
    .set({
      resolution: input.resolution,
      resolutionNote: input.note ?? null,
      resolvedBy: input.userId,
      resolvedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(vehicleConflicts.id, input.conflictId))
    .returning();

  await appendTruthAuditEvent({
    vehicleId: row.conflict.vehicleId,
    eventType: "STATUS_CHANGED",
    entityType: "vehicle_conflict",
    entityId: input.conflictId,
    actorUserId: input.userId,
    previousValue: { resolution: row.conflict.resolution },
    newValue: { resolution: input.resolution, note: input.note },
    reason: input.note,
  });

  return updated[0] ?? null;
}

export async function listOpenConflictsForVehicle(vehicleId: string) {
  const db = await getDb();
  return db
    .select()
    .from(vehicleConflicts)
    .where(
      and(
        eq(vehicleConflicts.vehicleId, vehicleId),
        eq(vehicleConflicts.resolution, "open"),
      ),
    )
    .orderBy(desc(vehicleConflicts.createdAt));
}

/** Structured facts for AI — never invent service/mileage history. */
export function buildAiTruthContext(snap: VehicleTruthSnapshot): string {
  const lines = [
    "VEHICLE TRUTH ENGINE (structured facts — do not invent missing history)",
    `IntegrityScore=${snap.integrity.totalScore}/100 level=${snap.integrity.level} (trustworthiness of data — NOT mechanical health)`,
    `HealthScore=${snap.health.totalScore}/100 level=${snap.health.level} (separate from integrity)`,
    `MileageIntegrity=${snap.mileage.score}/100 monotonic=${snap.mileage.monotonic} decreases=${snap.mileage.decreases}`,
    snap.mileage.trustedCurrent
      ? `TrustedMileage=${snap.mileage.trustedCurrent.mileageKm} km confidence=${snap.mileage.trustedCurrent.confidence}% sources=${snap.mileage.trustedCurrent.sources.join(",")}`
      : "TrustedMileage=unknown",
    `VerifiedServices=${snap.integrity.verifiedServiceCount}`,
    `OpenConflicts=${snap.conflicts.length}`,
    `MissingInfo=${snap.missing.length}`,
    "",
    "WHAT WE KNOW:",
    ...snap.whatWeKnow.map(
      (w) =>
        `- ${w.label}: ${w.value} | status=${w.status} | confidence=${w.confidence} | source=${w.source}`,
    ),
    "",
    "WHAT WE DON'T KNOW (unknown ≠ fraud):",
    ...(snap.missing.length
      ? snap.missing.map((m) => `- ${m.code}: ${m.text}`)
      : ["- (none listed)"]),
    "",
    "DATA CONFLICTS (use non-accusatory language):",
    ...(snap.conflicts.length
      ? snap.conflicts.map((c) => `- ${c.type}: ${c.title} — ${c.description}`)
      : ["- (none)"]),
    "",
    "AI SAFETY RULES:",
    "- Say 'Based on available records...'",
    "- Do not fabricate mileage, services, workshop verification, or certainty",
    "- Do not accuse sellers of fraud",
    "- Prefer: potential inconsistency / requires verification / estimated",
  ];
  return lines.join("\n");
}
