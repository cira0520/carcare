#!/usr/bin/env node
/**
 * CarCare Digital — OBD Catalog & Knowledge Base Generator
 *
 * Regenerates/merges:
 *   - data/knowledge/obd-generic-dtcs.json (detailed entries)
 *   - data/knowledge/obd-generic-skeletons.json (lightweight coverage)
 *
 * Also writes companion knowledge files when run with --all (default):
 *   - manufacturers.json
 *   - manufacturer-dtcs.json
 *   - models-engines.json
 *   - tsbs-recalls.json
 *   - obd-code-families.json
 *
 * Usage:
 *   node scripts/generate-obd-catalog.mjs           # all files
 *   node scripts/generate-obd-catalog.mjs --obd   # OBD files only
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDetailedObdCatalog } from "./lib/obd-catalog.mjs";
import { MANUFACTURERS } from "./lib/manufacturers-data.mjs";
import { MANUFACTURER_DTCS } from "./lib/manufacturer-dtcs-data.mjs";
import { MODELS_ENGINES } from "./lib/models-engines-data.mjs";
import { TSBS_AND_RECALLS } from "./lib/tsbs-recalls-data.mjs";
import { OBD_CODE_FAMILIES } from "./lib/obd-code-families-data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const KNOWLEDGE_DIR = join(ROOT, "data", "knowledge");

const args = process.argv.slice(2);
const obdOnly = args.includes("--obd");
const all = !obdOnly || args.includes("--all");

function writeJson(filename, data) {
  const path = join(KNOWLEDGE_DIR, filename);
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n", "utf8");
  const count = Array.isArray(data) ? data.length : Object.keys(data).length;
  console.log(`  ✓ ${path} (${Array.isArray(data) ? count + " entries" : "object"})`);
  return count;
}

function generateObdFiles() {
  console.log("\nGenerating OBD catalog...");
  const { detailed, skeletons } = buildDetailedObdCatalog();

  const pCount = detailed.filter((d) => d.code.startsWith("P")).length;
  const bCount = detailed.filter((d) => d.code.startsWith("B")).length;
  const cCount = detailed.filter((d) => d.code.startsWith("C")).length;
  const uCount = detailed.filter((d) => d.code.startsWith("U")).length;

  const detailedCount = writeJson("obd-generic-dtcs.json", detailed);
  const skeletonCount = writeJson("obd-generic-skeletons.json", skeletons);

  console.log(`    Detailed breakdown: P=${pCount} B=${bCount} C=${cCount} U=${uCount}`);
  return { detailedCount, skeletonCount, pCount, bCount, cCount, uCount };
}

function generateAllKnowledge() {
  console.log("\nGenerating companion knowledge files...");
  const manufacturersCount = writeJson("manufacturers.json", MANUFACTURERS);
  const mfrDtcCount = writeJson("manufacturer-dtcs.json", MANUFACTURER_DTCS);
  const modelsCount = writeJson("models-engines.json", MODELS_ENGINES);
  const tsbRecallCount = writeJson("tsbs-recalls.json", TSBS_AND_RECALLS);
  const familiesCount = writeJson("obd-code-families.json", OBD_CODE_FAMILIES);

  const modelGenerations = MODELS_ENGINES.reduce((sum, m) => sum + m.generations.length, 0);
  const engineVariants = MODELS_ENGINES.reduce(
    (sum, m) => sum + m.generations.reduce((gs, g) => gs + g.engines.length, 0),
    0,
  );

  return {
    manufacturersCount,
    mfrDtcCount,
    modelsCount,
    modelGenerations,
    engineVariants,
    tsbCount: TSBS_AND_RECALLS.technicalServiceBulletins.length,
    recallCount: TSBS_AND_RECALLS.recalls.length,
    familiesCount,
  };
}

function main() {
  console.log("CarCare Digital — Knowledge Base Generator");
  mkdirSync(KNOWLEDGE_DIR, { recursive: true });

  const obd = generateObdFiles();
  let companion = null;
  if (all) {
    companion = generateAllKnowledge();
  }

  console.log("\n=== Generation Summary ===");
  console.log(`obd-generic-dtcs.json:      ${obd.detailedCount} detailed entries`);
  console.log(`  └ P-codes: ${obd.pCount} | B-codes: ${obd.bCount} | C-codes: ${obd.cCount} | U-codes: ${obd.uCount}`);
  console.log(`obd-generic-skeletons.json: ${obd.skeletonCount} skeleton entries`);

  if (companion) {
    console.log(`manufacturers.json:         ${companion.manufacturersCount} manufacturers`);
    console.log(`manufacturer-dtcs.json:     ${companion.mfrDtcCount} manufacturer-specific DTCs`);
    console.log(`models-engines.json:        ${companion.modelsCount} models (${companion.modelGenerations} generations, ${companion.engineVariants} engine variants)`);
    console.log(`tsbs-recalls.json:          ${companion.tsbCount} TSBs + ${companion.recallCount} recalls (illustrative)`);
    console.log(`obd-code-families.json:    ${companion.familiesCount} family definitions`);
  }

  console.log(`\nOutput directory: ${KNOWLEDGE_DIR}`);
}

main();
