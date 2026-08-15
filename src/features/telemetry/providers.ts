/**
 * Future OBD-II / telemetry abstraction.
 * Browser cannot talk to every Bluetooth OBD adapter — providers plug in later.
 */

export type TelemetryProviderId = "obd" | "api" | "manual" | "imported";

export type TelemetryReading = {
  provider: TelemetryProviderId;
  vehicleId: string;
  capturedAt: string;
  /** ISO DTC codes when present */
  dtcs?: string[];
  rpm?: number | null;
  speedKmh?: number | null;
  coolantC?: number | null;
  fuelLevelPct?: number | null;
  raw?: Record<string, unknown>;
};

export interface VehicleTelemetryProvider {
  id: TelemetryProviderId;
  isConfigured(): boolean;
  /** Pull latest reading if the provider supports polling. */
  fetchLatest?(vehicleId: string): Promise<TelemetryReading | null>;
}

/** Placeholder providers — no fake hardware claims. */
export const telemetryProviders: VehicleTelemetryProvider[] = [
  {
    id: "manual",
    isConfigured: () => true,
  },
  {
    id: "imported",
    isConfigured: () => true,
  },
  {
    id: "obd",
    isConfigured: () => false,
  },
  {
    id: "api",
    isConfigured: () => Boolean(process.env.TELEMETRY_API_URL?.trim()),
  },
];

export function listConfiguredTelemetryProviders() {
  return telemetryProviders.filter((p) => p.isConfigured());
}
