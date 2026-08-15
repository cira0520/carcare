import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  serviceRecords,
  vehicleLinkRequests,
  vehicles,
  workshops,
  workshopServiceRecords,
  workshopVehicles,
  type VehicleLinkRequest,
} from "@/lib/db/schema";

export type LinkRequestForOwner = {
  id: string;
  workshopName: string;
  workshopCity: string | null;
  vehicleId: string;
  vehicleLabel: string;
  plate: string | null;
  createdAt: Date;
};

export type WorkshopLinkState = {
  status: "none" | "pending" | "approved" | "rejected" | "revoked";
  requestId: string | null;
  /** Only set once the owner has approved. */
  linkedVehicleId: string | null;
};

function normalizeVin(vin: string | null | undefined): string | null {
  const value = vin?.trim().toUpperCase();
  return value && value.length >= 11 ? value : null;
}

/**
 * Workshop-side request. Matching is by VIN only, and nothing about the owner
 * is returned — an unapproved request must not become a lookup oracle.
 */
export async function requestVehicleLink(
  workshopId: string,
  workshopVehicleId: string,
): Promise<
  { ok: true; status: "pending" | "approved" } | { ok: false; error: string }
> {
  const db = await getDb();

  const shopVehicleRows = await db
    .select()
    .from(workshopVehicles)
    .where(
      and(
        eq(workshopVehicles.id, workshopVehicleId),
        eq(workshopVehicles.workshopId, workshopId),
      ),
    )
    .limit(1);

  const shopVehicle = shopVehicleRows[0];
  if (!shopVehicle) return { ok: false, error: "not_found" };
  if (shopVehicle.linkedVehicleId) return { ok: true, status: "approved" };

  const vin = normalizeVin(shopVehicle.vin);
  if (!vin) return { ok: false, error: "vin_required" };

  const ownerRows = await db
    .select({ id: vehicles.id })
    .from(vehicles)
    .where(
      and(
        sql`upper(${vehicles.vin}) = ${vin}`,
        isNull(vehicles.archivedAt),
      ),
    )
    .limit(2);

  // Ambiguous or absent matches are reported the same way so the workshop
  // cannot learn whether a VIN exists in the consumer database.
  if (ownerRows.length !== 1) return { ok: false, error: "no_match" };
  const ownerVehicleId = ownerRows[0].id;

  const existing = await db
    .select()
    .from(vehicleLinkRequests)
    .where(
      and(
        eq(vehicleLinkRequests.workshopVehicleId, workshopVehicleId),
        eq(vehicleLinkRequests.vehicleId, ownerVehicleId),
      ),
    )
    .limit(1);

  if (existing[0]) {
    if (existing[0].status === "approved") return { ok: true, status: "approved" };
    await db
      .update(vehicleLinkRequests)
      .set({ status: "pending", respondedAt: null, updatedAt: new Date() })
      .where(eq(vehicleLinkRequests.id, existing[0].id));
    return { ok: true, status: "pending" };
  }

  await db.insert(vehicleLinkRequests).values({
    workshopId,
    workshopVehicleId,
    vehicleId: ownerVehicleId,
    status: "pending",
  });

  return { ok: true, status: "pending" };
}

export async function getWorkshopLinkState(
  workshopId: string,
  workshopVehicleId: string,
): Promise<WorkshopLinkState> {
  const db = await getDb();

  const rows = await db
    .select({
      status: vehicleLinkRequests.status,
      id: vehicleLinkRequests.id,
      linkedVehicleId: workshopVehicles.linkedVehicleId,
    })
    .from(workshopVehicles)
    .leftJoin(
      vehicleLinkRequests,
      eq(vehicleLinkRequests.workshopVehicleId, workshopVehicles.id),
    )
    .where(
      and(
        eq(workshopVehicles.id, workshopVehicleId),
        eq(workshopVehicles.workshopId, workshopId),
      ),
    )
    .orderBy(desc(vehicleLinkRequests.createdAt))
    .limit(1);

  const row = rows[0];
  if (!row) return { status: "none", requestId: null, linkedVehicleId: null };

  return {
    status: (row.status as WorkshopLinkState["status"]) ?? "none",
    requestId: row.id ?? null,
    linkedVehicleId: row.linkedVehicleId ?? null,
  };
}

/** Owner-side inbox of workshops asking to attach service history. */
export async function listPendingLinkRequestsForUser(
  userId: string,
  vehicleId?: string,
): Promise<LinkRequestForOwner[]> {
  const db = await getDb();

  const rows = await db
    .select({
      id: vehicleLinkRequests.id,
      vehicleId: vehicleLinkRequests.vehicleId,
      createdAt: vehicleLinkRequests.createdAt,
      workshopName: workshops.name,
      workshopCity: workshops.city,
      make: vehicles.make,
      model: vehicles.model,
      plate: workshopVehicles.plate,
    })
    .from(vehicleLinkRequests)
    .innerJoin(vehicles, eq(vehicleLinkRequests.vehicleId, vehicles.id))
    .innerJoin(workshops, eq(vehicleLinkRequests.workshopId, workshops.id))
    .innerJoin(
      workshopVehicles,
      eq(vehicleLinkRequests.workshopVehicleId, workshopVehicles.id),
    )
    .where(
      and(
        eq(vehicles.userId, userId),
        eq(vehicleLinkRequests.status, "pending"),
        vehicleId ? eq(vehicleLinkRequests.vehicleId, vehicleId) : undefined,
      ),
    )
    .orderBy(desc(vehicleLinkRequests.createdAt));

  return rows.map(
    (row: {
      id: string;
      vehicleId: string;
      createdAt: Date;
      workshopName: string;
      workshopCity: string | null;
      make: string;
      model: string;
      plate: string | null;
    }) => ({
      id: row.id,
      workshopName: row.workshopName,
      workshopCity: row.workshopCity,
      vehicleId: row.vehicleId,
      vehicleLabel: `${row.make} ${row.model}`,
      plate: row.plate,
      createdAt: row.createdAt,
    }),
  );
}

async function loadOwnedRequest(
  userId: string,
  requestId: string,
): Promise<VehicleLinkRequest | null> {
  const db = await getDb();
  const rows = await db
    .select({ request: vehicleLinkRequests })
    .from(vehicleLinkRequests)
    .innerJoin(vehicles, eq(vehicleLinkRequests.vehicleId, vehicles.id))
    .where(
      and(eq(vehicleLinkRequests.id, requestId), eq(vehicles.userId, userId)),
    )
    .limit(1);

  return rows[0]?.request ?? null;
}

export async function approveVehicleLink(
  userId: string,
  requestId: string,
): Promise<{ ok: boolean; vehicleId?: string }> {
  const request = await loadOwnedRequest(userId, requestId);
  if (!request) return { ok: false };

  const db = await getDb();
  await db
    .update(vehicleLinkRequests)
    .set({ status: "approved", respondedAt: new Date(), updatedAt: new Date() })
    .where(eq(vehicleLinkRequests.id, requestId));

  await db
    .update(workshopVehicles)
    .set({ linkedVehicleId: request.vehicleId, updatedAt: new Date() })
    .where(eq(workshopVehicles.id, request.workshopVehicleId));

  // Bring across history the workshop already recorded for this vehicle.
  await publishWorkshopRecordsForVehicle(request.workshopVehicleId);

  return { ok: true, vehicleId: request.vehicleId };
}

export async function rejectVehicleLink(
  userId: string,
  requestId: string,
): Promise<{ ok: boolean; vehicleId?: string }> {
  const request = await loadOwnedRequest(userId, requestId);
  if (!request) return { ok: false };

  const db = await getDb();
  await db
    .update(vehicleLinkRequests)
    .set({ status: "rejected", respondedAt: new Date(), updatedAt: new Date() })
    .where(eq(vehicleLinkRequests.id, requestId));

  return { ok: true, vehicleId: request.vehicleId };
}

/**
 * Owner withdraws consent. Already-published records stay on the timeline —
 * they are genuine history — but lose their workshop-confirmed status and
 * the workshop can no longer add new ones.
 */
export async function revokeVehicleLink(
  userId: string,
  requestId: string,
): Promise<{ ok: boolean; vehicleId?: string }> {
  const request = await loadOwnedRequest(userId, requestId);
  if (!request) return { ok: false };

  const db = await getDb();
  await db
    .update(vehicleLinkRequests)
    .set({ status: "revoked", respondedAt: new Date(), updatedAt: new Date() })
    .where(eq(vehicleLinkRequests.id, requestId));

  await db
    .update(workshopVehicles)
    .set({ linkedVehicleId: null, updatedAt: new Date() })
    .where(eq(workshopVehicles.id, request.workshopVehicleId));

  return { ok: true, vehicleId: request.vehicleId };
}

function recordTitle(record: {
  workDone: string | null;
  diagnosis: string | null;
}): string {
  const text = record.workDone?.trim() || record.diagnosis?.trim() || "Service";
  return text.length > 160 ? `${text.slice(0, 157)}…` : text;
}

/**
 * Copies a workshop record onto the owner's timeline as workshop-confirmed
 * history. Idempotent: publishedServiceRecordId guards against duplicates.
 */
export async function publishWorkshopRecord(
  workshopServiceRecordId: string,
): Promise<string | null> {
  const db = await getDb();

  const rows = await db
    .select({
      record: workshopServiceRecords,
      linkedVehicleId: workshopVehicles.linkedVehicleId,
      workshopName: workshops.name,
    })
    .from(workshopServiceRecords)
    .innerJoin(
      workshopVehicles,
      eq(workshopServiceRecords.vehicleId, workshopVehicles.id),
    )
    .innerJoin(workshops, eq(workshopServiceRecords.workshopId, workshops.id))
    .where(eq(workshopServiceRecords.id, workshopServiceRecordId))
    .limit(1);

  const row = rows[0];
  if (!row?.linkedVehicleId) return null;
  if (row.record.publishedServiceRecordId) {
    return row.record.publishedServiceRecordId;
  }

  const inserted = await db
    .insert(serviceRecords)
    .values({
      vehicleId: row.linkedVehicleId,
      servedAt: row.record.servedAt,
      odometerKm: row.record.odometerKm,
      type: "repairs",
      title: recordTitle(row.record),
      notes: row.record.diagnosis?.trim() || null,
      workshop: row.workshopName,
      costTotal: row.record.totalCost,
      currency: row.record.currency,
      verificationStatus: "workshop_confirmed",
      verifiedAt: new Date(),
    })
    .returning({ id: serviceRecords.id });

  const publishedId = inserted[0]?.id;
  if (!publishedId) return null;

  await db
    .update(workshopServiceRecords)
    .set({ publishedServiceRecordId: publishedId, updatedAt: new Date() })
    .where(eq(workshopServiceRecords.id, workshopServiceRecordId));

  const { lockAndHashServiceRecord } = await import(
    "@/features/truth-engine/service"
  );
  const linked = await db
    .select({ vin: vehicles.vin })
    .from(vehicles)
    .where(eq(vehicles.id, row.linkedVehicleId))
    .limit(1);
  await lockAndHashServiceRecord({
    vehicleId: row.linkedVehicleId,
    serviceId: publishedId,
    vin: linked[0]?.vin,
  });

  return publishedId;
}

async function publishWorkshopRecordsForVehicle(
  workshopVehicleId: string,
): Promise<void> {
  const db = await getDb();
  const rows = await db
    .select({ id: workshopServiceRecords.id })
    .from(workshopServiceRecords)
    .where(
      and(
        eq(workshopServiceRecords.vehicleId, workshopVehicleId),
        isNull(workshopServiceRecords.publishedServiceRecordId),
        isNull(workshopServiceRecords.archivedAt),
      ),
    );

  for (const row of rows as { id: string }[]) {
    await publishWorkshopRecord(row.id);
  }
}

/** Owner-visible linked workshops for a vehicle. */
export async function listApprovedLinksForVehicle(
  userId: string,
  vehicleId: string,
): Promise<{ id: string; workshopName: string }[]> {
  const db = await getDb();
  const rows = await db
    .select({
      id: vehicleLinkRequests.id,
      workshopName: workshops.name,
    })
    .from(vehicleLinkRequests)
    .innerJoin(vehicles, eq(vehicleLinkRequests.vehicleId, vehicles.id))
    .innerJoin(workshops, eq(vehicleLinkRequests.workshopId, workshops.id))
    .where(
      and(
        eq(vehicles.userId, userId),
        eq(vehicleLinkRequests.vehicleId, vehicleId),
        inArray(vehicleLinkRequests.status, ["approved"]),
      ),
    );

  return rows as { id: string; workshopName: string }[];
}
