import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";

/**
 * Liveness: GET /api/health
 * Readiness (DB): GET /api/health?ready=1
 */
export async function GET(request: Request) {
  const ready = new URL(request.url).searchParams.get("ready") === "1";
  const payload = {
    status: "ok" as const,
    service: "carcare-digital",
    timestamp: new Date().toISOString(),
  };

  if (!ready) {
    return NextResponse.json(payload);
  }

  try {
    const db = await getDb();
    await db.execute(sql`SELECT 1`);
    return NextResponse.json({ ...payload, database: "up" });
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        service: "carcare-digital",
        database: "down",
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
