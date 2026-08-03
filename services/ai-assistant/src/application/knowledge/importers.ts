import { createHash } from "crypto";
import { readFile } from "fs/promises";
import { basename } from "path";
import { parse } from "csv-parse/sync";
import type { PrismaClient } from "@prisma/client";
import {
  codeFamilySchema,
  dtcEntrySchema,
  manufacturerDtcSchema,
  manufacturerSchema,
  type DtcEntry,
} from "./schemas.js";

export type ImportStats = {
  sourceType: string;
  sourcePath?: string;
  upserted: number;
  skipped: number;
  errors: string[];
};

function checksum(buf: Buffer | string): string {
  return createHash("sha256").update(buf).digest("hex");
}

async function recordImport(
  prisma: PrismaClient,
  stats: ImportStats,
  meta?: Record<string, unknown>,
) {
  await prisma.knowledgeImport.create({
    data: {
      sourceType: stats.sourceType,
      sourcePath: stats.sourcePath,
      checksum: meta?.checksum ? String(meta.checksum) : null,
      recordsUpserted: stats.upserted,
      status: stats.errors.length ? "completed_with_errors" : "completed",
      errorMessage: stats.errors.slice(0, 20).join("\n") || null,
      metadata: meta ? (meta as object) : undefined,
    },
  });
}

export async function upsertObdDtc(prisma: PrismaClient, raw: unknown): Promise<boolean> {
  const parsed = dtcEntrySchema.safeParse(raw);
  if (!parsed.success) return false;
  const e = parsed.data;
  const code = e.code.trim().toUpperCase();

  const existing = await prisma.obdDtc.findUnique({ where: { code } });
  // Prefer detailed entries over skeletons
  if (existing && !existing.isSkeleton && e.isSkeleton) {
    return false;
  }

  const dtc = await prisma.obdDtc.upsert({
    where: { code },
    create: {
      code,
      titleEn: e.titleEn,
      titleSr: e.titleSr ?? null,
      meaningEn: e.meaningEn,
      meaningSr: e.meaningSr ?? null,
      system: e.system ?? null,
      urgency: e.urgency,
      isSkeleton: Boolean(e.isSkeleton),
    },
    update: {
      titleEn: e.titleEn,
      titleSr: e.titleSr ?? null,
      meaningEn: e.meaningEn,
      meaningSr: e.meaningSr ?? null,
      system: e.system ?? null,
      urgency: e.urgency,
      isSkeleton: Boolean(e.isSkeleton),
    },
  });

  // Replace child rows for detailed entries
  if (!e.isSkeleton) {
    await prisma.symptom.deleteMany({ where: { obdDtcId: dtc.id } });
    await prisma.possibleCause.deleteMany({ where: { obdDtcId: dtc.id } });
    await prisma.diagnosticStep.deleteMany({ where: { obdDtcId: dtc.id } });
    const procs = await prisma.repairProcedure.findMany({
      where: { obdDtcId: dtc.id },
      select: { id: true },
    });
    if (procs.length) {
      await prisma.partNumber.deleteMany({
        where: { repairProcedureId: { in: procs.map((p) => p.id) } },
      });
      await prisma.repairProcedure.deleteMany({ where: { obdDtcId: dtc.id } });
    }

    if (e.symptoms?.length) {
      await prisma.symptom.createMany({
        data: e.symptoms.map((s) => ({
          obdDtcId: dtc.id,
          description: s.description,
          language: s.language || "en",
        })),
      });
    }
    if (e.causes?.length) {
      await prisma.possibleCause.createMany({
        data: e.causes.map((c) => ({
          obdDtcId: dtc.id,
          description: c.description,
          likelihood: c.likelihood ?? 50,
          language: c.language || "en",
        })),
      });
    }
    if (e.diagnosticSteps?.length) {
      await prisma.diagnosticStep.createMany({
        data: e.diagnosticSteps.map((s, i) => ({
          obdDtcId: dtc.id,
          stepOrder: s.stepOrder ?? s.order ?? i + 1,
          instruction: s.instruction,
          language: s.language || "en",
          toolsHint: s.toolsHint ?? null,
        })),
      });
    }
    for (const p of e.procedures ?? []) {
      await prisma.repairProcedure.create({
        data: {
          obdDtcId: dtc.id,
          title: p.title,
          steps: p.steps,
          difficulty: p.difficulty,
          estimatedMinutes: p.estimatedMinutes ?? null,
          estimatedCostMin: p.estimatedCostMin ?? null,
          estimatedCostMax: p.estimatedCostMax ?? null,
          currency: p.currency || "EUR",
          language: p.language || "en",
          partNumbers: {
            create: (p.partNumbers ?? []).map((pn) => ({
              oemNumber: pn.oemNumber,
              aftermarketNumber: pn.aftermarketNumber ?? null,
              name: pn.name,
              manufacturerHint: pn.manufacturerHint ?? null,
            })),
          },
        },
      });
    }
  }

  return true;
}

export async function importObdDtcJson(
  prisma: PrismaClient,
  filePath: string,
  opts?: { skeletons?: boolean },
): Promise<ImportStats> {
  const buf = await readFile(filePath);
  const json = JSON.parse(buf.toString("utf8")) as unknown;
  const list = Array.isArray(json) ? json : (json as { dtcs?: unknown[] }).dtcs;
  if (!Array.isArray(list)) {
    throw new Error(`Expected array of DTCs in ${filePath}`);
  }

  const stats: ImportStats = {
    sourceType: opts?.skeletons ? "json:obd-skeletons" : "json:obd-dtcs",
    sourcePath: filePath,
    upserted: 0,
    skipped: 0,
    errors: [],
  };

  for (const row of list) {
    try {
      const enriched = opts?.skeletons
        ? { ...(row as object), isSkeleton: true, procedures: [], symptoms: [], causes: [], diagnosticSteps: [] }
        : row;
      const ok = await upsertObdDtc(prisma, enriched);
      if (ok) stats.upserted += 1;
      else stats.skipped += 1;
    } catch (err) {
      stats.errors.push(`${(row as { code?: string }).code || "?"}: ${(err as Error).message}`);
    }
  }

  await recordImport(prisma, stats, { checksum: checksum(buf), count: list.length });
  return stats;
}

export async function importObdDtcCsv(
  prisma: PrismaClient,
  filePath: string,
): Promise<ImportStats> {
  const buf = await readFile(filePath);
  const rows = parse(buf.toString("utf8"), {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
    trim: true,
  }) as Record<string, string>[];

  const stats: ImportStats = {
    sourceType: "csv:obd-dtcs",
    sourcePath: filePath,
    upserted: 0,
    skipped: 0,
    errors: [],
  };

  for (const r of rows) {
    const entry: DtcEntry = {
      code: (r.code || r.Code || r.DTC || "").toUpperCase(),
      titleEn: r.titleEn || r.title || r.Title || r.description || "",
      titleSr: r.titleSr || null,
      meaningEn: r.meaningEn || r.meaning || r.Description || r.titleEn || r.title || "",
      meaningSr: r.meaningSr || null,
      system: r.system || r.System || null,
      urgency: (["LOW", "MEDIUM", "HIGH"].includes((r.urgency || "").toUpperCase())
        ? (r.urgency || "MEDIUM").toUpperCase()
        : "MEDIUM") as "LOW" | "MEDIUM" | "HIGH",
      symptoms: r.symptoms
        ? String(r.symptoms)
            .split("|")
            .map((s) => ({ description: s.trim(), language: "en" }))
            .filter((s) => s.description)
        : [],
      causes: r.causes
        ? String(r.causes)
            .split("|")
            .map((s) => ({ description: s.trim(), likelihood: 50, language: "en" }))
            .filter((s) => s.description)
        : [],
      diagnosticSteps: r.diagnosticSteps
        ? String(r.diagnosticSteps)
            .split("|")
            .map((s, i) => ({
              order: i + 1,
              instruction: s.trim(),
              language: "en",
            }))
            .filter((s) => s.instruction)
        : [],
      procedures: [],
    };
    try {
      const ok = await upsertObdDtc(prisma, entry);
      if (ok) stats.upserted += 1;
      else stats.skipped += 1;
    } catch (err) {
      stats.errors.push(`${entry.code}: ${(err as Error).message}`);
    }
  }

  await recordImport(prisma, stats, { checksum: checksum(buf) });
  return stats;
}

export async function importManufacturersJson(
  prisma: PrismaClient,
  filePath: string,
): Promise<ImportStats> {
  const buf = await readFile(filePath);
  const json = JSON.parse(buf.toString("utf8")) as unknown;
  const list = Array.isArray(json) ? json : (json as { manufacturers?: unknown[] }).manufacturers;
  if (!Array.isArray(list)) throw new Error("manufacturers.json must be an array");

  const stats: ImportStats = {
    sourceType: "json:manufacturers",
    sourcePath: filePath,
    upserted: 0,
    skipped: 0,
    errors: [],
  };

  for (const row of list) {
    const parsed = manufacturerSchema.safeParse(row);
    if (!parsed.success) {
      stats.errors.push(parsed.error.message);
      continue;
    }
    const m = parsed.data;
    const manufacturer = await prisma.manufacturer.upsert({
      where: { name: m.name },
      create: { name: m.name, country: m.country ?? null },
      update: { country: m.country ?? null },
    });
    stats.upserted += 1;

    for (const vp of m.vinPrefixes ?? []) {
      const prefix = typeof vp === "string" ? vp : vp.prefix;
      const description = typeof vp === "string" ? null : vp.description ?? null;
      const yearFrom = typeof vp === "string" ? null : vp.yearFrom ?? null;
      const yearTo = typeof vp === "string" ? null : vp.yearTo ?? null;
      if (!prefix) continue;
      try {
        await prisma.vinPrefix.upsert({
          where: { prefix },
          create: {
            manufacturerId: manufacturer.id,
            prefix,
            description,
            yearFrom,
            yearTo,
          },
          update: {
            manufacturerId: manufacturer.id,
            description,
            yearFrom,
            yearTo,
          },
        });
      } catch (err) {
        stats.errors.push(`VIN ${prefix}: ${(err as Error).message}`);
      }
    }
  }

  await recordImport(prisma, stats, { checksum: checksum(buf) });
  return stats;
}

export async function importManufacturerDtcsJson(
  prisma: PrismaClient,
  filePath: string,
): Promise<ImportStats> {
  const buf = await readFile(filePath);
  const list = JSON.parse(buf.toString("utf8")) as unknown[];
  if (!Array.isArray(list)) throw new Error("manufacturer-dtcs.json must be an array");

  const stats: ImportStats = {
    sourceType: "json:manufacturer-dtcs",
    sourcePath: filePath,
    upserted: 0,
    skipped: 0,
    errors: [],
  };

  for (const row of list) {
    const parsed = manufacturerDtcSchema.safeParse(row);
    if (!parsed.success) {
      stats.errors.push(parsed.error.message);
      continue;
    }
    const e = parsed.data;
    const mfr = await prisma.manufacturer.findUnique({ where: { name: e.manufacturerName } });
    if (!mfr) {
      stats.errors.push(`Unknown manufacturer: ${e.manufacturerName}`);
      continue;
    }
    await prisma.manufacturerDtc.upsert({
      where: {
        manufacturerId_code: { manufacturerId: mfr.id, code: e.code.toUpperCase() },
      },
      create: {
        manufacturerId: mfr.id,
        code: e.code.toUpperCase(),
        titleEn: e.titleEn,
        titleSr: e.titleSr ?? null,
        meaningEn: e.meaningEn,
        meaningSr: e.meaningSr ?? null,
        urgency: e.urgency,
        relatedObdCode: e.relatedObdCode ?? null,
      },
      update: {
        titleEn: e.titleEn,
        titleSr: e.titleSr ?? null,
        meaningEn: e.meaningEn,
        meaningSr: e.meaningSr ?? null,
        urgency: e.urgency,
        relatedObdCode: e.relatedObdCode ?? null,
      },
    });
    stats.upserted += 1;
  }

  await recordImport(prisma, stats, { checksum: checksum(buf) });
  return stats;
}

export async function importModelsEnginesJson(
  prisma: PrismaClient,
  filePath: string,
): Promise<ImportStats> {
  const buf = await readFile(filePath);
  const list = JSON.parse(buf.toString("utf8")) as Array<Record<string, unknown>>;

  const stats: ImportStats = {
    sourceType: "json:models-engines",
    sourcePath: filePath,
    upserted: 0,
    skipped: 0,
    errors: [],
  };

  for (const raw of list) {
    const manufacturerName = String(raw.manufacturerName || "");
    const modelName = String(raw.modelName || raw.name || "");
    const mfr = await prisma.manufacturer.findUnique({ where: { name: manufacturerName } });
    if (!mfr) {
      stats.errors.push(`Unknown manufacturer for model ${modelName}: ${manufacturerName}`);
      continue;
    }
    const dbModel = await prisma.model.upsert({
      where: {
        manufacturerId_name: { manufacturerId: mfr.id, name: modelName },
      },
      create: { manufacturerId: mfr.id, name: modelName },
      update: {},
    });
    stats.upserted += 1;

    const generations = (raw.generations as Array<Record<string, unknown>>) || [];
    for (const gen of generations) {
      const genName = String(gen.name || "Unknown");
      const yearFrom = Number(gen.yearFrom ?? gen.yearsFrom ?? NaN);
      const yearTo = Number(gen.yearTo ?? gen.yearsTo ?? NaN);
      let dbGen = await prisma.generation.findFirst({
        where: { modelId: dbModel.id, name: genName },
      });
      if (!dbGen) {
        dbGen = await prisma.generation.create({
          data: {
            modelId: dbModel.id,
            name: genName,
            yearFrom: Number.isFinite(yearFrom) ? yearFrom : null,
            yearTo: Number.isFinite(yearTo) ? yearTo : null,
          },
        });
      } else {
        dbGen = await prisma.generation.update({
          where: { id: dbGen.id },
          data: {
            yearFrom: Number.isFinite(yearFrom) ? yearFrom : null,
            yearTo: Number.isFinite(yearTo) ? yearTo : null,
          },
        });
      }

      const engines = (gen.engines as Array<Record<string, unknown>>) || [];
      for (const eng of engines) {
        const code = String(eng.code || "unknown");
        const displacement = eng.displacementCc
          ? Number(eng.displacementCc)
          : eng.displacement
            ? Math.round(parseFloat(String(eng.displacement)) * 1000)
            : null;
        const powerHp = eng.powerHp
          ? Number(eng.powerHp)
          : eng.powerKw
            ? Math.round(Number(eng.powerKw) * 1.341)
            : null;

        const dbEng = await prisma.engineVariant.upsert({
          where: {
            generationId_code: { generationId: dbGen.id, code },
          },
          create: {
            generationId: dbGen.id,
            code,
            name: eng.name ? String(eng.name) : null,
            fuelType: eng.fuelType
              ? String(eng.fuelType)
              : eng.fuel
                ? String(eng.fuel)
                : null,
            displacementCc: Number.isFinite(displacement as number)
              ? (displacement as number)
              : null,
            powerHp: Number.isFinite(powerHp as number) ? (powerHp as number) : null,
          },
          update: {
            name: eng.name ? String(eng.name) : null,
            fuelType: eng.fuelType
              ? String(eng.fuelType)
              : eng.fuel
                ? String(eng.fuel)
                : null,
            displacementCc: Number.isFinite(displacement as number)
              ? (displacement as number)
              : null,
            powerHp: Number.isFinite(powerHp as number) ? (powerHp as number) : null,
          },
        });

        for (const ecu of (eng.ecuModules as Array<Record<string, string>>) || []) {
          const exists = await prisma.ecuModule.findFirst({
            where: { engineVariantId: dbEng.id, name: ecu.name },
          });
          if (!exists && ecu.name) {
            await prisma.ecuModule.create({
              data: {
                engineVariantId: dbEng.id,
                name: ecu.name,
                address: ecu.address ?? null,
                protocol: ecu.protocol ?? null,
                description: ecu.description ?? null,
              },
            });
          }
        }

        const failures = eng.knownFailures;
        if (Array.isArray(failures)) {
          for (const kf of failures) {
            const title = typeof kf === "string" ? kf : String((kf as { title?: string }).title || "");
            const description =
              typeof kf === "string"
                ? kf
                : String((kf as { description?: string }).description || title);
            if (!title) continue;
            const exists = await prisma.knownFailure.findFirst({
              where: { engineVariantId: dbEng.id, title },
            });
            if (!exists) {
              await prisma.knownFailure.create({
                data: {
                  generationId: dbGen.id,
                  engineVariantId: dbEng.id,
                  title,
                  description,
                  urgency:
                    typeof kf === "object" && kf && "urgency" in kf
                      ? ((kf as { urgency?: "LOW" | "MEDIUM" | "HIGH" }).urgency ??
                        "MEDIUM")
                      : "MEDIUM",
                  language: "en",
                },
              });
            }
          }
        }
      }

      const fluids =
        (gen.fluidSpecifications as Array<Record<string, unknown>>) ||
        (gen.fluids as Array<Record<string, unknown>>) ||
        [];
      const firstEngine = await prisma.engineVariant.findFirst({
        where: { generationId: dbGen.id },
      });
      for (const fl of fluids) {
        const fluidType = String(fl.fluidType || fl.name || "fluid");
        const specification = String(fl.specification || fl.spec || "");
        if (!specification) continue;
        const exists = await prisma.fluidSpecification.findFirst({
          where: {
            engineVariantId: firstEngine?.id ?? undefined,
            fluidType,
            specification,
          },
        });
        if (!exists) {
          await prisma.fluidSpecification.create({
            data: {
              engineVariantId: firstEngine?.id ?? null,
              fluidType,
              specification,
              capacityLiters: fl.capacityLiters != null ? Number(fl.capacityLiters) : null,
              notes: fl.notes ? String(fl.notes) : null,
            },
          });
        }
      }

      for (const iv of (gen.maintenanceIntervals as Array<Record<string, unknown>>) || []) {
        const title = String(iv.title || "");
        if (!title) continue;
        const exists = await prisma.maintenanceInterval.findFirst({
          where: { generationId: dbGen.id, title },
        });
        if (!exists) {
          await prisma.maintenanceInterval.create({
            data: {
              generationId: dbGen.id,
              title,
              intervalKm: iv.intervalKm != null ? Number(iv.intervalKm) : null,
              intervalMonths: iv.intervalMonths != null ? Number(iv.intervalMonths) : null,
              description: iv.description ? String(iv.description) : null,
              language: iv.language ? String(iv.language) : "en",
            },
          });
        }
      }
    }
  }

  await recordImport(prisma, stats, { checksum: checksum(buf) });
  return stats;
}

export async function importTsbsRecallsJson(
  prisma: PrismaClient,
  filePath: string,
): Promise<ImportStats> {
  const buf = await readFile(filePath);
  const data = JSON.parse(buf.toString("utf8")) as Record<string, unknown>;

  const stats: ImportStats = {
    sourceType: "json:tsbs-recalls",
    sourcePath: filePath,
    upserted: 0,
    skipped: 0,
    errors: [],
  };

  const tsbs = (data.tsbs ||
    data.technicalServiceBulletins ||
    []) as Array<Record<string, unknown>>;
  const recalls = (data.recalls || []) as Array<Record<string, unknown>>;

  for (const t of tsbs) {
    const manufacturerName = String(t.manufacturerName || "");
    const mfr = await prisma.manufacturer.findUnique({ where: { name: manufacturerName } });
    if (!mfr) {
      stats.errors.push(`TSB unknown mfr: ${manufacturerName}`);
      continue;
    }
    const bulletinNumber = String(t.bulletinNumber || t.id || "");
    const title = String(t.title || t.titleEn || "");
    const summary = String(
      t.summary ||
        [t.issueEn, t.remedyEn, t.sourceNote].filter(Boolean).join(" — ") ||
        title,
    );
    const years = String(t.yearsAffected || "");
    const yearMatch = years.match(/(\d{4})\D+(\d{4})/);
    await prisma.technicalServiceBulletin.upsert({
      where: {
        manufacturerId_bulletinNumber: {
          manufacturerId: mfr.id,
          bulletinNumber,
        },
      },
      create: {
        manufacturerId: mfr.id,
        bulletinNumber,
        title,
        summary,
        publishedAt: t.publishedAt || t.publishedDate
          ? new Date(String(t.publishedAt || t.publishedDate))
          : null,
        appliesFromYear: t.appliesFromYear
          ? Number(t.appliesFromYear)
          : yearMatch
            ? Number(yearMatch[1])
            : null,
        appliesToYear: t.appliesToYear
          ? Number(t.appliesToYear)
          : yearMatch
            ? Number(yearMatch[2])
            : null,
      },
      update: {
        title,
        summary,
        publishedAt: t.publishedAt || t.publishedDate
          ? new Date(String(t.publishedAt || t.publishedDate))
          : null,
      },
    });
    stats.upserted += 1;
  }

  for (const r of recalls) {
    const manufacturerName = String(r.manufacturerName || "");
    const mfr = await prisma.manufacturer.findUnique({ where: { name: manufacturerName } });
    if (!mfr) {
      stats.errors.push(`Recall unknown mfr: ${manufacturerName}`);
      continue;
    }
    const recallNumber = String(r.recallNumber || r.campaignNumber || r.id || "");
    const title = String(r.title || r.titleEn || "");
    const summary = String(
      r.summary ||
        [r.issueEn, r.remedyEn, r.sourceNote].filter(Boolean).join(" — ") ||
        title,
    );
    await prisma.recall.upsert({
      where: {
        manufacturerId_recallNumber: {
          manufacturerId: mfr.id,
          recallNumber,
        },
      },
      create: {
        manufacturerId: mfr.id,
        recallNumber,
        title,
        summary,
        severity: (["LOW", "MEDIUM", "HIGH"].includes(String(r.severity || "").toUpperCase())
          ? String(r.severity).toUpperCase()
          : "HIGH") as "LOW" | "MEDIUM" | "HIGH",
        publishedAt: r.publishedAt || r.announcedDate
          ? new Date(String(r.publishedAt || r.announcedDate))
          : null,
      },
      update: {
        title,
        summary,
        publishedAt: r.publishedAt || r.announcedDate
          ? new Date(String(r.publishedAt || r.announcedDate))
          : null,
      },
    });
    stats.upserted += 1;
  }

  await recordImport(prisma, stats, { checksum: checksum(buf) });
  return stats;
}

export async function importCodeFamiliesJson(
  prisma: PrismaClient,
  filePath: string,
): Promise<ImportStats> {
  const buf = await readFile(filePath);
  const json = JSON.parse(buf.toString("utf8")) as unknown;
  const list = Array.isArray(json) ? json : (json as { families?: unknown[] }).families;
  if (!Array.isArray(list)) throw new Error("obd-code-families.json must be an array");

  const stats: ImportStats = {
    sourceType: "json:code-families",
    sourcePath: filePath,
    upserted: 0,
    skipped: 0,
    errors: [],
  };

  for (const row of list as Array<Record<string, unknown>>) {
    const prefix = String(row.prefix || row.family || "");
    if (!prefix) {
      stats.errors.push("code family missing prefix");
      continue;
    }
    const titleEn = String(row.titleEn || row.range || prefix);
    const meaningEn = String(
      row.meaningEn || row.descriptionEn || row.meaningTemplateEn || titleEn,
    );
    const urgencyRaw = String(row.urgency || row.urgencyDefault || "MEDIUM").toUpperCase();
    await prisma.codeFamily.upsert({
      where: { prefix },
      create: {
        prefix,
        titleEn,
        titleSr: row.titleSr ? String(row.titleSr) : row.descriptionSr ? String(row.descriptionSr) : null,
        meaningEn,
        meaningSr: row.meaningSr
          ? String(row.meaningSr)
          : row.meaningTemplateSr
            ? String(row.meaningTemplateSr)
            : null,
        system: row.system ? String(row.system) : null,
        urgency: (["LOW", "MEDIUM", "HIGH"].includes(urgencyRaw)
          ? urgencyRaw
          : "MEDIUM") as "LOW" | "MEDIUM" | "HIGH",
      },
      update: {
        titleEn,
        meaningEn,
        titleSr: row.titleSr ? String(row.titleSr) : undefined,
        meaningSr: row.meaningSr
          ? String(row.meaningSr)
          : row.meaningTemplateSr
            ? String(row.meaningTemplateSr)
            : undefined,
      },
    });
    stats.upserted += 1;
  }

  await recordImport(prisma, stats, { checksum: checksum(buf) });
  return stats;
}

/**
 * Import a PDF/TXT/MD/CSV service manual into the RAG document store
 * (text extraction + chunking + embeddings happen in ingestDocument).
 */
export function detectStructuredSource(filePath: string):
  | "obd-dtcs"
  | "obd-skeletons"
  | "manufacturers"
  | "manufacturer-dtcs"
  | "models-engines"
  | "tsbs-recalls"
  | "code-families"
  | "csv-dtcs"
  | "document" {
  const name = basename(filePath).toLowerCase();
  if (name.includes("skeleton")) return "obd-skeletons";
  if (name.includes("obd-generic-dtc") || name.includes("obd-dtc")) return "obd-dtcs";
  if (name.includes("manufacturer-dtc")) return "manufacturer-dtcs";
  if (name.includes("manufacturer") && name.endsWith(".json")) return "manufacturers";
  if (name.includes("models-engine") || name.includes("models_engines")) return "models-engines";
  if (name.includes("tsb") || name.includes("recall")) return "tsbs-recalls";
  if (name.includes("famil")) return "code-families";
  if (name.endsWith(".csv")) return "csv-dtcs";
  return "document";
}
