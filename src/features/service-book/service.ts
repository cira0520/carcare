import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  serviceAttachments,
  serviceParts,
  serviceRecords,
  vehicles,
  type ServiceAttachment,
  type ServicePart,
  type ServiceRecord,
} from "@/lib/db/schema";
import { getVehicleForUser } from "@/features/vehicles/service";
import { deleteServiceUpload } from "./uploads";
import {
  defaultTitleForType,
  type ServiceInput,
} from "./validators";
import {
  resolveVerificationStatus,
} from "./verification";
import type { VerificationStatus } from "@/lib/db/schema/service-records";

export type ServiceWithDetails = ServiceRecord & {
  parts: ServicePart[];
  attachments: ServiceAttachment[];
};

function emptyToNull(value?: string | null) {
  const v = value?.trim();
  return v ? v : null;
}

export async function listServicesForVehicle(
  userId: string,
  vehicleId: string,
): Promise<ServiceWithDetails[]> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return [];

  const db = await getDb();
  const records: ServiceRecord[] = await db
    .select()
    .from(serviceRecords)
    .where(eq(serviceRecords.vehicleId, vehicleId))
    .orderBy(desc(serviceRecords.servedAt), desc(serviceRecords.createdAt));

  if (records.length === 0) return [];

  const ids = records.map((r) => r.id);

  const allParts: ServicePart[] = await db
    .select()
    .from(serviceParts)
    .where(inArray(serviceParts.serviceRecordId, ids))
    .orderBy(asc(serviceParts.name));

  const allAttachments: ServiceAttachment[] = await db
    .select()
    .from(serviceAttachments)
    .where(inArray(serviceAttachments.serviceRecordId, ids))
    .orderBy(asc(serviceAttachments.createdAt));

  return records.map((record) => ({
    ...record,
    parts: allParts.filter((p) => p.serviceRecordId === record.id),
    attachments: allAttachments.filter((a) => a.serviceRecordId === record.id),
  }));
}

export async function getServiceForUser(
  userId: string,
  serviceId: string,
): Promise<ServiceWithDetails | null> {
  const db = await getDb();
  const rows = await db
    .select({
      service: serviceRecords,
      vehicleUserId: vehicles.userId,
    })
    .from(serviceRecords)
    .innerJoin(vehicles, eq(serviceRecords.vehicleId, vehicles.id))
    .where(eq(serviceRecords.id, serviceId))
    .limit(1);

  const row = rows[0];
  if (!row || row.vehicleUserId !== userId) return null;

  const parts = await db
    .select()
    .from(serviceParts)
    .where(eq(serviceParts.serviceRecordId, serviceId));
  const attachments = await db
    .select()
    .from(serviceAttachments)
    .where(eq(serviceAttachments.serviceRecordId, serviceId));

  return {
    ...row.service,
    parts,
    attachments,
  };
}

type AttachmentInput = {
  kind: "image" | "pdf";
  url: string;
  fileName: string;
  mime: string;
  sizeBytes: number;
};

export async function createServiceRecord(
  userId: string,
  vehicleId: string,
  input: ServiceInput,
  files: AttachmentInput[] = [],
): Promise<ServiceRecord> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const db = await getDb();
  const title = defaultTitleForType(input.type);
  const hasReceipt = files.some((f) => f.kind === "pdf");
  const verificationStatus = resolveVerificationStatus({
    preferred: input.verificationStatus,
    hasReceipt,
  });

  const inserted = await db
    .insert(serviceRecords)
    .values({
      vehicleId,
      servedAt: input.servedAt,
      odometerKm: input.odometerKm,
      type: input.type,
      title,
      notes: emptyToNull(input.notes),
      workshop: emptyToNull(input.workshop),
      costTotal:
        input.costTotal != null && !Number.isNaN(input.costTotal)
          ? String(input.costTotal)
          : null,
      currency: input.currency || "EUR",
      verificationStatus,
      verifiedAt:
        verificationStatus === "workshop_confirmed" ? new Date() : null,
    })
    .returning();

  const record = inserted[0];
  if (!record) throw new Error("CREATE_FAILED");

  if (input.parts.length > 0) {
    await db.insert(serviceParts).values(
      input.parts.map((part) => ({
        serviceRecordId: record.id,
        name: part.name,
        partNumber: emptyToNull(part.partNumber),
        quantity: String(part.quantity ?? 1),
        unitCost:
          part.unitCost != null && !Number.isNaN(part.unitCost)
            ? String(part.unitCost)
            : null,
      })),
    );
  }

  if (files.length > 0) {
    await db.insert(serviceAttachments).values(
      files.map((file) => ({
        serviceRecordId: record.id,
        kind: file.kind,
        url: file.url,
        fileName: file.fileName,
        mime: file.mime,
        sizeBytes: file.sizeBytes,
      })),
    );
  }

  if (input.odometerKm > vehicle.currentKm) {
    await db
      .update(vehicles)
      .set({ currentKm: input.odometerKm, updatedAt: new Date() })
      .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)));
  }

  if (verificationStatus === "workshop_confirmed") {
    const { lockAndHashServiceRecord } = await import(
      "@/features/truth-engine/service"
    );
    await lockAndHashServiceRecord({
      vehicleId,
      serviceId: record.id,
      actorUserId: userId,
      vin: vehicle.vin,
    });
    const refreshed = await getServiceForUser(userId, record.id);
    if (refreshed) return refreshed;
  }

  return record;
}

export async function updateServiceRecord(
  userId: string,
  serviceId: string,
  input: ServiceInput,
  newFiles: AttachmentInput[] = [],
): Promise<ServiceRecord | null> {
  const existing = await getServiceForUser(userId, serviceId);
  if (!existing) return null;

  // Verified / locked records must not be silently overwritten.
  if (existing.lockedAt || existing.verificationStatus === "workshop_confirmed") {
    const { appendTruthAuditEvent } = await import(
      "@/features/truth-engine/audit"
    );
    const { getDb: getTruthDb } = await import("@/lib/db/client");
    const { truthCorrectionRequests } = await import("@/lib/db/schema");
    const tdb = await getTruthDb();
    await tdb.insert(truthCorrectionRequests).values({
      vehicleId: existing.vehicleId,
      entityType: "service_record",
      entityId: existing.id,
      previousValue: {
        servedAt: existing.servedAt,
        odometerKm: existing.odometerKm,
        title: existing.title,
        verificationStatus: existing.verificationStatus,
      },
      proposedValue: {
        servedAt: input.servedAt,
        odometerKm: input.odometerKm,
        type: input.type,
        workshop: input.workshop,
        notes: input.notes,
      },
      reason: "Owner requested correction of verified service record",
      status: "pending",
      requestedBy: userId,
    });
    await appendTruthAuditEvent({
      vehicleId: existing.vehicleId,
      eventType: "CORRECTION_REQUESTED",
      entityType: "service_record",
      entityId: existing.id,
      actorUserId: userId,
      previousValue: {
        servedAt: existing.servedAt,
        odometerKm: existing.odometerKm,
      },
      newValue: {
        servedAt: input.servedAt,
        odometerKm: input.odometerKm,
      },
      reason: "Verified record correction requested — original not overwritten",
    });
    // Allow attaching new evidence files without rewriting core fields
    if (newFiles.length > 0) {
      const db = await getDb();
      await db.insert(serviceAttachments).values(
        newFiles.map((file) => ({
          serviceRecordId: serviceId,
          kind: file.kind,
          url: file.url,
          fileName: file.fileName,
          mime: file.mime,
          sizeBytes: file.sizeBytes,
        })),
      );
      await appendTruthAuditEvent({
        vehicleId: existing.vehicleId,
        eventType: "EVIDENCE_ATTACHED",
        entityType: "service_record",
        entityId: existing.id,
        actorUserId: userId,
      });
    }
    return existing;
  }

  const db = await getDb();
  const title = defaultTitleForType(input.type);

  const willHaveReceipt =
    existing.attachments.some((a) => a.kind === "pdf") ||
    newFiles.some((f) => f.kind === "pdf");

  const verificationStatus = resolveVerificationStatus({
    preferred: input.verificationStatus,
    hasReceipt: willHaveReceipt,
  });

  const updated = await db
    .update(serviceRecords)
    .set({
      servedAt: input.servedAt,
      odometerKm: input.odometerKm,
      type: input.type,
      title,
      notes: emptyToNull(input.notes),
      workshop: emptyToNull(input.workshop),
      costTotal:
        input.costTotal != null && !Number.isNaN(input.costTotal)
          ? String(input.costTotal)
          : null,
      currency: input.currency || "EUR",
      verificationStatus,
      verifiedAt:
        verificationStatus === "workshop_confirmed"
          ? existing.verifiedAt ?? new Date()
          : null,
      updatedAt: new Date(),
    })
    .where(eq(serviceRecords.id, serviceId))
    .returning();

  const record = updated[0];
  if (!record) return null;

  await db
    .delete(serviceParts)
    .where(eq(serviceParts.serviceRecordId, serviceId));

  if (input.parts.length > 0) {
    await db.insert(serviceParts).values(
      input.parts.map((part) => ({
        serviceRecordId: serviceId,
        name: part.name,
        partNumber: emptyToNull(part.partNumber),
        quantity: String(part.quantity ?? 1),
        unitCost:
          part.unitCost != null && !Number.isNaN(part.unitCost)
            ? String(part.unitCost)
            : null,
      })),
    );
  }

  if (newFiles.length > 0) {
    await db.insert(serviceAttachments).values(
      newFiles.map((file) => ({
        serviceRecordId: serviceId,
        kind: file.kind,
        url: file.url,
        fileName: file.fileName,
        mime: file.mime,
        sizeBytes: file.sizeBytes,
      })),
    );
  }

  const vehicle = await getVehicleForUser(userId, existing.vehicleId);
  if (vehicle && input.odometerKm > vehicle.currentKm) {
    await db
      .update(vehicles)
      .set({ currentKm: input.odometerKm, updatedAt: new Date() })
      .where(
        and(eq(vehicles.id, existing.vehicleId), eq(vehicles.userId, userId)),
      );
  }

  if (verificationStatus === "workshop_confirmed") {
    const { lockAndHashServiceRecord } = await import(
      "@/features/truth-engine/service"
    );
    await lockAndHashServiceRecord({
      vehicleId: existing.vehicleId,
      serviceId,
      actorUserId: userId,
      vin: vehicle?.vin,
    });
    return (await getServiceForUser(userId, serviceId)) ?? record;
  }

  return record;
}

export async function deleteServiceRecord(
  userId: string,
  serviceId: string,
): Promise<boolean> {
  const existing = await getServiceForUser(userId, serviceId);
  if (!existing) return false;

  for (const file of existing.attachments) {
    await deleteServiceUpload(file.url);
  }

  const db = await getDb();
  await db.delete(serviceRecords).where(eq(serviceRecords.id, serviceId));
  return true;
}

export async function setServiceVerification(
  userId: string,
  serviceId: string,
  status: VerificationStatus,
): Promise<ServiceRecord | null> {
  const existing = await getServiceForUser(userId, serviceId);
  if (!existing) return null;

  const hasReceipt = existing.attachments.some((a) => a.kind === "pdf");
  const verificationStatus = resolveVerificationStatus({
    preferred: status,
    hasReceipt: status === "workshop_confirmed" ? false : hasReceipt,
  });

  // When explicitly confirming workshop, force green
  const finalStatus =
    status === "workshop_confirmed" ? "workshop_confirmed" : verificationStatus;

  const db = await getDb();
  const updated = await db
    .update(serviceRecords)
    .set({
      verificationStatus: finalStatus,
      verifiedAt: finalStatus === "workshop_confirmed" ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(serviceRecords.id, serviceId))
    .returning();

  const record = updated[0];
  if (!record) return null;

  if (finalStatus === "workshop_confirmed") {
    const vehicle = await getVehicleForUser(userId, existing.vehicleId);
    const { lockAndHashServiceRecord } = await import(
      "@/features/truth-engine/service"
    );
    await lockAndHashServiceRecord({
      vehicleId: existing.vehicleId,
      serviceId,
      actorUserId: userId,
      vin: vehicle?.vin,
    });
    return (await getServiceForUser(userId, serviceId)) ?? record;
  }

  return record;
}
