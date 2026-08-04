import { and, eq, like } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  serviceAttachments,
  serviceRecords,
  vehicleDocuments,
  vehicles,
} from "@/lib/db/schema";
import { isSafeStorageKey } from "@/lib/storage/media-visibility";

/**
 * True when the storage key belongs to a document or service attachment
 * on a vehicle owned by this user. Stored URLs vary by deployment
 * (`/media/...`, `/uploads/...`, absolute), so match on the key suffix.
 */
export async function userOwnsStoredFile(
  userId: string,
  key: string,
): Promise<boolean> {
  if (!isSafeStorageKey(key)) return false;

  const db = await getDb();
  const suffix = `%${key}`;

  const documentRows = await db
    .select({ id: vehicleDocuments.id })
    .from(vehicleDocuments)
    .innerJoin(vehicles, eq(vehicleDocuments.vehicleId, vehicles.id))
    .where(and(like(vehicleDocuments.url, suffix), eq(vehicles.userId, userId)))
    .limit(1);
  if (documentRows.length > 0) return true;

  const attachmentRows = await db
    .select({ id: serviceAttachments.id })
    .from(serviceAttachments)
    .innerJoin(
      serviceRecords,
      eq(serviceAttachments.serviceRecordId, serviceRecords.id),
    )
    .innerJoin(vehicles, eq(serviceRecords.vehicleId, vehicles.id))
    .where(
      and(like(serviceAttachments.url, suffix), eq(vehicles.userId, userId)),
    )
    .limit(1);

  return attachmentRows.length > 0;
}
