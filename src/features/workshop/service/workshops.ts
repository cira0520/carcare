import { randomBytes } from "crypto";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopAuditLogs,
  workshopMembers,
  workshops,
  type Workshop,
  type WorkshopType,
} from "@/lib/db/schema/workshop";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

export async function writeAudit(input: {
  workshopId: string;
  actorUserId?: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  meta?: unknown;
}) {
  const db = await getDb();
  await db.insert(workshopAuditLogs).values({
    workshopId: input.workshopId,
    actorUserId: input.actorUserId ?? null,
    action: input.action,
    entityType: input.entityType ?? null,
    entityId: input.entityId ?? null,
    metaJson: input.meta ? JSON.stringify(input.meta) : null,
  });
}

export type CreateWorkshopInput = {
  name: string;
  type: WorkshopType;
  specializations?: string;
  taxId?: string | null;
  companyNumber?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  hoursJson?: string | null;
  description?: string | null;
  employeeCount?: number | null;
};

export async function createWorkshopForOwner(
  userId: string,
  input: CreateWorkshopInput,
): Promise<Workshop> {
  const db = await getDb();
  let slug = slugify(input.name) || "workshop";
  const existing = await db
    .select({ id: workshops.id })
    .from(workshops)
    .where(eq(workshops.slug, slug))
    .limit(1);
  if (existing[0]) {
    slug = `${slug}-${randomBytes(3).toString("hex")}`;
  }

  const rows = await db
    .insert(workshops)
    .values({
      slug,
      name: input.name.trim(),
      type: input.type,
      specializations: input.specializations?.trim() || null,
      taxId: input.taxId?.trim() || null,
      companyNumber: input.companyNumber?.trim() || null,
      address: input.address?.trim() || null,
      city: input.city?.trim() || null,
      country: input.country?.trim() || null,
      phone: input.phone?.trim() || null,
      email: input.email?.trim() || null,
      website: input.website?.trim() || null,
      hoursJson: input.hoursJson || null,
      description: input.description?.trim() || null,
      employeeCount: input.employeeCount ?? null,
      plan: "starter",
    })
    .returning();

  const workshop = rows[0];
  if (!workshop) throw new Error("CREATE_FAILED");

  await db.insert(workshopMembers).values({
    workshopId: workshop.id,
    userId,
    role: "owner",
  });

  await writeAudit({
    workshopId: workshop.id,
    actorUserId: userId,
    action: "workshop.created",
    entityType: "workshop",
    entityId: workshop.id,
  });

  return workshop;
}

export async function getWorkshopBySlug(
  slug: string,
): Promise<Workshop | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshops)
    .where(and(eq(workshops.slug, slug), isNull(workshops.archivedAt)))
    .limit(1);
  return rows[0] ?? null;
}

export async function updateWorkshop(
  workshopId: string,
  patch: Partial<CreateWorkshopInput> & { logoUrl?: string | null },
): Promise<void> {
  const db = await getDb();
  await db
    .update(workshops)
    .set({
      ...(patch.name != null ? { name: patch.name.trim() } : {}),
      ...(patch.type != null ? { type: patch.type } : {}),
      ...(patch.specializations !== undefined
        ? { specializations: patch.specializations?.trim() || null }
        : {}),
      ...(patch.taxId !== undefined
        ? { taxId: patch.taxId?.trim() || null }
        : {}),
      ...(patch.companyNumber !== undefined
        ? { companyNumber: patch.companyNumber?.trim() || null }
        : {}),
      ...(patch.address !== undefined
        ? { address: patch.address?.trim() || null }
        : {}),
      ...(patch.city !== undefined ? { city: patch.city?.trim() || null } : {}),
      ...(patch.country !== undefined
        ? { country: patch.country?.trim() || null }
        : {}),
      ...(patch.phone !== undefined
        ? { phone: patch.phone?.trim() || null }
        : {}),
      ...(patch.email !== undefined
        ? { email: patch.email?.trim() || null }
        : {}),
      ...(patch.website !== undefined
        ? { website: patch.website?.trim() || null }
        : {}),
      ...(patch.hoursJson !== undefined ? { hoursJson: patch.hoursJson } : {}),
      ...(patch.description !== undefined
        ? { description: patch.description?.trim() || null }
        : {}),
      ...(patch.employeeCount !== undefined
        ? { employeeCount: patch.employeeCount }
        : {}),
      ...(patch.logoUrl !== undefined ? { logoUrl: patch.logoUrl } : {}),
      updatedAt: new Date(),
    })
    .where(eq(workshops.id, workshopId));
}

export async function countCompletedRepairs(
  workshopId: string,
): Promise<number> {
  const db = await getDb();
  const { workshopServiceRecords } = await import("@/lib/db/schema/workshop");
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopServiceRecords)
    .where(
      and(
        eq(workshopServiceRecords.workshopId, workshopId),
        isNull(workshopServiceRecords.archivedAt),
      ),
    );
  return Number(rows[0]?.count ?? 0);
}

export async function listRecentAudit(workshopId: string, limit = 20) {
  const db = await getDb();
  return db
    .select()
    .from(workshopAuditLogs)
    .where(eq(workshopAuditLogs.workshopId, workshopId))
    .orderBy(desc(workshopAuditLogs.createdAt))
    .limit(limit);
}
