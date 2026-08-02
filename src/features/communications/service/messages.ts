import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopMessageAttempts,
  workshopMessages,
  type CommChannel,
  type CommMessageStatus,
  type WorkshopMessage,
} from "@/lib/db/schema/communications";
import { workshopCustomers } from "@/lib/db/schema/workshop";

export async function listMessages(
  workshopId: string,
  opts?: { status?: CommMessageStatus | CommMessageStatus[]; limit?: number },
): Promise<WorkshopMessage[]> {
  const db = await getDb();
  const conditions = [eq(workshopMessages.workshopId, workshopId)];
  if (opts?.status) {
    const statuses = Array.isArray(opts.status) ? opts.status : [opts.status];
    conditions.push(inArray(workshopMessages.status, statuses));
  }
  return db
    .select()
    .from(workshopMessages)
    .where(and(...conditions))
    .orderBy(desc(workshopMessages.createdAt))
    .limit(opts?.limit ?? 100);
}

export async function getMessage(
  workshopId: string,
  messageId: string,
): Promise<WorkshopMessage | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshopMessages)
    .where(
      and(
        eq(workshopMessages.id, messageId),
        eq(workshopMessages.workshopId, workshopId),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function listMessageAttempts(messageId: string) {
  const db = await getDb();
  return db
    .select()
    .from(workshopMessageAttempts)
    .where(eq(workshopMessageAttempts.messageId, messageId))
    .orderBy(desc(workshopMessageAttempts.createdAt));
}

export async function getNotificationCenterCounts(workshopId: string) {
  const db = await getDb();
  const rows = await db
    .select({
      status: workshopMessages.status,
      count: sql<number>`count(*)::int`,
    })
    .from(workshopMessages)
    .where(eq(workshopMessages.workshopId, workshopId))
    .groupBy(workshopMessages.status);

  const map: Record<string, number> = {};
  for (const r of rows as Array<{ status: string; count: number }>) {
    map[r.status] = Number(r.count);
  }
  return {
    sent: (map.sent || 0) + (map.delivered || 0) + (map.read || 0),
    failed: map.failed || 0,
    scheduled: map.scheduled || 0,
    pending: (map.pending || 0) + (map.queued || 0) + (map.sending || 0),
  };
}

export function resolveRecipientAddress(
  customer: {
    email: string | null;
    phone: string | null;
    whatsappPhone: string | null;
    viberPhone: string | null;
  },
  channel: CommChannel,
): string | null {
  switch (channel) {
    case "email":
      return customer.email?.trim() || null;
    case "whatsapp":
      return customer.whatsappPhone?.trim() || customer.phone?.trim() || null;
    case "viber":
      return customer.viberPhone?.trim() || customer.phone?.trim() || null;
    case "sms":
      return customer.phone?.trim() || null;
    case "push":
      return customer.email?.trim() || customer.phone?.trim() || null;
    default:
      return null;
  }
}

export async function getCustomerForComm(
  workshopId: string,
  customerId: string,
) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshopCustomers)
    .where(
      and(
        eq(workshopCustomers.id, customerId),
        eq(workshopCustomers.workshopId, workshopId),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}
