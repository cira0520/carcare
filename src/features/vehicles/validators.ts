import { z } from "zod";
import { BODY_TYPES } from "@/features/vehicles/catalog";

export const FUEL_TYPES = [
  "petrol",
  "diesel",
  "hybrid",
  "electric",
  "lpg",
  "cng",
  "other",
] as const;

export const TRANSMISSION_TYPES = [
  "manual",
  "automatic",
  "dct",
  "cvt",
  "other",
] as const;

const currentYear = new Date().getFullYear();

export const vehicleInputSchema = z.object({
  make: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1).max(80),
  year: z.coerce.number().int().min(1950).max(currentYear + 1),
  manufacturer: z
    .string()
    .trim()
    .max(120)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  engine: z.string().trim().min(1).max(120),
  cylinders: z
    .union([z.coerce.number().int().min(1).max(16), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === "" || v == null || v === undefined ? null : v)),
  bodyType: z
    .string()
    .optional()
    .transform((v) => {
      if (!v) return null;
      return (BODY_TYPES as readonly string[]).includes(v) ? v : null;
    }),
  fuel: z.enum(FUEL_TYPES),
  transmission: z.enum(TRANSMISSION_TYPES),
  driveType: z
    .string()
    .trim()
    .max(40)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  powerHp: z.coerce.number().int().min(1).max(3000).optional().nullable(),
  vin: z
    .string()
    .trim()
    .max(32)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v.toUpperCase() : "")),
  currentKm: z.coerce.number().int().min(0).max(10_000_000),
});

export type VehicleInput = z.infer<typeof vehicleInputSchema>;
