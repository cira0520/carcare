/**
 * Fetches Car makes/models from mobile.de public reference data API
 * and writes src/features/vehicles/data/mobile-de-catalog.json
 *
 * Run: node scripts/fetch-mobile-de-catalog.mjs
 */
import { writeFileSync, readFileSync, mkdirSync, existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "src", "features", "vehicles", "data");
const outFile = path.join(outDir, "mobile-de-catalog.json");

const BASE = "https://services.mobile.de/refdata";
const headers = {
  Accept: "application/xml",
  "Accept-Language": "en",
};

function decodeXml(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseItems(xml) {
  const items = [];
  const re =
    /<reference:item\s+key="([^"]+)"[^>]*>[\s\S]*?<resource:local-description[^>]*>([\s\S]*?)<\/resource:local-description>/g;
  let match;
  while ((match = re.exec(xml))) {
    const key = decodeXml(match[1]);
    const name = decodeXml(match[2]).trim();
    if (!key || !name) continue;
    if (key === "ANDERE" || name.toLowerCase() === "other") continue;
    items.push({ key, name });
  }
  return items;
}

async function fetchXml(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.text();
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Load previous curated engines keyed by make|model lowercase */
function loadLegacyEngines() {
  const catalogPath = path.join(root, "src", "features", "vehicles", "catalog.ts");
  if (!existsSync(catalogPath)) return new Map();
  const src = readFileSync(catalogPath, "utf8");
  const map = new Map();
  // Rough parse of { name: "Make", models: [ { name: "Model", engines: [...] } ] }
  const makeBlocks = [
    ...src.matchAll(
      /\{\s*name:\s*"([^"]+)",\s*models:\s*\[([\s\S]*?)\]\s*\},/g,
    ),
  ];
  for (const block of makeBlocks) {
    const make = block[1];
    const modelsSrc = block[2];
    const modelBlocks = [
      ...modelsSrc.matchAll(
        /\{\s*name:\s*"([^"]+)",\s*engines:\s*\[([^\]]*)\]\s*\}/g,
      ),
    ];
    for (const m of modelBlocks) {
      const model = m[1];
      const engines = [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
      map.set(`${make.toLowerCase()}|${model.toLowerCase()}`, engines);
    }
  }
  return map;
}

async function main() {
  console.log("Fetching categories…");
  const categoriesXml = await fetchXml(`${BASE}/classes/Car/categories`);
  const categories = parseItems(categoriesXml).map((c) => ({
    key: c.key,
    name: c.name,
  }));

  console.log("Fetching makes…");
  const makesXml = await fetchXml(`${BASE}/classes/Car/makes`);
  const makes = parseItems(makesXml);
  console.log(`Found ${makes.length} makes`);

  const legacyEngines = loadLegacyEngines();
  const catalog = [];

  for (let i = 0; i < makes.length; i++) {
    const make = makes[i];
    const encoded = encodeURIComponent(make.key);
    process.stdout.write(
      `\r[${i + 1}/${makes.length}] ${make.name}…          `,
    );
    try {
      const modelsXml = await fetchXml(
        `${BASE}/classes/Car/makes/${encoded}/models`,
      );
      const models = parseItems(modelsXml).map((model) => {
        const engines =
          legacyEngines.get(
            `${make.name.toLowerCase()}|${model.name.toLowerCase()}`,
          ) ??
          legacyEngines.get(
            `${make.key.toLowerCase()}|${model.name.toLowerCase()}`,
          ) ??
          [];
        return { name: model.name, key: model.key, engines };
      });
      catalog.push({
        name: make.name,
        key: make.key,
        models,
      });
    } catch (error) {
      console.warn(`\nFailed ${make.key}:`, error.message);
      catalog.push({ name: make.name, key: make.key, models: [] });
    }
    await sleep(40);
  }

  mkdirSync(outDir, { recursive: true });
  const payload = {
    source: "mobile.de refdata",
    fetchedAt: new Date().toISOString(),
    class: "Car",
    categories,
    makes: catalog,
  };
  writeFileSync(outFile, JSON.stringify(payload), "utf8");
  console.log(`\nWrote ${outFile}`);
  console.log(
    `Makes: ${catalog.length}, models: ${catalog.reduce((n, m) => n + m.models.length, 0)}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
