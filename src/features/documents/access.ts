import { and, eq, like, or } from "drizzle-orm";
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
 * (`/media/...`, `/api/files/...`, `/uploads/...`, absolute), so match
 * exact same-origin paths plus a suffix ending in `/{key}`.
 */
export async function userOwnsStoredFile(
  userId: string,
  key: string,
): Promise<boolean> {
  if (!isSafeStorageKey(key)) return false;

  const db = await getDb();
  const urlMatch = or(
    eq(vehicleDocuments.url, `/media/${key}`),
    eq(vehicleDocuments.url, `/api/files/${key}`),
    eq(vehicleDocuments.url, `/uploads/${key}`),
    like(vehicleDocuments.url, `%/${key}`),
  );

  const documentRows = await db
    .select({ id: vehicleDocuments.id })
    .from(vehicleDocuments)
    .innerJoin(vehicles, eq(vehicleDocuments.vehicleId, vehicles.id))
    .where(and(urlMatch, eq(vehicles.userId, userId)))
    .limit(1);
  if (documentRows.length > 0) return true;

  const attachmentUrlMatch = or(
    eq(serviceAttachments.url, `/media/${key}`),
    eq(serviceAttachments.url, `/api/files/${key}`),
    eq(serviceAttachments.url, `/uploads/${key}`),
    like(serviceAttachments.url, `%/${key}`),
  );

  const attachmentRows = await db
    .select({ id: serviceAttachments.id })
    .from(serviceAttachments)
    .innerJoin(
      serviceRecords,
      eq(serviceAttachments.serviceRecordId, serviceRecords.id),
    )
    .innerJoin(vehicles, eq(serviceRecords.vehicleId, vehicles.id))
    .where(and(attachmentUrlMatch, eq(vehicles.userId, userId)))
    .limit(1);

  return attachmentRows.length > 0;
}
