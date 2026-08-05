import { desc, gte, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { vinDecodeLogs } from "@/lib/db/schema/vin-decode-logs";
import type { VinDecodeResult, VinProviderId } from "./types";

export type VinDecodeLogInput = {
  vin: string;
  provider: VinProviderId;
  userId?: string | null;
  ip?: string | null;
  result: VinDecodeResult;
};

export async function logVinDecode(input: VinDecodeLogInput): Promise<void> {
  try {
    const db = await getDb();
    const { result } = input;
    await db.insert(vinDecodeLogs).values({
      vin: input.vin,
      provider: input.provider,
      userId: input.userId ?? null,
      success: result.ok,
      errorCode: result.ok ? null : result.error,
      make: result.ok ? result.data.make : null,
      model: result.ok ? result.data.model : null,
      year: result.ok ? result.data.year : null,
      ip: input.ip ?? null,
      durationMs: result.durationMs,
    });
  } catch (error) {
    console.error("[vin] failed to write decode log", error);
  }
}

export type VinLookupStats = {
  total: number;
  success: number;
  failed: number;
  last24h: number;
  byProvider: { provider: string; count: number }[];
  recent: {
    id: string;
    vin: string;
    provider: string;
    success: boolean;
    errorCode: string | null;
    make: string | null;
    model: string | null;
    year: number | null;
    createdAt: Date;
    durationMs: number | null;
  }[];
};

export async function getVinLookupStats(): Promise<VinLookupStats> {
  const db = await getDb();
  const dayAgo = new Date(Date.now() - 24 * 60 * 60_000);

  const [totals] = await db
    .select({
      total: sql<number>`count(*)::int`,
      success: sql<number>`count(*) filter (where ${vinDecodeLogs.success})::int`,
      failed: sql<number>`count(*) filter (where not ${vinDecodeLogs.success})::int`,
    })
    .from(vinDecodeLogs);

  const [last24] = await db
    .select({
      count: sql<number>`count(*)::int`,
    })
    .from(vinDecodeLogs)
    .where(gte(vinDecodeLogs.createdAt, dayAgo));

  const byProvider = await db
    .select({
      provider: vinDecodeLogs.provider,
      count: sql<number>`count(*)::int`,
    })
    .from(vinDecodeLogs)
    .groupBy(vinDecodeLogs.provider)
    .orderBy(desc(sql`count(*)`));

  const recent = await db
    .select({
      id: vinDecodeLogs.id,
      vin: vinDecodeLogs.vin,
      provider: vinDecodeLogs.provider,
      success: vinDecodeLogs.success,
      errorCode: vinDecodeLogs.errorCode,
      make: vinDecodeLogs.make,
      model: vinDecodeLogs.model,
      year: vinDecodeLogs.year,
      createdAt: vinDecodeLogs.createdAt,
      durationMs: vinDecodeLogs.durationMs,
    })
    .from(vinDecodeLogs)
    .orderBy(desc(vinDecodeLogs.createdAt))
    .limit(50);

  return {
    total: totals?.total ?? 0,
    success: totals?.success ?? 0,
    failed: totals?.failed ?? 0,
    last24h: last24?.count ?? 0,
    byProvider: byProvider.map((r: { provider: string; count: number }) => ({
      provider: r.provider,
      count: r.count,
    })),
    recent,
  };
}
