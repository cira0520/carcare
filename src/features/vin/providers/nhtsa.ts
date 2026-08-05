import type { DecodedVehicleData, VinDecodeProvider, VinDecodeResult } from "../types";
import {
  blankToNull,
  buildEngineLabel,
  mapBodyClass,
  mapFuelType,
  mapTransmission,
  parsePositiveInt,
} from "../map-fields";

const NHTSA_BASE =
  "https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues";

const DEFAULT_TIMEOUT_MS = 8_000;

type NhtsaResults = Record<string, string | null | undefined>;

type NhtsaResponse = {
  Count?: number;
  Message?: string;
  Results?: NhtsaResults[];
};

function pick(row: NhtsaResults, key: string): string | null {
  return blankToNull(row[key] ?? null);
}

function mapNhtsaRow(vin: string, row: NhtsaResults): DecodedVehicleData {
  const cylinders = parsePositiveInt(pick(row, "EngineCylinders"));
  const displacementL =
    pick(row, "DisplacementL") ||
    (pick(row, "DisplacementCC")
      ? String(Number(pick(row, "DisplacementCC")) / 1000)
      : null);

  const fuelLabel = pick(row, "FuelTypePrimary");
  const transmissionLabel = pick(row, "TransmissionStyle");
  const bodyClass = pick(row, "BodyClass");

  return {
    vin,
    make: pick(row, "Make"),
    model: pick(row, "Model"),
    year: parsePositiveInt(pick(row, "ModelYear")),
    manufacturer: pick(row, "Manufacturer") || pick(row, "PlantCompanyName"),
    fuel: mapFuelType(pick(row, "FuelTypePrimary"), pick(row, "FuelTypeSecondary")),
    fuelLabel,
    engine: buildEngineLabel({
      displacementL,
      cylinders,
      modelEngine: pick(row, "EngineModel"),
    }),
    cylinders,
    displacementL,
    transmission: mapTransmission(transmissionLabel),
    transmissionLabel,
    driveType: pick(row, "DriveType"),
    bodyType: mapBodyClass(bodyClass),
    bodyClass,
    vehicleType: pick(row, "VehicleType"),
    raw: {
      Make: pick(row, "Make"),
      Model: pick(row, "Model"),
      ModelYear: pick(row, "ModelYear"),
      Manufacturer: pick(row, "Manufacturer"),
      FuelTypePrimary: pick(row, "FuelTypePrimary"),
      EngineCylinders: pick(row, "EngineCylinders"),
      DisplacementL: pick(row, "DisplacementL"),
      DriveType: pick(row, "DriveType"),
      TransmissionStyle: pick(row, "TransmissionStyle"),
      BodyClass: pick(row, "BodyClass"),
      VehicleType: pick(row, "VehicleType"),
      ErrorCode: pick(row, "ErrorCode"),
      ErrorText: pick(row, "ErrorText"),
    },
  };
}

/**
 * Free NHTSA vPIC DecodeVinValues provider.
 * @see https://vpic.nhtsa.dot.gov/api/
 */
export function createNhtsaProvider(
  timeoutMs = DEFAULT_TIMEOUT_MS,
): VinDecodeProvider {
  return {
    id: "nhtsa",
    async decode(vin, options): Promise<VinDecodeResult> {
      const started = Date.now();
      const controller = new AbortController();
      const onAbort = () => controller.abort();
      options?.signal?.addEventListener("abort", onAbort);

      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const url = `${NHTSA_BASE}/${encodeURIComponent(vin)}?format=json`;
        const res = await fetch(url, {
          method: "GET",
          signal: controller.signal,
          headers: { Accept: "application/json" },
          // Avoid accidental caching of decode results across users.
          cache: "no-store",
        });

        if (!res.ok) {
          return {
            ok: false,
            provider: "nhtsa",
            error: "provider_error",
            message: `NHTSA HTTP ${res.status}`,
            durationMs: Date.now() - started,
          };
        }

        const json = (await res.json()) as NhtsaResponse;
        const row = json.Results?.[0];
        if (!row) {
          return {
            ok: false,
            provider: "nhtsa",
            error: "not_found",
            message: "No decode results returned",
            durationMs: Date.now() - started,
          };
        }

        const errorCode = blankToNull(row.ErrorCode ?? null) || "";
        const errorText = blankToNull(row.ErrorText ?? null) || "";
        const data = mapNhtsaRow(vin, row);

        // NHTSA often returns WMI-level Make/Year for EU VINs while flagging
        // ErrorCode 1 (check digit), 8 (no detailed US data), or 400.
        // Accept any usable core field instead of treating "8" as hard failure.
        const hasCore = Boolean(
          data.make || data.model || data.year || data.manufacturer,
        );

        const hardInvalid =
          !hasCore &&
          (errorCode === "11" ||
            /(^|,\s*)11(,|$)/.test(errorCode) ||
            /does not exist|invalid vin length/i.test(errorText));

        if (!hasCore || hardInvalid) {
          return {
            ok: false,
            provider: "nhtsa",
            error: "not_found",
            message: errorText || "VIN could not be decoded",
            durationMs: Date.now() - started,
          };
        }

        return {
          ok: true,
          provider: "nhtsa",
          data,
          durationMs: Date.now() - started,
        };
      } catch (error) {
        const aborted =
          (error instanceof Error && error.name === "AbortError") ||
          options?.signal?.aborted;
        return {
          ok: false,
          provider: "nhtsa",
          error: aborted ? "timeout" : "provider_error",
          message:
            error instanceof Error ? error.message : "NHTSA request failed",
          durationMs: Date.now() - started,
        };
      } finally {
        clearTimeout(timer);
        options?.signal?.removeEventListener("abort", onAbort);
      }
    },
  };
}
