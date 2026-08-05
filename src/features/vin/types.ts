/**
 * Shared VIN decode types. Provider-agnostic so NHTSA, autoDNA,
 * carVertical, Vincario, etc. can plug in without UI changes.
 */

export type VinProviderId =
  | "nhtsa"
  | "autodna"
  | "carvertical"
  | "vincario";

/** Canonical decoded fields mapped into CarCare vehicle form / DB. */
export type DecodedVehicleData = {
  vin: string;
  make: string | null;
  model: string | null;
  year: number | null;
  manufacturer: string | null;
  /** App fuel enum when mappable, else null. */
  fuel: "petrol" | "diesel" | "hybrid" | "electric" | "lpg" | "cng" | "other" | null;
  /** Free-text fuel label from provider when enum mapping is weak. */
  fuelLabel: string | null;
  engine: string | null;
  cylinders: number | null;
  displacementL: string | null;
  /** App transmission enum when mappable. */
  transmission: "manual" | "automatic" | "dct" | "cvt" | "other" | null;
  transmissionLabel: string | null;
  driveType: string | null;
  /** App body type catalog key when mappable. */
  bodyType: string | null;
  bodyClass: string | null;
  vehicleType: string | null;
  raw?: Record<string, string | null>;
};

export type VinDecodeSuccess = {
  ok: true;
  provider: VinProviderId;
  data: DecodedVehicleData;
  durationMs: number;
};

export type VinDecodeFailure = {
  ok: false;
  provider: VinProviderId;
  error:
    | "invalid_vin"
    | "not_found"
    | "provider_error"
    | "timeout"
    | "rate_limited";
  message: string;
  durationMs: number;
};

export type VinDecodeResult = VinDecodeSuccess | VinDecodeFailure;

export type VinDecodeProvider = {
  id: VinProviderId;
  decode(vin: string, options?: { signal?: AbortSignal }): Promise<VinDecodeResult>;
};
