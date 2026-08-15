import { randomBytes } from "crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { passportTransfers, vehicles } from "@/lib/db/schema";
import { getVehicleForUser } from "@/features/vehicles/service";
import { appendTruthAuditEvent } from "./audit";

const TRANSFER_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function createTransferToken() {
  return randomBytes(24).toString("base64url");
}

/**
 * Initiate passport transfer. Vehicle history stays on the vehicle.
 * Previous owner PII (email, notes, billing) must NOT transfer.
 */
export async function initiatePassportTransfer(input: {
  userId: string;
  vehicleId: string;
  includeDocumentIds?: string[];
}) {
  const vehicle = await getVehicleForUser(input.userId, input.vehicleId);
  if (!vehicle) return { error: "VEHICLE_NOT_FOUND" as const };

  const db = await getDb();
  const token = createTransferToken();
  const expiresAt = new Date(Date.now() + TRANSFER_TTL_MS);

  const rows = await db
    .insert(passportTransfers)
    .values({
      vehicleId: vehicle.id,
      fromUserId: input.userId,
      transferToken: token,
      status: "pending",
      includeDocumentIds: input.includeDocumentIds ?? [],
      expiresAt,
    })
    .returning();

  await appendTruthAuditEvent({
    vehicleId: vehicle.id,
    eventType: "TRANSFER_INITIATED",
    entityType: "passport_transfer",
    entityId: rows[0]?.id,
    actorUserId: input.userId,
    newValue: { expiresAt: expiresAt.toISOString() },
  });

  return { transfer: rows[0], token };
}

export async function cancelPassportTransfer(
  userId: string,
  transferId: string,
) {
  const db = await getDb();
  const updated = await db
    .update(passportTransfers)
    .set({
      status: "cancelled",
      cancelledAt: new Date(),
    })
    .where(
      and(
        eq(passportTransfers.id, transferId),
        eq(passportTransfers.fromUserId, userId),
        eq(passportTransfers.status, "pending"),
      ),
    )
    .returning();

  if (updated[0]) {
    await appendTruthAuditEvent({
      vehicleId: updated[0].vehicleId,
      eventType: "TRANSFER_CANCELLED",
      entityType: "passport_transfer",
      entityId: updated[0].id,
      actorUserId: userId,
    });
  }
  return updated[0] ?? null;
}

/**
 * Accept transfer: reassign vehicle.userId only.
 * Does not copy previous owner account/billing/private notes.
 */
export async function acceptPassportTransfer(input: {
  token: string;
  toUserId: string;
}) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(passportTransfers)
    .where(eq(passportTransfers.transferToken, input.token))
    .limit(1);

  const transfer = rows[0];
  if (!transfer) return { error: "NOT_FOUND" as const };
  if (transfer.status !== "pending") return { error: "NOT_PENDING" as const };
  if (transfer.expiresAt.getTime() < Date.now()) {
    await db
      .update(passportTransfers)
      .set({ status: "expired" })
      .where(eq(passportTransfers.id, transfer.id));
    return { error: "EXPIRED" as const };
  }
  if (transfer.fromUserId === input.toUserId) {
    return { error: "SAME_USER" as const };
  }

  await db
    .update(vehicles)
    .set({
      userId: input.toUserId,
      passportEnabled: false,
      updatedAt: new Date(),
    })
    .where(eq(vehicles.id, transfer.vehicleId));

  await db
    .update(passportTransfers)
    .set({
      status: "accepted",
      toUserId: input.toUserId,
      acceptedAt: new Date(),
    })
    .where(eq(passportTransfers.id, transfer.id));

  await appendTruthAuditEvent({
    vehicleId: transfer.vehicleId,
    eventType: "TRANSFER_ACCEPTED",
    entityType: "passport_transfer",
    entityId: transfer.id,
    actorUserId: input.toUserId,
    newValue: {
      fromUserId: transfer.fromUserId,
      toUserId: input.toUserId,
      note: "Vehicle ownership reassigned. Previous owner PII not transferred.",
    },
  });

  return { ok: true as const, vehicleId: transfer.vehicleId };
}
