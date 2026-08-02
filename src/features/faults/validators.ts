import { z } from "zod";
import { FAULT_KINDS, FAULT_SEVERITIES } from "@/lib/db/schema/vehicle-faults";

export const faultInputSchema = z.object({
  vehicleId: z.string().uuid(),
  kind: z.enum(FAULT_KINDS),
  code: z
    .string()
    .trim()
    .max(32)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v.toUpperCase() : null)),
  title: z.string().trim().min(1).max(160),
  description: z
    .string()
    .trim()
    .max(4000)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  severity: z
    .string()
    .optional()
    .transform((v) => {
      if (!v) return null;
      return (FAULT_SEVERITIES as readonly string[]).includes(v)
        ? (v as (typeof FAULT_SEVERITIES)[number])
        : null;
    }),
  detectedAt: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  note: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  status: z.enum(["active", "resolved"]).default("active"),
});

export type FaultInput = z.infer<typeof faultInputSchema>;
