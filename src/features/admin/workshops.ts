import { and, desc, eq, ilike, isNull, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopCustomers,
  workshopMembers,
  workshopServiceRecords,
  workshopVehicles,
  workshops,
  type WorkshopPlan,
} from "@/lib/db/schema/workshop";
import { writeAuditLog } from "./audit";

export async function listWorkshopsAdmin(filters: {
  q?: string;
  plan?: string;
  page?: number;
  pageSize?: number;
} = {}) {
  const db = await getDb();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(10, filters.pageSize ?? 25));
  const offset = (page - 1) * pageSize;

  const conditions = [];
  if (filters.q?.trim()) {
    const q = `%${filters.q.trim()}%`;
    conditions.push(
      or(
        ilike(workshops.name, q),
        ilike(workshops.slug, q),
        ilike(workshops.city, q),
        ilike(workshops.email, q),
      )!,
    );
  }
  if (filters.plan) conditions.push(eq(workshops.plan, filters.plan));

  const where = conditions.length ? and(...conditions) : undefined;

  const [totalRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshops)
    .where(where);

  const rows = await db
    .select({
      id: workshops.id,
      name: workshops.name,
      slug: workshops.slug,
      city: workshops.city,
      country: workshops.country,
      plan: workshops.plan,
      employeeCount: workshops.employeeCount,
      archivedAt: workshops.archivedAt,
      createdAt: workshops.createdAt,
      email: workshops.email,
    })
    .from(workshops)
    .where(where)
    .orderBy(desc(workshops.createdAt))
    .limit(pageSize)
    .offset(offset);

  return { rows, total: totalRow?.count ?? 0, page, pageSize };
}

export async function getWorkshopAdminDetail(id: string) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshops)
    .where(eq(workshops.id, id))
    .limit(1);
  const workshop = rows[0];
  if (!workshop) return null;

  const [members] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopMembers)
    .where(eq(workshopMembers.workshopId, id));
  const [customers] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopCustomers)
    .where(
      and(
        eq(workshopCustomers.workshopId, id),
        isNull(workshopCustomers.archivedAt),
      ),
    );
  const [vehicles] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopVehicles)
    .where(eq(workshopVehicles.workshopId, id));
  const [records] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopServiceRecords)
    .where(eq(workshopServiceRecords.workshopId, id));

  return {
    workshop,
    stats: {
      members: members?.count ?? 0,
      customers: customers?.count ?? 0,
      vehicles: vehicles?.count ?? 0,
      records: records?.count ?? 0,
    },
  };
}

export async function updateWorkshopAdmin(
  adminId: string,
  workshopId: string,
  patch: { plan?: WorkshopPlan; name?: string; archived?: boolean },
  ip?: string,
) {
  const db = await getDb();
  const before = await getWorkshopAdminDetail(workshopId);
  if (!before) throw new Error("not_found");

  await db
    .update(workshops)
    .set({
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...(patch.plan !== undefined ? { plan: patch.plan } : {}),
      ...(patch.archived === true
        ? { archivedAt: new Date() }
        : patch.archived === false
          ? { archivedAt: null }
          : {}),
      updatedAt: new Date(),
    })
    .where(eq(workshops.id, workshopId));

  await writeAuditLog({
    adminId,
    action: "workshop.update",
    entityType: "workshop",
    entityId: workshopId,
    meta: { before: { plan: before.workshop.plan }, patch },
    ip,
  });
}

export async function exportWorkshopsCsv(): Promise<string> {
  const db = await getDb();
  const rows = await db
    .select({
      id: workshops.id,
      name: workshops.name,
      slug: workshops.slug,
      city: workshops.city,
      country: workshops.country,
      plan: workshops.plan,
      createdAt: workshops.createdAt,
    })
    .from(workshops)
    .orderBy(desc(workshops.createdAt))
    .limit(10_000);
  const header = "id,name,slug,city,country,plan,created_at";
  const lines = rows.map(
    (r: {
      id: string;
      name: string;
      slug: string;
      city: string | null;
      country: string | null;
      plan: string;
      createdAt: Date | null;
    }) =>
      [
        r.id,
        JSON.stringify(r.name),
        r.slug,
        JSON.stringify(r.city ?? ""),
        r.country ?? "",
        r.plan,
        r.createdAt?.toISOString() ?? "",
      ].join(","),
  );
  return [header, ...lines].join("\n");
}
