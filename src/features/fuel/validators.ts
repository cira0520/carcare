import { z } from "zod";
import { CURRENCIES } from "@/lib/db/schema/expenses";
import { FUEL_LOG_TYPES } from "@/lib/db/constants/fuel-logs";

export const fuelLogInputSchema = z
  .object({
    vehicleId: z.string().uuid(),
    filledAt: z.string().min(1),
    odometerKm: z.coerce.number().int().min(0).max(9_999_999),
    liters: z.coerce.number().positive().max(2000),
    totalCost: z.coerce.number().min(0).max(1_000_000),
    currency: z.enum(CURRENCIES),
    fuelType: z.enum(FUEL_LOG_TYPES),
    isFullTank: z.coerce.boolean().default(true),
    missedFillUp: z.coerce.boolean().default(false),
    station: z.string().trim().max(120).optional().or(z.literal("")),
    note: z.string().trim().max(2000).optional().or(z.literal("")),
  })
  .transform((value) => ({
    ...value,
    // Derived rather than entered so the two numbers can never disagree.
    pricePerLiter:
      value.liters > 0
        ? Math.round((value.totalCost / value.liters) * 1000) / 1000
        : null,
  }));

export type FuelLogInput = z.infer<typeof fuelLogInputSchema>;
