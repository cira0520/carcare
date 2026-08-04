import { and, count, desc, eq, gte, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { aiUsageMonths } from "@/lib/db/schema/ai-advisor";
import { vehicles } from "@/lib/db/schema/vehicles";
import { users } from "@/lib/db/schema/users";
import {
  workshopMembers,
  workshopServiceRecords,
  workshops,
  workshopWorkOrders,
} from "@/lib/db/schema/workshop";
import { resolveAllUserPlans, resolveAllWorkshopPlans } from "@/features/billing/plan-catalog";

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function startOfWeek(d = new Date()) {
  const x = startOfDay(d);
  const day = x.getDay();
  const diff = day === 0 ? 6 : day - 1;
  x.setDate(x.getDate() - diff);
  return x;
}

function startOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function yearMonth(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** ISO strings only — Date objects break postgres.js sql templates. */
function iso(d: Date) {
  return d.toISOString();
}

export async function getAdminDashboardMetrics() {
  const db = await getDb();
  const todayIso = iso(startOfDay());
  const weekIso = iso(startOfWeek());
  const monthIso = iso(startOfMonth());
  const activeDay = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const growthSince = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const ym = yearMonth();

  // These reads are independent; running them sequentially made the admin
  // dashboard wait on ~13 round trips before the first byte.
  const [
    userTotalsRows,
    byCountry,
    vehicleTotalRows,
    topMakes,
    topModels,
    b2bRows,
    employeeRows,
    recordRows,
    completedOrderRows,
    b2cPlans,
    b2bPlans,
    workshopPlanCounts,
    aiMonthRows,
    activeUsers30d,
    growthUsersRaw,
    growthWorkshopsRaw,
  ] = await Promise.all([
    db
      .select({
        total: sql<number>`count(*)::int`,
        active: sql<number>`count(*) filter (where ${users.status} = 'active' and ${users.deletedAt} is null)::int`,
        today: sql<number>`count(*) filter (where ${users.createdAt} >= ${todayIso}::timestamptz)::int`,
        week: sql<number>`count(*) filter (where ${users.createdAt} >= ${weekIso}::timestamptz)::int`,
        month: sql<number>`count(*) filter (where ${users.createdAt} >= ${monthIso}::timestamptz)::int`,
        free: sql<number>`count(*) filter (where ${users.plan} = 'free')::int`,
        premium: sql<number>`count(*) filter (where ${users.plan} = 'premium')::int`,
        pro: sql<number>`count(*) filter (where ${users.plan} = 'pro')::int`,
        canceled: sql<number>`count(*) filter (where ${users.stripeSubscriptionStatus} in ('canceled','unpaid'))::int`,
      })
      .from(users)
      .where(isNull(users.deletedAt)),
    db
      .select({
        country: users.country,
        count: sql<number>`count(*)::int`,
      })
      .from(users)
      .where(isNull(users.deletedAt))
      .groupBy(users.country)
      .orderBy(desc(sql`count(*)`))
      .limit(10),
    db
      .select({
        total: sql<number>`count(*)::int`,
        avgKm: sql<number>`coalesce(avg(${vehicles.currentKm}), 0)::int`,
      })
      .from(vehicles)
      .where(isNull(vehicles.archivedAt)),
    db
      .select({
        make: vehicles.make,
        count: sql<number>`count(*)::int`,
      })
      .from(vehicles)
      .where(isNull(vehicles.archivedAt))
      .groupBy(vehicles.make)
      .orderBy(desc(sql`count(*)`))
      .limit(8),
    db
      .select({
        make: vehicles.make,
        model: vehicles.model,
        count: sql<number>`count(*)::int`,
      })
      .from(vehicles)
      .where(isNull(vehicles.archivedAt))
      .groupBy(vehicles.make, vehicles.model)
      .orderBy(desc(sql`count(*)`))
      .limit(8),
    db
      .select({
        total: sql<number>`count(*)::int`,
        active: sql<number>`count(*) filter (where ${workshops.archivedAt} is null)::int`,
      })
      .from(workshops),
    db.select({ count: sql<number>`count(*)::int` }).from(workshopMembers),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(workshopServiceRecords),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(workshopWorkOrders)
      .where(eq(workshopWorkOrders.status, "completed")),
    resolveAllUserPlans(),
    resolveAllWorkshopPlans(),
    db
      .select({
        plan: workshops.plan,
        count: sql<number>`count(*)::int`,
      })
      .from(workshops)
      .where(isNull(workshops.archivedAt))
      .groupBy(workshops.plan),
    db
      .select({
        calls: sql<number>`coalesce(sum(${aiUsageMonths.usedCount}), 0)::int`,
      })
      .from(aiUsageMonths)
      .where(eq(aiUsageMonths.yearMonth, ym)),
    db
      .select({ count: count() })
      .from(users)
      .where(and(isNull(users.deletedAt), gte(users.lastActiveAt, activeDay))),
    db
      .select({ createdAt: users.createdAt })
      .from(users)
      .where(gte(users.createdAt, growthSince)),
    db
      .select({ createdAt: workshops.createdAt })
      .from(workshops)
      .where(gte(workshops.createdAt, growthSince)),
  ]);

  const userTotals = userTotalsRows[0];
  const vehicleTotals = vehicleTotalRows[0];
  const b2b = b2bRows[0];
  const employees = employeeRows[0];
  const records = recordRows[0];
  const completedOrders = completedOrderRows[0];
  const aiMonth = aiMonthRows[0];

  const mrr =
    (userTotals?.premium ?? 0) * (b2cPlans.premium.priceEur ?? 0) +
    (userTotals?.pro ?? 0) * (b2cPlans.pro.priceEur ?? 0);

  let b2bMrr = 0;
  for (const row of workshopPlanCounts) {
    const ent = b2bPlans[row.plan as keyof typeof b2bPlans];
    b2bMrr += (row.count ?? 0) * (ent?.priceEur ?? 0);
  }

  const totalMrr = mrr + b2bMrr;

  function bucketByDay(
    rows: { createdAt: Date | null }[],
  ): { day: string; count: number }[] {
    const map = new Map<string, number>();
    for (const r of rows) {
      if (!r.createdAt) continue;
      const day = r.createdAt.toISOString().slice(0, 10);
      map.set(day, (map.get(day) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, count]) => ({ day, count }));
  }

  const growthUsers = bucketByDay(growthUsersRaw);
  const growthWorkshops = bucketByDay(growthWorkshopsRaw);

  const paid = (userTotals?.premium ?? 0) + (userTotals?.pro ?? 0);
  const free = userTotals?.free ?? 0;
  const conversion =
    free + paid > 0 ? Math.round((paid / (free + paid)) * 1000) / 10 : 0;

  return {
    users: {
      total: userTotals?.total ?? 0,
      active: userTotals?.active ?? 0,
      active30d: activeUsers30d[0]?.count ?? 0,
      today: userTotals?.today ?? 0,
      week: userTotals?.week ?? 0,
      month: userTotals?.month ?? 0,
      byPlan: {
        free: userTotals?.free ?? 0,
        premium: userTotals?.premium ?? 0,
        pro: userTotals?.pro ?? 0,
      },
      canceled: userTotals?.canceled ?? 0,
      byCountry: byCountry.map((c: { country: string | null; count: number }) => ({
        country: c.country || "—",
        count: c.count,
      })),
    },
    vehicles: {
      total: vehicleTotals?.total ?? 0,
      avgKm: vehicleTotals?.avgKm ?? 0,
      topMakes,
      topModels,
    },
    b2b: {
      total: b2b?.total ?? 0,
      active: b2b?.active ?? 0,
      employees: employees?.count ?? 0,
      serviceRecords: records?.count ?? 0,
      completedRepairs: completedOrders?.count ?? 0,
    },
    finance: {
      mrr: Math.round(totalMrr * 100) / 100,
      arr: Math.round(totalMrr * 12 * 100) / 100,
      b2cMrr: Math.round(mrr * 100) / 100,
      b2bMrr: Math.round(b2bMrr * 100) / 100,
      activeSubscriptions:
        paid +
        workshopPlanCounts.reduce(
          (s: number, r: { plan: string; count: number }) =>
            s + (r.plan !== "starter" ? r.count : 0),
          0,
        ),
      canceledSubscriptions: userTotals?.canceled ?? 0,
      conversionRate: conversion,
    },
    ai: {
      monthCalls: aiMonth?.calls ?? 0,
      avgPerUser:
        (userTotals?.total ?? 0) > 0
          ? Math.round(((aiMonth?.calls ?? 0) / (userTotals?.total ?? 1)) * 10) /
            10
          : 0,
      estimatedCostEur:
        Math.round((aiMonth?.calls ?? 0) * 0.002 * 100) / 100,
    },
    charts: {
      userGrowth: growthUsers,
      workshopGrowth: growthWorkshops,
    },
  };
}
