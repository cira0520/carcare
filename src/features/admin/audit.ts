import { getDb } from "@/lib/db/client";
import { platformAuditLogs } from "@/lib/db/schema/admin";

export async function writeAuditLog(input: {
  adminId: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  meta?: Record<string, unknown>;
  ip?: string | null;
}) {
  const db = await getDb();
  await db.insert(platformAuditLogs).values({
    adminId: input.adminId,
    action: input.action,
    entityType: input.entityType ?? null,
    entityId: input.entityId ?? null,
    metaJson: input.meta ? JSON.stringify(input.meta) : null,
    ip: input.ip ?? null,
  });
}
