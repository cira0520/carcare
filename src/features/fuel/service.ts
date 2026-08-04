import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { fuelLogs, vehicles, type FuelLog } from "@/lib/db/schema";
import { getVehicleForUser } from "@/features/vehicles/service";
import {
  buildFuelLogViews,
  summarizeFuelLogs,
  type FuelLogView,
  type FuelSummary,
} from "./consumption";
import type { FuelLogInput } from "./validators";

export type { FuelLogView, FuelSummary };

async function listVehicleIdsForUser(userId: string): Promise<string[]> {
  const db = await getDb();
  const rows = await db
    .select({ id: vehicles.id })
    .from(vehicles)
    .where(eq(vehicles.userId, userId));
  return rows.map((row: { id: string }) => row.id);
}

export async function listFuelLogsForVehicle(
  userId: string,
  vehicleId: string,
): Promise<FuelLogView[]> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return [];

  const db = await getDb();
  const rows = await db
    .select()
    .from(fuelLogs)
    .where(eq(fuelLogs.vehicleId, vehicleId))
    .orderBy(asc(fuelLogs.odometerKm));

  return buildFuelLogViews(rows);
}

/**
 * Consumption is per vehicle, so logs are grouped by vehicle before the
 * full-to-full windows are computed and only then merged for display.
 */
export async function listFuelLogsForUser(
  userId: string,
  vehicleId?: string,
): Promise<FuelLogView[]> {
  if (vehicleId) return listFuelLogsForVehicle(userId, vehicleId);

  const vehicleIds = await listVehicleIdsForUser(userId);
  if (vehicleIds.length === 0) return [];

  const db = await getDb();
  const rows = await db
    .select()
    .from(fuelLogs)
    .where(inArray(fuelLogs.vehicleId, vehicleIds))
    .orderBy(desc(fuelLogs.filledAt));

  const byVehicle = new Map<string, FuelLog[]>();
  for (const row of rows) {
    const list = byVehicle.get(row.vehicleId);
    if (list) list.push(row);
    else byVehicle.set(row.vehicleId, [row]);
  }

  return [...byVehicle.values()]
    .flatMap((logs) => buildFuelLogViews(logs))
    .sort((a, b) => b.filledAt.localeCompare(a.filledAt));
}

export async function getFuelSummary(
  userId: string,
  vehicleId?: string,
): Promise<FuelSummary> {
  const views = await listFuelLogsForUser(userId, vehicleId);
  return summarizeFuelLogs(views);
}

export async function getFuelLogForUser(
  userId: string,
  fuelLogId: string,
): Promise<FuelLog | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(fuelLogs)
    .where(eq(fuelLogs.id, fuelLogId))
    .limit(1);

  const log = rows[0];
  if (!log) return null;

  const vehicle = await getVehicleForUser(userId, log.vehicleId);
  if (!vehicle) return null;
  return log;
}

function toRow(input: FuelLogInput) {
  return {
    filledAt: input.filledAt,
    odometerKm: input.odometerKm,
    liters: input.liters.toFixed(2),
    pricePerLiter:
      input.pricePerLiter === null ? null : input.pricePerLiter.toFixed(3),
    totalCost: input.totalCost.toFixed(2),
    currency: input.currency,
    fuelType: input.fuelType,
    isFullTank: input.isFullTank,
    missedFillUp: input.missedFillUp,
    station: input.station?.trim() ? input.station.trim() : null,
    note: input.note?.trim() ? input.note.trim() : null,
  };
}

export async function createFuelLog(
  userId: string,
  input: FuelLogInput,
): Promise<FuelLog> {
  const vehicle = await getVehicleForUser(userId, input.vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const db = await getDb();
  const inserted = await db
    .insert(fuelLogs)
    .values({ vehicleId: input.vehicleId, ...toRow(input) })
    .returning();

  const log = inserted[0];
  if (!log) throw new Error("CREATE_FAILED");

  // A fill-up is the most frequent odometer signal we get — keep the vehicle current.
  if (input.odometerKm > (vehicle.currentKm ?? 0)) {
    await db
      .update(vehicles)
      .set({ currentKm: input.odometerKm, updatedAt: new Date() })
      .where(eq(vehicles.id, vehicle.id));
  }

  return log;
}

export async function updateFuelLog(
  userId: string,
  fuelLogId: string,
  input: FuelLogInput,
): Promise<FuelLog | null> {
  const existing = await getFuelLogForUser(userId, fuelLogId);
  if (!existing) return null;

  const vehicle = await getVehicleForUser(userId, input.vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const db = await getDb();
  const updated = await db
    .update(fuelLogs)
    .set({
      vehicleId: input.vehicleId,
      ...toRow(input),
      updatedAt: new Date(),
    })
    .where(eq(fuelLogs.id, fuelLogId))
    .returning();

  return updated[0] ?? null;
}

export async function deleteFuelLog(
  userId: string,
  fuelLogId: string,
): Promise<{ vehicleId: string } | null> {
  const existing = await getFuelLogForUser(userId, fuelLogId);
  if (!existing) return null;

  const db = await getDb();
  await db
    .delete(fuelLogs)
    .where(
      and(eq(fuelLogs.id, fuelLogId), eq(fuelLogs.vehicleId, existing.vehicleId)),
    );

  return { vehicleId: existing.vehicleId };
}
