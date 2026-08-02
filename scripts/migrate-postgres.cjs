#!/usr/bin/env node
/* Apply ordered SQL files from ./drizzle (CommonJS — safe in Docker). */
const fs = require("fs");
const path = require("path");
const postgres = require("postgres");

const url = process.env.DATABASE_URL;
if (!url || url.startsWith("pglite")) {
  console.log("[migrate] skip — DATABASE_URL is missing or PGlite");
  process.exit(0);
}

const drizzleDir = path.join(process.cwd(), "drizzle");
const files = fs
  .readdirSync(drizzleDir)
  .filter((f) => /^\d+.*\.sql$/i.test(f))
  .sort();

async function main() {
  const sql = postgres(url, { max: 1 });
  try {
    await sql.unsafe(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    const appliedRows = await sql`SELECT id FROM schema_migrations`;
    const applied = new Set(appliedRows.map((r) => r.id));

    for (const file of files) {
      if (applied.has(file)) {
        console.log("[migrate] skip " + file);
        continue;
      }
      const body = fs.readFileSync(path.join(drizzleDir, file), "utf8");
      console.log("[migrate] apply " + file);
      await sql.begin(async (tx) => {
        await tx.unsafe(body);
        await tx`INSERT INTO schema_migrations (id) VALUES (${file})`;
      });
    }
    console.log("[migrate] done");
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((err) => {
  console.error("[migrate] failed", err);
  process.exit(1);
});
