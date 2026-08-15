import { getDb } from "@/lib/db/client";
import { truthAuditEvents } from "@/lib/db/schema";
import type { AuditEventType } from "@/lib/db/constants/truth-engine";

export async function appendTruthAuditEvent(input: {
  vehicleId: string;
  eventType: AuditEventType;
  entityType: string;
  entityId?: string | null;
  actorUserId?: string | null;
  previousValue?: Record<string, unknown> | null;
  newValue?: Record<string, unknown> | null;
  reason?: string | null;
  contentHash?: string | null;
}) {
  const db = await getDb();
  const inserted = await db
    .insert(truthAuditEvents)
    .values({
      vehicleId: input.vehicleId,
      eventType: input.eventType,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      actorUserId: input.actorUserId ?? null,
      previousValue: input.previousValue ?? null,
      newValue: input.newValue ?? null,
      reason: input.reason ?? null,
      contentHash: input.contentHash ?? null,
    })
    .returning();
  return inserted[0];
}

export async function listTruthAuditForVehicle(
  vehicleId: string,
  limit = 100,
) {
  const db = await getDb();
  const { desc, eq } = await import("drizzle-orm");
  return db
    .select()
    .from(truthAuditEvents)
    .where(eq(truthAuditEvents.vehicleId, vehicleId))
    .orderBy(desc(truthAuditEvents.createdAt))
    .limit(limit);
}
