import { z } from "zod";

export const urgencySchema = z.enum(["LOW", "MEDIUM", "HIGH"]);
export const difficultySchema = z.enum(["EASY", "MEDIUM", "HARD", "EXPERT"]);

export const dtcEntrySchema = z.object({
  code: z.string().min(3).max(12),
  titleEn: z.string().min(1),
  titleSr: z.string().optional().nullable(),
  meaningEn: z.string().min(1),
  meaningSr: z.string().optional().nullable(),
  system: z.string().optional().nullable(),
  urgency: urgencySchema.default("MEDIUM"),
  isSkeleton: z.boolean().optional(),
  symptoms: z
    .array(
      z.object({
        description: z.string(),
        language: z.string().default("en"),
      }),
    )
    .optional()
    .default([]),
  causes: z
    .array(
      z.object({
        description: z.string(),
        likelihood: z.number().int().min(0).max(100).default(50),
        language: z.string().default("en"),
      }),
    )
    .optional()
    .default([]),
  diagnosticSteps: z
    .array(
      z.object({
        order: z.number().int().optional(),
        stepOrder: z.number().int().optional(),
        instruction: z.string(),
        language: z.string().default("en"),
        toolsHint: z.string().optional().nullable(),
      }),
    )
    .optional()
    .default([]),
  procedures: z
    .array(
      z.object({
        title: z.string(),
        steps: z.string(),
        difficulty: difficultySchema.default("MEDIUM"),
        estimatedMinutes: z.number().int().optional().nullable(),
        estimatedCostMin: z.number().optional().nullable(),
        estimatedCostMax: z.number().optional().nullable(),
        currency: z.string().default("EUR"),
        language: z.string().default("en"),
        partNumbers: z
          .array(
            z.object({
              oemNumber: z.string(),
              aftermarketNumber: z.string().optional().nullable(),
              name: z.string(),
              manufacturerHint: z.string().optional().nullable(),
            }),
          )
          .optional()
          .default([]),
      }),
    )
    .optional()
    .default([]),
});

export type DtcEntry = z.infer<typeof dtcEntrySchema>;

export const manufacturerSchema = z.object({
  name: z.string().min(1),
  country: z.string().optional().nullable(),
  vinPrefixes: z
    .array(
      z.union([
        z.string(),
        z.object({
          prefix: z.string(),
          description: z.string().optional().nullable(),
          yearFrom: z.number().optional().nullable(),
          yearTo: z.number().optional().nullable(),
        }),
      ]),
    )
    .optional()
    .default([]),
});

export const manufacturerDtcSchema = z.object({
  manufacturerName: z.string(),
  code: z.string(),
  titleEn: z.string(),
  titleSr: z.string().optional().nullable(),
  meaningEn: z.string(),
  meaningSr: z.string().optional().nullable(),
  urgency: urgencySchema.default("MEDIUM"),
  relatedObdCode: z.string().optional().nullable(),
});

export const codeFamilySchema = z.object({
  prefix: z.string(),
  titleEn: z.string(),
  titleSr: z.string().optional().nullable(),
  meaningEn: z.string(),
  meaningSr: z.string().optional().nullable(),
  system: z.string().optional().nullable(),
  urgency: urgencySchema.default("MEDIUM"),
});
