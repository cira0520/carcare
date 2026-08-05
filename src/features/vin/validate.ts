/**
 * Sanitize and validate ISO-3779 VINs (17 chars, no I/O/Q).
 */

const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;

/** Strip non-VIN characters and uppercase. */
export function sanitizeVin(input: string): string {
  return String(input || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-HJ-NPR-Z0-9]/g, "");
}

export type VinValidation =
  | { ok: true; vin: string }
  | { ok: false; error: "empty" | "length" | "charset" };

export function validateVin(input: string): VinValidation {
  const vin = sanitizeVin(input);
  if (!vin) return { ok: false, error: "empty" };
  if (vin.length !== 17) return { ok: false, error: "length" };
  if (!VIN_REGEX.test(vin)) return { ok: false, error: "charset" };
  return { ok: true, vin };
}
