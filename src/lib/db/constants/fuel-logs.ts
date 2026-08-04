export const FUEL_LOG_TYPES = [
  "diesel",
  "petrol",
  "lpg",
  "cng",
  "electric",
  "hybrid",
] as const;

export type FuelLogType = (typeof FUEL_LOG_TYPES)[number];

export function isFuelLogType(value: unknown): value is FuelLogType {
  return (
    typeof value === "string" &&
    (FUEL_LOG_TYPES as readonly string[]).includes(value)
  );
}
