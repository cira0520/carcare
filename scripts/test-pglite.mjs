import { mkdirSync, readFileSync } from "fs";
import path from "path";
import { PGlite } from "@electric-sql/pglite";

const dataDir = path.join(process.cwd(), "data", "carcare");
mkdirSync(dataDir, { recursive: true });
const sql = readFileSync(
  path.join(process.cwd(), "drizzle", "0000_auth.sql"),
  "utf8",
);

const client = new PGlite(dataDir);
await client.waitReady;
await client.exec(sql);
const result = await client.query("SELECT COUNT(*)::int AS n FROM users");
console.log("PGlite OK — users table ready, count:", result.rows[0].n);
await client.close();
