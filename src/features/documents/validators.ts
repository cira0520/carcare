import { z } from "zod";
import { DOCUMENT_TYPES } from "@/lib/db/schema/vehicle-documents";

export const documentInputSchema = z.object({
  type: z.enum(DOCUMENT_TYPES),
  title: z.string().trim().max(160).optional().or(z.literal("")),
});

export type DocumentInput = z.infer<typeof documentInputSchema>;
