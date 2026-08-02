/**
 * Fetches car makes → models → engines from AUTODOC.parts vehicle selector API
 * and writes src/features/vehicles/data/autodoc-catalog.json
 *
 * NOTE: autodoc.parts is behind Cloudflare. This script must be run with a
 * browser-like session (cookies + UA). Prefer:
 *   1) Open https://www.autodoc.parts/ in a browser (accept cookies)
 *   2) Paste the scrape snippet from scripts/autodoc-browser-scrape.js
 *      into DevTools console, wait until window.__adScrape.status === "done"
 *   3) Copy JSON / or run this Node helper against an exported dump:
 *        node scripts/fetch-autodoc-catalog.mjs --from=tmp-autodoc-raw.json
 *
 * Direct Node fetch usually returns HTTP 403.
 *
 * API (PKW):
 *   GET /ajax/selector/vehicle?forceSave=1&garageVehicleType=pkw&=
 *   GET /ajax/selector/vehicle?...&maker={id}&action=models
 *   GET /ajax/selector/vehicle?...&maker={id}&model={id}&action=vehicles
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "src", "features", "vehicles", "data");
const outFile = path.join(outDir, "autodoc-catalog.json");

const fromArg = process.argv.find((a) => a.startsWith("--from="));
if (!fromArg) {
  console.error(
    "Usage: node scripts/fetch-autodoc-catalog.mjs --from=path/to/raw.json\n" +
      "Export raw JSON from browser: copy(JSON.stringify(window.__adScrape.catalog))",
  );
  process.exit(1);
}

const src = path.resolve(root, fromArg.slice("--from=".length));
if (!existsSync(src)) {
  console.error("File not found:", src);
  process.exit(1);
}

const raw = JSON.parse(readFileSync(src, "utf8"));
const catalog = raw.catalog || raw;

if (!Array.isArray(catalog.makes) || catalog.makes.length === 0) {
  console.error("Invalid catalog: expected makes[]");
  process.exit(1);
}

// Keep body categories from previous mobile.de catalog if present
let categories = catalog.categories || [];
const mobilePath = path.join(outDir, "mobile-de-catalog.json");
if ((!categories || categories.length === 0) && existsSync(mobilePath)) {
  try {
    categories = JSON.parse(readFileSync(mobilePath, "utf8")).categories || [];
  } catch {
    categories = [];
  }
}

const normalized = {
  source: catalog.source || "autodoc.parts",
  fetchedAt: catalog.fetchedAt || new Date().toISOString(),
  categories,
  makes: catalog.makes.map((make) => ({
    name: make.name,
    key: make.key != null ? String(make.key) : undefined,
    rawName: make.rawName,
    models: (make.models || []).map((model) => ({
      name: model.name,
      key: model.key != null ? String(model.key) : undefined,
      group: model.group || undefined,
      engines: Array.isArray(model.engines) ? model.engines : [],
    })),
  })),
};

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, JSON.stringify(normalized), "utf8");

const modelCount = normalized.makes.reduce((n, m) => n + m.models.length, 0);
const engineCount = normalized.makes.reduce(
  (n, m) => n + m.models.reduce((e, mod) => e + (mod.engines?.length || 0), 0),
  0,
);
const withEngines = normalized.makes.reduce(
  (n, m) => n + m.models.filter((mod) => (mod.engines?.length || 0) > 0).length,
  0,
);

console.log(
  `Wrote ${outFile}\n  makes=${normalized.makes.length} models=${modelCount} engines=${engineCount} modelsWithEngines=${withEngines}`,
);
