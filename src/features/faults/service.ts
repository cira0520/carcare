import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  vehicleFaults,
  type VehicleFault,
} from "@/lib/db/schema/vehicle-faults";
import { getVehicleForUser } from "@/features/vehicles/service";
import type { FaultInput } from "./validators";

export async function listFaultsForVehicle(
  userId: string,
  vehicleId: string,
  opts?: { activeOnly?: boolean },
): Promise<VehicleFault[]> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return [];

  const db = await getDb();
  const conditions = [eq(vehicleFaults.vehicleId, vehicleId)];
  if (opts?.activeOnly) {
    conditions.push(eq(vehicleFaults.status, "active"));
  }

  return db
    .select()
    .from(vehicleFaults)
    .where(and(...conditions))
    .orderBy(desc(vehicleFaults.detectedAt), desc(vehicleFaults.createdAt));
}

export async function createFault(
  userId: string,
  input: FaultInput,
): Promise<VehicleFault> {
  const vehicle = await getVehicleForUser(userId, input.vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const db = await getDb();
  const title =
    input.kind === "dtc" && input.code
      ? input.title || `DTC ${input.code}`
      : input.title;

  const rows = await db
    .insert(vehicleFaults)
    .values({
      vehicleId: input.vehicleId,
      kind: input.kind,
      code: input.code,
      title,
      description: input.description,
      status: input.status ?? "active",
      severity: input.severity,
      detectedAt: input.detectedAt,
      note: input.note,
    })
    .returning();

  return rows[0];
}

export async function resolveFault(
  userId: string,
  faultId: string,
): Promise<void> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(vehicleFaults)
    .where(eq(vehicleFaults.id, faultId))
    .limit(1);
  const fault = rows[0];
  if (!fault) throw new Error("FAULT_NOT_FOUND");

  const vehicle = await getVehicleForUser(userId, fault.vehicleId);
  if (!vehicle) throw new Error("FAULT_NOT_FOUND");

  await db
    .update(vehicleFaults)
    .set({
      status: "resolved",
      resolvedAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date(),
    })
    .where(eq(vehicleFaults.id, faultId));
}

export async function deleteFault(
  userId: string,
  faultId: string,
): Promise<void> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(vehicleFaults)
    .where(eq(vehicleFaults.id, faultId))
    .limit(1);
  const fault = rows[0];
  if (!fault) throw new Error("FAULT_NOT_FOUND");

  const vehicle = await getVehicleForUser(userId, fault.vehicleId);
  if (!vehicle) throw new Error("FAULT_NOT_FOUND");

  await db.delete(vehicleFaults).where(eq(vehicleFaults.id, faultId));
}
