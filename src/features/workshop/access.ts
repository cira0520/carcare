import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopMembers,
  workshops,
  type Workshop,
  type WorkshopMember,
  type WorkshopRole,
} from "@/lib/db/schema/workshop";
import {
  roleHasPermission,
  type WorkshopPermission,
} from "./rbac";

export type WorkshopAccess = {
  workshop: Workshop;
  membership: WorkshopMember;
  role: WorkshopRole;
};

export async function listMembershipsForUser(
  userId: string,
): Promise<WorkshopAccess[]> {
  const db = await getDb();
  const rows = await db
    .select({
      membership: workshopMembers,
      workshop: workshops,
    })
    .from(workshopMembers)
    .innerJoin(workshops, eq(workshopMembers.workshopId, workshops.id))
    .where(
      and(eq(workshopMembers.userId, userId), isNull(workshops.archivedAt)),
    );

  return rows.map((r: { membership: WorkshopMember; workshop: Workshop }) => ({
    workshop: r.workshop,
    membership: r.membership,
    role: r.membership.role as WorkshopRole,
  }));
}

export async function getWorkshopAccess(
  userId: string,
  workshopId: string,
): Promise<WorkshopAccess | null> {
  const db = await getDb();
  const rows = await db
    .select({
      membership: workshopMembers,
      workshop: workshops,
    })
    .from(workshopMembers)
    .innerJoin(workshops, eq(workshopMembers.workshopId, workshops.id))
    .where(
      and(
        eq(workshopMembers.userId, userId),
        eq(workshopMembers.workshopId, workshopId),
        isNull(workshops.archivedAt),
      ),
    )
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  return {
    workshop: row.workshop,
    membership: row.membership,
    role: row.membership.role as WorkshopRole,
  };
}

export async function requireWorkshopPermission(
  userId: string,
  workshopId: string,
  permission: WorkshopPermission,
): Promise<WorkshopAccess> {
  const access = await getWorkshopAccess(userId, workshopId);
  if (!access) throw new Error("WORKSHOP_FORBIDDEN");
  if (!roleHasPermission(access.role, permission)) {
    throw new Error("WORKSHOP_FORBIDDEN");
  }
  return access;
}

/** Active workshop for session: first membership, or null. */
export async function getPrimaryWorkshopAccess(
  userId: string,
): Promise<WorkshopAccess | null> {
  const list = await listMembershipsForUser(userId);
  return list[0] ?? null;
}
