import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { vehicles, type Vehicle } from "@/lib/db/schema";
import { toDisplayMediaUrl } from "@/lib/storage/s3";
import { deleteVehiclePhoto } from "./photo";
import type { VehicleInput } from "./validators";
import { assertCanCreateVehicle } from "@/features/billing/entitlements";

function normalizeOptional(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function withDisplayPhoto(vehicle: Vehicle): Vehicle {
  return {
    ...vehicle,
    photoUrl: toDisplayMediaUrl(vehicle.photoUrl),
  };
}

export async function listVehiclesForUser(userId: string): Promise<Vehicle[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.userId, userId), isNull(vehicles.archivedAt)))
    .orderBy(desc(vehicles.createdAt));
  return rows.map(withDisplayPhoto);
}

export async function getVehicleForUser(
  userId: string,
  vehicleId: string,
): Promise<Vehicle | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(vehicles)
    .where(
      and(
        eq(vehicles.id, vehicleId),
        eq(vehicles.userId, userId),
        isNull(vehicles.archivedAt),
      ),
    )
    .limit(1);
  return rows[0] ? withDisplayPhoto(rows[0]) : null;
}

export async function createVehicle(
  userId: string,
  input: VehicleInput,
  photoUrl?: string | null,
): Promise<Vehicle> {
  await assertCanCreateVehicle(userId);

  const db = await getDb();
  const rows = await db
    .insert(vehicles)
    .values({
      userId,
      make: input.make,
      model: input.model,
      year: input.year,
      manufacturer: normalizeOptional(input.manufacturer),
      engine: normalizeOptional(input.engine),
      cylinders: input.cylinders ?? null,
      bodyType: normalizeOptional(input.bodyType),
      fuel: input.fuel,
      transmission: input.transmission,
      driveType: normalizeOptional(input.driveType),
      powerHp: input.powerHp ?? null,
      vin: normalizeOptional(input.vin),
      currentKm: input.currentKm,
      photoUrl: photoUrl ?? null,
    })
    .returning();

  const vehicle = rows[0];
  if (!vehicle) throw new Error("CREATE_FAILED");
  return withDisplayPhoto(vehicle);
}

export async function updateVehicle(
  userId: string,
  vehicleId: string,
  input: VehicleInput,
  photoUrl?: string | null,
): Promise<Vehicle | null> {
  const existing = await getVehicleForUser(userId, vehicleId);
  if (!existing) return null;

  const db = await getDb();
  const nextPhoto =
    photoUrl === undefined ? existing.photoUrl : photoUrl;

  if (photoUrl && existing.photoUrl && photoUrl !== existing.photoUrl) {
    await deleteVehiclePhoto(existing.photoUrl);
  }

  const rows = await db
    .update(vehicles)
    .set({
      make: input.make,
      model: input.model,
      year: input.year,
      manufacturer: normalizeOptional(input.manufacturer),
      engine: normalizeOptional(input.engine),
      cylinders: input.cylinders ?? null,
      bodyType: normalizeOptional(input.bodyType),
      fuel: input.fuel,
      transmission: input.transmission,
      driveType: normalizeOptional(input.driveType),
      powerHp: input.powerHp ?? null,
      vin: normalizeOptional(input.vin),
      currentKm: input.currentKm,
      photoUrl: nextPhoto,
      updatedAt: new Date(),
    })
    .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)))
    .returning();

  return rows[0] ? withDisplayPhoto(rows[0]) : null;
}

export async function deleteVehicle(
  userId: string,
  vehicleId: string,
): Promise<boolean> {
  const existing = await getVehicleForUser(userId, vehicleId);
  if (!existing) return false;

  const db = await getDb();
  await db
    .update(vehicles)
    .set({ archivedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)));

  await deleteVehiclePhoto(existing.photoUrl);
  return true;
}

export function toVehicleDto(vehicle: Vehicle) {
  return {
    id: vehicle.id,
    make: vehicle.make,
    model: vehicle.model,
    year: vehicle.year,
    manufacturer: vehicle.manufacturer,
    engine: vehicle.engine,
    cylinders: vehicle.cylinders,
    bodyType: vehicle.bodyType,
    fuel: vehicle.fuel,
    transmission: vehicle.transmission,
    driveType: vehicle.driveType,
    powerHp: vehicle.powerHp,
    vin: vehicle.vin,
    currentKm: vehicle.currentKm,
    photoUrl: toDisplayMediaUrl(vehicle.photoUrl),
    createdAt: vehicle.createdAt.toISOString(),
    updatedAt: vehicle.updatedAt.toISOString(),
  };
}
