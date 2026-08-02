import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopVehicles,
  type WorkshopVehicle,
} from "@/lib/db/schema/workshop";
import { writeAudit } from "./workshops";

export type VehicleInput = {
  customerId: string;
  make: string;
  model: string;
  year: number;
  engine?: string | null;
  fuel?: string;
  transmission?: string;
  vin?: string | null;
  plate?: string | null;
  currentKm?: number;
  color?: string | null;
  notes?: string | null;
};

export async function listVehicles(
  workshopId: string,
  customerId?: string,
): Promise<WorkshopVehicle[]> {
  const db = await getDb();
  const conditions = [
    eq(workshopVehicles.workshopId, workshopId),
    isNull(workshopVehicles.archivedAt),
  ];
  if (customerId) {
    conditions.push(eq(workshopVehicles.customerId, customerId));
  }
  return db
    .select()
    .from(workshopVehicles)
    .where(and(...conditions))
    .orderBy(desc(workshopVehicles.createdAt));
}

export async function getVehicle(
  workshopId: string,
  vehicleId: string,
): Promise<WorkshopVehicle | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshopVehicles)
    .where(
      and(
        eq(workshopVehicles.id, vehicleId),
        eq(workshopVehicles.workshopId, workshopId),
        isNull(workshopVehicles.archivedAt),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function createVehicle(
  workshopId: string,
  actorUserId: string,
  input: VehicleInput,
): Promise<WorkshopVehicle> {
  const db = await getDb();
  const rows = await db
    .insert(workshopVehicles)
    .values({
      workshopId,
      customerId: input.customerId,
      make: input.make.trim(),
      model: input.model.trim(),
      year: input.year,
      engine: input.engine?.trim() || null,
      fuel: input.fuel || "petrol",
      transmission: input.transmission || "manual",
      vin: input.vin?.trim() || null,
      plate: input.plate?.trim() || null,
      currentKm: input.currentKm ?? 0,
      color: input.color?.trim() || null,
      notes: input.notes?.trim() || null,
    })
    .returning();
  const row = rows[0];
  if (!row) throw new Error("CREATE_FAILED");
  await writeAudit({
    workshopId,
    actorUserId,
    action: "vehicle.created",
    entityType: "vehicle",
    entityId: row.id,
  });
  return row;
}

export async function updateVehicle(
  workshopId: string,
  vehicleId: string,
  actorUserId: string,
  input: Omit<VehicleInput, "customerId">,
): Promise<void> {
  const db = await getDb();
  await db
    .update(workshopVehicles)
    .set({
      make: input.make.trim(),
      model: input.model.trim(),
      year: input.year,
      engine: input.engine?.trim() || null,
      fuel: input.fuel || "petrol",
      transmission: input.transmission || "manual",
      vin: input.vin?.trim() || null,
      plate: input.plate?.trim() || null,
      currentKm: input.currentKm ?? 0,
      color: input.color?.trim() || null,
      notes: input.notes?.trim() || null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(workshopVehicles.id, vehicleId),
        eq(workshopVehicles.workshopId, workshopId),
      ),
    );
  await writeAudit({
    workshopId,
    actorUserId,
    action: "vehicle.updated",
    entityType: "vehicle",
    entityId: vehicleId,
  });
}
