import postgres from "postgres";
import type { VehicleProfilePort } from "../../domain/ports/index.js";
import type { VehicleProfile } from "../../domain/entities/types.js";

/**
 * Reads vehicle profile from the main CarCare Postgres (Drizzle schema).
 * Uses raw SQL so this service stays independent of the web ORM.
 */
export function createCarCareVehicleProfilePort(
  databaseUrl: string | undefined,
): VehicleProfilePort {
  if (!databaseUrl) {
    return {
      async getByIdForUser() {
        return null;
      },
      async getByVin() {
        return null;
      },
    };
  }

  const sql = postgres(databaseUrl, { max: 5 });

  async function hydrate(vehicle: {
    id: string;
    user_id: string;
    make: string;
    model: string;
    year: number;
    engine: string | null;
    fuel: string;
    transmission: string;
    vin: string | null;
    current_km: number;
  }): Promise<VehicleProfile> {
    const services = await sql<
      Array<{
        served_at: string | Date;
        type: string;
        title: string;
        odometer_km: number | null;
      }>
    >`
      SELECT served_at, type, title, odometer_km
      FROM service_records
      WHERE vehicle_id = ${vehicle.id}
      ORDER BY served_at DESC
      LIMIT 25
    `;

    const faults = await sql<
      Array<{
        code: string | null;
        title: string;
        severity: string | null;
        status: string;
        detected_at: string | Date | null;
      }>
    >`
      SELECT code, title, severity, status, detected_at
      FROM vehicle_faults
      WHERE vehicle_id = ${vehicle.id}
      ORDER BY detected_at DESC NULLS LAST
      LIMIT 25
    `;

    return {
      id: vehicle.id,
      userId: vehicle.user_id,
      vin: vehicle.vin,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      engine: vehicle.engine,
      currentKm: vehicle.current_km,
      fuel: vehicle.fuel,
      transmission: vehicle.transmission,
      country: null,
      serviceHistory: services.map((s) => ({
        date: String(s.served_at).slice(0, 10),
        type: s.type,
        title: s.title,
        odometerKm: s.odometer_km,
      })),
      dtcHistory: faults.map((f) => ({
        code: f.code,
        title: f.title,
        severity: f.severity,
        status: f.status,
        detectedAt: f.detected_at ? String(f.detected_at).slice(0, 10) : null,
      })),
    };
  }

  return {
    async getByIdForUser(userId, vehicleId) {
      const rows = await sql<
        Array<{
          id: string;
          user_id: string;
          make: string;
          model: string;
          year: number;
          engine: string | null;
          fuel: string;
          transmission: string;
          vin: string | null;
          current_km: number;
        }>
      >`
        SELECT id, user_id, make, model, year, engine, fuel, transmission, vin, current_km
        FROM vehicles
        WHERE id = ${vehicleId} AND user_id = ${userId} AND archived_at IS NULL
        LIMIT 1
      `;
      if (!rows[0]) return null;
      return hydrate(rows[0]);
    },

    async getByVin(vin) {
      const rows = await sql<
        Array<{
          id: string;
          user_id: string;
          make: string;
          model: string;
          year: number;
          engine: string | null;
          fuel: string;
          transmission: string;
          vin: string | null;
          current_km: number;
        }>
      >`
        SELECT id, user_id, make, model, year, engine, fuel, transmission, vin, current_km
        FROM vehicles
        WHERE upper(vin) = ${vin.trim().toUpperCase()} AND archived_at IS NULL
        ORDER BY updated_at DESC
        LIMIT 1
      `;
      if (!rows[0]) return null;
      return hydrate(rows[0]);
    },
  };
}

export function createInMemoryVehicleProfilePort(
  profiles: VehicleProfile[] = [],
): VehicleProfilePort {
  return {
    async getByIdForUser(userId, vehicleId) {
      return profiles.find((p) => p.userId === userId && p.id === vehicleId) ?? null;
    },
    async getByVin(vin) {
      const u = vin.trim().toUpperCase();
      return profiles.find((p) => p.vin?.toUpperCase() === u) ?? null;
    },
  };
}
