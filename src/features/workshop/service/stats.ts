import { and, eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopCustomers,
  workshopServiceRecords,
  workshopVehicles,
  workshopWorkOrders,
} from "@/lib/db/schema/workshop";

export type WorkshopStats = {
  customers: number;
  vehicles: number;
  openWorkOrders: number;
  completedWorkOrders: number;
  records: number;
  revenueMonth: number;
  byStatus: { status: string; count: number }[];
};

export async function getWorkshopStats(
  workshopId: string,
): Promise<WorkshopStats> {
  const db = await getDb();

  const [customers] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopCustomers)
    .where(
      and(
        eq(workshopCustomers.workshopId, workshopId),
        isNull(workshopCustomers.archivedAt),
      ),
    );

  const [vehicles] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopVehicles)
    .where(
      and(
        eq(workshopVehicles.workshopId, workshopId),
        isNull(workshopVehicles.archivedAt),
      ),
    );

  const [openWo] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopWorkOrders)
    .where(
      and(
        eq(workshopWorkOrders.workshopId, workshopId),
        isNull(workshopWorkOrders.archivedAt),
        sql`${workshopWorkOrders.status} not in ('completed', 'canceled')`,
      ),
    );

  const [completedWo] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopWorkOrders)
    .where(
      and(
        eq(workshopWorkOrders.workshopId, workshopId),
        isNull(workshopWorkOrders.archivedAt),
        eq(workshopWorkOrders.status, "completed"),
      ),
    );

  const [records] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopServiceRecords)
    .where(
      and(
        eq(workshopServiceRecords.workshopId, workshopId),
        isNull(workshopServiceRecords.archivedAt),
      ),
    );

  const start = new Date();
  start.setDate(1);
  const startStr = start.toISOString().slice(0, 10);
  const [revenue] = await db
    .select({
      total: sql<string>`coalesce(sum(${workshopServiceRecords.totalCost}), 0)`,
    })
    .from(workshopServiceRecords)
    .where(
      and(
        eq(workshopServiceRecords.workshopId, workshopId),
        isNull(workshopServiceRecords.archivedAt),
        sql`${workshopServiceRecords.servedAt} >= ${startStr}`,
      ),
    );

  const byStatus = await db
    .select({
      status: workshopWorkOrders.status,
      count: sql<number>`count(*)::int`,
    })
    .from(workshopWorkOrders)
    .where(
      and(
        eq(workshopWorkOrders.workshopId, workshopId),
        isNull(workshopWorkOrders.archivedAt),
      ),
    )
    .groupBy(workshopWorkOrders.status);

  return {
    customers: Number(customers?.count ?? 0),
    vehicles: Number(vehicles?.count ?? 0),
    openWorkOrders: Number(openWo?.count ?? 0),
    completedWorkOrders: Number(completedWo?.count ?? 0),
    records: Number(records?.count ?? 0),
    revenueMonth: Number(revenue?.total ?? 0),
    byStatus: byStatus.map((r: { status: string; count: number }) => ({
      status: r.status,
      count: Number(r.count),
    })),
  };
}
