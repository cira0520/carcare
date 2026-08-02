import { z } from "zod";
import {
  SERVICE_TYPES,
  VERIFICATION_STATUSES,
} from "@/lib/db/schema/service-records";

export const servicePartSchema = z.object({
  name: z.string().trim().min(1).max(160),
  partNumber: z.string().trim().max(80).optional().or(z.literal("")),
  quantity: z.coerce.number().positive().max(9999).default(1),
  unitCost: z.coerce.number().min(0).max(1_000_000).optional().nullable(),
});

export const serviceInputSchema = z.object({
  type: z.enum(SERVICE_TYPES),
  servedAt: z.string().min(1),
  odometerKm: z.coerce.number().int().min(0).max(10_000_000),
  notes: z.string().trim().max(5000).optional().or(z.literal("")),
  workshop: z.string().trim().max(160).optional().or(z.literal("")),
  costTotal: z.coerce.number().min(0).max(10_000_000).optional().nullable(),
  currency: z.string().trim().length(3).default("EUR"),
  verificationStatus: z.enum(VERIFICATION_STATUSES).default("owner"),
  parts: z.array(servicePartSchema).max(50).default([]),
});

export type ServiceInput = z.infer<typeof serviceInputSchema>;
export type ServicePartInput = z.infer<typeof servicePartSchema>;

export function defaultTitleForType(type: (typeof SERVICE_TYPES)[number]) {
  const map: Record<(typeof SERVICE_TYPES)[number], string> = {
    small_service: "Small service",
    major_service: "Major service",
    oil: "Oil change",
    filters: "Filters",
    brakes: "Brakes",
    tires: "Tires",
    repairs: "Repair",
  };
  return map[type];
}
