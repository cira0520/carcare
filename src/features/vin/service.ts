import { getVinProvider } from "./providers";
import { logVinDecode } from "./logging";
import { validateVin } from "./validate";
import type { VinDecodeResult, VinProviderId } from "./types";

export type DecodeVinOptions = {
  userId?: string | null;
  ip?: string | null;
  providerId?: VinProviderId | string | null;
  signal?: AbortSignal;
};

/**
 * Application-facing VIN decode entrypoint.
 * Validates → provider → audit log.
 */
export async function decodeVin(
  rawVin: string,
  options: DecodeVinOptions = {},
): Promise<VinDecodeResult> {
  const started = Date.now();
  const provider = getVinProvider(options.providerId);
  const validated = validateVin(rawVin);

  if (!validated.ok) {
    const result: VinDecodeResult = {
      ok: false,
      provider: provider.id,
      error: "invalid_vin",
      message: `Invalid VIN (${validated.error})`,
      durationMs: Date.now() - started,
    };
    await logVinDecode({
      vin: String(rawVin || "").slice(0, 17).toUpperCase() || "INVALID",
      provider: provider.id,
      userId: options.userId,
      ip: options.ip,
      result,
    });
    return result;
  }

  const result = await provider.decode(validated.vin, {
    signal: options.signal,
  });

  await logVinDecode({
    vin: validated.vin,
    provider: result.provider,
    userId: options.userId,
    ip: options.ip,
    result,
  });

  return result;
}

export { validateVin, sanitizeVin } from "./validate";
export { getVinProvider, listVinProviderIds } from "./providers";
export type {
  DecodedVehicleData,
  VinDecodeResult,
  VinProviderId,
} from "./types";
