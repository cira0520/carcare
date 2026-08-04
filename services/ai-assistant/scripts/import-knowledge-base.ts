#!/usr/bin/env node
/**
 * Import the full automotive knowledge base into Prisma, then optionally embed for RAG.
 *
 * Usage:
 *   npx tsx scripts/import-knowledge-base.ts
 *   npx tsx scripts/import-knowledge-base.ts --embed
 *   npx tsx scripts/import-knowledge-base.ts --file data/knowledge/obd-generic-dtcs.json
 *   npx tsx scripts/import-knowledge-base.ts --file path/to/manual.pdf --embed
 */
import { readdir } from "fs/promises";
import { join, resolve } from "path";
import { fileURLToPath } from "url";
import { loadConfig, resetConfigCache } from "../src/config/env.js";
import { createContainer } from "../src/infrastructure/di/container.js";
import {
  detectStructuredSource,
  importCodeFamiliesJson,
  importManufacturerDtcsJson,
  importManufacturersJson,
  importModelsEnginesJson,
  importObdDtcCsv,
  importObdDtcJson,
  importTsbsRecallsJson,
  type ImportStats,
} from "../src/application/knowledge/importers.js";
import { embedKnowledgeBase } from "../src/application/knowledge/embed-kb.js";
import { ingestDocument } from "../src/application/ingest/ingest-document.js";
import { readFile } from "fs/promises";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const KNOWLEDGE = join(ROOT, "data", "knowledge");

async function importOne(
  prisma: ReturnType<typeof createContainer>["prisma"],
  ports: ReturnType<typeof createContainer>["ports"],
  filePath: string,
): Promise<ImportStats | { documents: number }> {
  const kind = detectStructuredSource(filePath);
  console.log(`→ Importing ${filePath} as ${kind}`);

  switch (kind) {
    case "obd-dtcs":
      return importObdDtcJson(prisma, filePath);
    case "obd-skeletons":
      return importObdDtcJson(prisma, filePath, { skeletons: true });
    case "manufacturers":
      return importManufacturersJson(prisma, filePath);
    case "manufacturer-dtcs":
      return importManufacturerDtcsJson(prisma, filePath);
    case "models-engines":
      return importModelsEnginesJson(prisma, filePath);
    case "tsbs-recalls":
      return importTsbsRecallsJson(prisma, filePath);
    case "code-families":
      return importCodeFamiliesJson(prisma, filePath);
    case "csv-dtcs":
      return importObdDtcCsv(prisma, filePath);
    case "document": {
      const buf = await readFile(filePath);
      const result = await ingestDocument(ports, {
        title: filePath.split("/").pop() || "manual",
        fileName: filePath.split("/").pop() || "manual.pdf",
        buffer: buf,
        language: "en",
        metadata: { source: "oem_manual_import" },
      });
      return { documents: 1, ...result };
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const doEmbed = args.includes("--embed");
  const stub = args.includes("--stub-llm");
  const fileIdx = args.indexOf("--file");
  const singleFile = fileIdx >= 0 ? resolve(args[fileIdx + 1]!) : null;

  resetConfigCache();
  if (!process.env.AI_DATABASE_URL) {
    console.error("AI_DATABASE_URL is required");
    process.exit(1);
  }
  if (!process.env.AI_JWT_SECRET) {
    process.env.AI_JWT_SECRET = "import-script-secret-min-16";
  }

  const config = loadConfig();
  const container = createContainer(config, {
    stubLlm: stub || !doEmbed,
    memoryCache: true,
  });

  try {
    await container.prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS vector`);

    if (singleFile) {
      const stats = await importOne(container.prisma, container.ports, singleFile);
      console.log(stats);
    } else {
      const order = [
        "manufacturers.json",
        "obd-code-families.json",
        "obd-generic-dtcs.json",
        "obd-generic-skeletons.json",
        "manufacturer-dtcs.json",
        "models-engines.json",
        "tsbs-recalls.json",
      ];
      const files = await readdir(KNOWLEDGE);
      for (const name of order) {
        if (!files.includes(name)) continue;
        const stats = await importOne(
          container.prisma,
          container.ports,
          join(KNOWLEDGE, name),
        );
        console.log(JSON.stringify(stats));
      }
    }

    if (doEmbed) {
      console.log("→ Embedding knowledge base into pgvector…");
      const emb = await embedKnowledgeBase(container.ports, container.prisma, {
        skipExisting: true,
      });
      console.log(emb);
    }

    const counts = {
      manufacturers: await container.prisma.manufacturer.count(),
      models: await container.prisma.model.count(),
      engines: await container.prisma.engineVariant.count(),
      obdDtcs: await container.prisma.obdDtc.count(),
      manufacturerDtcs: await container.prisma.manufacturerDtc.count(),
      tsbs: await container.prisma.technicalServiceBulletin.count(),
      recalls: await container.prisma.recall.count(),
      documents: await container.prisma.document.count(),
      chunks: await container.prisma.documentChunk.count(),
    };
    console.log("KB totals:", counts);
  } finally {
    await container.dispose();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
