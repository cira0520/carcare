import { mkdirSync, readFileSync } from "fs";
import path from "path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AppDb = any;

const globalForDb = globalThis as unknown as {
  carcareDb?: AppDb;
  carcareDbInit?: Promise<AppDb>;
  postgresClient?: ReturnType<typeof postgres>;
};

function isPgliteUrl(url: string | undefined) {
  if (!url) return true;
  return (
    url === "pglite" ||
    url.startsWith("pglite:") ||
    process.env.USE_PGLITE === "1" ||
    process.env.USE_PGLITE === "true"
  );
}

function pgliteDataDir(url: string | undefined) {
  if (!url || url === "pglite") {
    return path.join(process.cwd(), "data", "carcare");
  }
  if (url.startsWith("pglite:")) {
    const rest = url.slice("pglite:".length);
    return path.isAbsolute(rest) ? rest : path.join(process.cwd(), rest);
  }
  return path.join(process.cwd(), "data", "carcare");
}

function loadSchemaSql() {
  const files = [
    "0000_auth.sql",
    "0001_vehicles.sql",
    "0002_services_expenses.sql",
    "0003_service_history.sql",
    "0004_vehicle_documents.sql",
    "0005_user_theme.sql",
    "0006_maintenance_reminders.sql",
    "0007_vehicle_passport.sql",
    "0008_service_verification.sql",
    "0009_vehicle_body_type.sql",
    "0010_ai_advisor.sql",
    "0011_vehicle_faults.sql",
    "0012_stripe_billing.sql",
    "0013_b2b_workshop.sql",
    "0014_communication_hub.sql",
    "0015_super_admin.sql",
    "0016_reminder_channels.sql",
    "0017_manual_plan_expiry.sql",
    "0018_marketplace.sql",
    "0019_marketplace_trust_tiers.sql",
    "0020_marketplace_active_vehicle_uidx.sql",
    "0021_fuel_logs.sql",
    "0022_vehicle_links.sql",
    "0023_vin_decoder.sql",
    "0024_session_idle.sql",
    "0025_billing_subscriptions.sql",
    "0026_vehicle_truth_engine.sql",
    "0027_web_push.sql",
  ];
  return files
    .map((file) =>
      readFileSync(path.join(process.cwd(), "drizzle", file), "utf8"),
    )
    .join("\n");
}

async function createPgliteDb(): Promise<AppDb> {
  const dataDir = path.resolve(pgliteDataDir(process.env.DATABASE_URL));
  mkdirSync(dataDir, { recursive: true });
  // Pass a plain string path (never a URL) — required under Next.js.
  const client = new PGlite(dataDir);
  await client.waitReady;
  await client.exec(loadSchemaSql());
  return drizzlePglite(client, { schema });
}

function createPostgresDb(): AppDb {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set for Postgres mode.");
  }

  if (!globalForDb.postgresClient) {
    globalForDb.postgresClient = postgres(url, {
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
    });
  }

  return drizzlePostgres(globalForDb.postgresClient, { schema });
}

/**
 * Returns the app database.
 * - `pglite:./data/carcare` → embedded PGlite (no Docker)
 * - `postgresql://...` → real Postgres when virtualization/Docker works
 */
export async function getDb(): Promise<AppDb> {
  if (globalForDb.carcareDb) return globalForDb.carcareDb;

  if (!globalForDb.carcareDbInit) {
    globalForDb.carcareDbInit = (async () => {
      const url = process.env.DATABASE_URL;
      const db = isPgliteUrl(url) ? await createPgliteDb() : createPostgresDb();
      globalForDb.carcareDb = db;
      return db;
    })();
  }

  return globalForDb.carcareDbInit;
}

export type Database = AppDb;
