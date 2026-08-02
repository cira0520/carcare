import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import {
  workshopMembers,
  type WorkshopMember,
  type WorkshopRole,
} from "@/lib/db/schema/workshop";
import { resolveWorkshopPlanEntitlements } from "@/features/billing/plan-catalog";
import { writeAudit } from "./workshops";
import { workshops } from "@/lib/db/schema/workshop";

export async function listMembers(
  workshopId: string,
): Promise<(WorkshopMember & { email: string; name: string | null })[]> {
  const db = await getDb();
  const rows = await db
    .select({
      member: workshopMembers,
      email: users.email,
      name: users.name,
    })
    .from(workshopMembers)
    .innerJoin(users, eq(workshopMembers.userId, users.id))
    .where(eq(workshopMembers.workshopId, workshopId));

  return rows.map((r: {
    member: WorkshopMember;
    email: string;
    name: string | null;
  }) => ({
    ...r.member,
    email: r.email,
    name: r.name,
  }));
}

export async function inviteMemberByEmail(
  workshopId: string,
  actorUserId: string,
  email: string,
  role: WorkshopRole,
): Promise<void> {
  const db = await getDb();
  const planRows = await db
    .select({ plan: workshops.plan })
    .from(workshops)
    .where(eq(workshops.id, workshopId))
    .limit(1);
  const entitlements = await resolveWorkshopPlanEntitlements(
    planRows[0]?.plan,
  );
  const members = await listMembers(workshopId);
  if (
    entitlements.maxUsers != null &&
    members.length >= entitlements.maxUsers
  ) {
    throw new Error("PLAN_LIMIT_USERS");
  }

  const userRows = await db
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()))
    .limit(1);
  const user = userRows[0];
  if (!user) throw new Error("USER_NOT_FOUND");

  const existing = await db
    .select()
    .from(workshopMembers)
    .where(
      and(
        eq(workshopMembers.workshopId, workshopId),
        eq(workshopMembers.userId, user.id),
      ),
    )
    .limit(1);
  if (existing[0]) throw new Error("ALREADY_MEMBER");

  await db.insert(workshopMembers).values({
    workshopId,
    userId: user.id,
    role,
  });

  await writeAudit({
    workshopId,
    actorUserId,
    action: "member.invited",
    entityType: "member",
    entityId: user.id,
    meta: { role, email },
  });
}
