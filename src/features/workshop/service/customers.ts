import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopCustomers,
  workshopVehicles,
  type WorkshopCustomer,
} from "@/lib/db/schema/workshop";
import { writeAudit } from "./workshops";

export type CustomerInput = {
  firstName: string;
  lastName: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  notes?: string | null;
  status?: string;
  whatsappPhone?: string | null;
  viberPhone?: string | null;
  preferredChannel?: string | null;
  allowedChannelsJson?: string | null;
  marketingConsent?: boolean;
  transactionalConsent?: boolean;
  locale?: string | null;
};

export async function listCustomers(
  workshopId: string,
): Promise<WorkshopCustomer[]> {
  const db = await getDb();
  return db
    .select()
    .from(workshopCustomers)
    .where(
      and(
        eq(workshopCustomers.workshopId, workshopId),
        isNull(workshopCustomers.archivedAt),
      ),
    )
    .orderBy(desc(workshopCustomers.createdAt));
}

export async function getCustomer(
  workshopId: string,
  customerId: string,
): Promise<WorkshopCustomer | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshopCustomers)
    .where(
      and(
        eq(workshopCustomers.id, customerId),
        eq(workshopCustomers.workshopId, workshopId),
        isNull(workshopCustomers.archivedAt),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function createCustomer(
  workshopId: string,
  actorUserId: string,
  input: CustomerInput,
): Promise<WorkshopCustomer> {
  const db = await getDb();
  const rows = await db
    .insert(workshopCustomers)
    .values({
      workshopId,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      phone: input.phone?.trim() || null,
      email: input.email?.trim() || null,
      address: input.address?.trim() || null,
      notes: input.notes?.trim() || null,
      status: input.status || "active",
      whatsappPhone: input.whatsappPhone?.trim() || null,
      viberPhone: input.viberPhone?.trim() || null,
      preferredChannel: input.preferredChannel || "whatsapp",
      allowedChannelsJson:
        input.allowedChannelsJson ||
        '["whatsapp","email","viber","push","sms"]',
      marketingConsent: input.marketingConsent ?? false,
      transactionalConsent: input.transactionalConsent ?? true,
      consentAt:
        input.marketingConsent || input.transactionalConsent !== false
          ? new Date()
          : null,
      locale: input.locale || "sr",
    })
    .returning();
  const row = rows[0];
  if (!row) throw new Error("CREATE_FAILED");
  await writeAudit({
    workshopId,
    actorUserId,
    action: "customer.created",
    entityType: "customer",
    entityId: row.id,
  });
  return row;
}

export async function updateCustomer(
  workshopId: string,
  customerId: string,
  actorUserId: string,
  input: CustomerInput,
): Promise<void> {
  const db = await getDb();
  await db
    .update(workshopCustomers)
    .set({
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      phone: input.phone?.trim() || null,
      email: input.email?.trim() || null,
      address: input.address?.trim() || null,
      notes: input.notes?.trim() || null,
      status: input.status || "active",
      ...(input.whatsappPhone !== undefined
        ? { whatsappPhone: input.whatsappPhone?.trim() || null }
        : {}),
      ...(input.viberPhone !== undefined
        ? { viberPhone: input.viberPhone?.trim() || null }
        : {}),
      ...(input.preferredChannel !== undefined
        ? { preferredChannel: input.preferredChannel || "whatsapp" }
        : {}),
      ...(input.allowedChannelsJson !== undefined
        ? { allowedChannelsJson: input.allowedChannelsJson }
        : {}),
      ...(input.marketingConsent !== undefined
        ? {
            marketingConsent: input.marketingConsent,
            consentAt: new Date(),
            unsubscribedAt: input.marketingConsent ? null : new Date(),
          }
        : {}),
      ...(input.transactionalConsent !== undefined
        ? { transactionalConsent: input.transactionalConsent }
        : {}),
      ...(input.locale !== undefined
        ? { locale: input.locale || "sr" }
        : {}),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(workshopCustomers.id, customerId),
        eq(workshopCustomers.workshopId, workshopId),
      ),
    );
  await writeAudit({
    workshopId,
    actorUserId,
    action: "customer.updated",
    entityType: "customer",
    entityId: customerId,
  });
}

export async function archiveCustomer(
  workshopId: string,
  customerId: string,
  actorUserId: string,
): Promise<void> {
  const db = await getDb();
  await db
    .update(workshopCustomers)
    .set({ archivedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(workshopCustomers.id, customerId),
        eq(workshopCustomers.workshopId, workshopId),
      ),
    );
  await writeAudit({
    workshopId,
    actorUserId,
    action: "customer.archived",
    entityType: "customer",
    entityId: customerId,
  });
}

export async function countCustomerVehicles(
  workshopId: string,
  customerId: string,
): Promise<number> {
  const db = await getDb();
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopVehicles)
    .where(
      and(
        eq(workshopVehicles.workshopId, workshopId),
        eq(workshopVehicles.customerId, customerId),
        isNull(workshopVehicles.archivedAt),
      ),
    );
  return Number(rows[0]?.count ?? 0);
}

export async function countActiveCustomers(
  workshopId: string,
): Promise<number> {
  const db = await getDb();
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopCustomers)
    .where(
      and(
        eq(workshopCustomers.workshopId, workshopId),
        isNull(workshopCustomers.archivedAt),
      ),
    );
  return Number(rows[0]?.count ?? 0);
}
