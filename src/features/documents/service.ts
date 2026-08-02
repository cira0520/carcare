import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  vehicleDocuments,
  type VehicleDocument,
} from "@/lib/db/schema";
import { getVehicleForUser } from "@/features/vehicles/service";
import { deleteVehicleDocumentFile } from "./storage";
import type { DocumentInput } from "./validators";

export async function listDocumentsForVehicle(
  userId: string,
  vehicleId: string,
): Promise<VehicleDocument[]> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return [];

  const db = await getDb();
  return db
    .select()
    .from(vehicleDocuments)
    .where(eq(vehicleDocuments.vehicleId, vehicleId))
    .orderBy(desc(vehicleDocuments.createdAt));
}

export async function getDocumentForUser(
  userId: string,
  documentId: string,
): Promise<VehicleDocument | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(vehicleDocuments)
    .where(eq(vehicleDocuments.id, documentId))
    .limit(1);

  const doc = rows[0];
  if (!doc) return null;

  const vehicle = await getVehicleForUser(userId, doc.vehicleId);
  if (!vehicle) return null;
  return doc;
}

export async function createVehicleDocument(
  userId: string,
  vehicleId: string,
  input: DocumentInput,
  file: {
    url: string;
    fileName: string;
    mime: string;
    sizeBytes: number;
  },
): Promise<VehicleDocument> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const db = await getDb();
  const inserted = await db
    .insert(vehicleDocuments)
    .values({
      vehicleId,
      type: input.type,
      title: input.title?.trim() ? input.title.trim() : null,
      url: file.url,
      fileName: file.fileName,
      mime: file.mime,
      sizeBytes: file.sizeBytes,
    })
    .returning();

  const doc = inserted[0];
  if (!doc) throw new Error("CREATE_FAILED");
  return doc;
}

export async function deleteVehicleDocument(
  userId: string,
  documentId: string,
): Promise<{ vehicleId: string } | null> {
  const existing = await getDocumentForUser(userId, documentId);
  if (!existing) return null;

  const db = await getDb();
  await db
    .delete(vehicleDocuments)
    .where(
      and(
        eq(vehicleDocuments.id, documentId),
        eq(vehicleDocuments.vehicleId, existing.vehicleId),
      ),
    );

  await deleteVehicleDocumentFile(existing.url);
  return { vehicleId: existing.vehicleId };
}
