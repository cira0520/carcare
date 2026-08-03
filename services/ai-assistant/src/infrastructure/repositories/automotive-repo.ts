import type { PrismaClient } from "@prisma/client";
import type { AutomotiveRepository } from "../../domain/ports/index.js";
import type { MaintenanceItem, ObdDtcView } from "../../domain/entities/types.js";

export function createAutomotiveRepository(prisma: PrismaClient): AutomotiveRepository {
  return {
    async getDtcByCode(code) {
      const normalized = code.trim().toUpperCase();
      const dtc = await prisma.obdDtc.findUnique({
        where: { code: normalized },
        include: {
          symptoms: true,
          causes: { orderBy: { likelihood: "desc" } },
          procedures: { include: { partNumbers: true } },
          diagnosticSteps: { orderBy: { stepOrder: "asc" } },
        },
      });
      if (!dtc) {
        const prefix = normalized.slice(0, 2);
        const family = await prisma.codeFamily.findUnique({ where: { prefix } });
        if (!family) return null;
        return {
          code: normalized,
          titleEn: `${family.titleEn} (${normalized})`,
          titleSr: family.titleSr,
          meaningEn: family.meaningEn.replace(/\{code\}/g, normalized),
          meaningSr: family.meaningSr?.replace(/\{code\}/g, normalized) ?? null,
          system: family.system,
          urgency: family.urgency,
          symptoms: [],
          causes: [],
          procedures: [],
          diagnosticSteps: [],
        };
      }
      const view: ObdDtcView = {
        code: dtc.code,
        titleEn: dtc.titleEn,
        titleSr: dtc.titleSr,
        meaningEn: dtc.meaningEn,
        meaningSr: dtc.meaningSr,
        system: dtc.system,
        urgency: dtc.urgency,
        symptoms: dtc.symptoms.map((s) => s.description),
        causes: dtc.causes.map((c) => c.description),
        procedures: dtc.procedures.map((p) => ({
          title: p.title,
          steps: p.steps,
          difficulty: p.difficulty,
          estimatedMinutes: p.estimatedMinutes,
          estimatedCostMin: p.estimatedCostMin,
          estimatedCostMax: p.estimatedCostMax,
          currency: p.currency,
          partNumbers: p.partNumbers.map((pn) => ({
            oemNumber: pn.oemNumber,
            name: pn.name,
          })),
        })),
        diagnosticSteps: dtc.diagnosticSteps.map((s) => ({
          order: s.stepOrder,
          instruction: s.instruction,
        })),
      };
      return view;
    },

    async listMaintenance(input) {
      const limit = input.limit ?? 20;
      const rows = await prisma.maintenanceInterval.findMany({
        take: limit,
        where: {
          ...(input.locale ? { language: input.locale } : {}),
          ...(input.engineCode
            ? {
                engineVariant: {
                  code: { equals: input.engineCode, mode: "insensitive" },
                },
              }
            : {}),
          ...(input.make || input.model
            ? {
                generation: {
                  model: {
                    ...(input.model
                      ? { name: { contains: input.model, mode: "insensitive" } }
                      : {}),
                    ...(input.make
                      ? {
                          manufacturer: {
                            name: { contains: input.make, mode: "insensitive" },
                          },
                        }
                      : {}),
                  },
                },
              }
            : {}),
        },
        orderBy: [{ intervalKm: "asc" }, { intervalMonths: "asc" }],
      });

      return rows.map(
        (r): MaintenanceItem => ({
          id: r.id,
          title: r.title,
          intervalKm: r.intervalKm,
          intervalMonths: r.intervalMonths,
          description: r.description,
          language: r.language,
        }),
      );
    },

    async findByVinPrefix(vin) {
      const upper = vin.trim().toUpperCase();
      if (upper.length < 3) return null;
      const prefixes = await prisma.vinPrefix.findMany();
      const hit = prefixes
        .filter((p) => upper.startsWith(p.prefix.toUpperCase()))
        .sort((a, b) => b.prefix.length - a.prefix.length)[0];
      if (!hit) return null;
      const mfr = await prisma.manufacturer.findUnique({
        where: { id: hit.manufacturerId },
      });
      if (!mfr) return null;
      return {
        manufacturer: mfr.name,
        prefix: hit.prefix,
        description: hit.description,
      };
    },
  };
}
