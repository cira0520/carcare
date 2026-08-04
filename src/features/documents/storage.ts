import { randomUUID } from "crypto";
import type { DocumentType } from "@/lib/db/schema/vehicle-documents";
import {
  deletePublicObject,
  uploadPublicObject,
} from "@/lib/storage/s3";
import { assertFileMatchesMime } from "@/lib/storage/file-signature";
import { allowedMimesForType, PDF_TYPE } from "./mime";

const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_PDF = 10 * 1024 * 1024;

function extForMime(mime: string) {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "application/pdf") return "pdf";
  return "jpg";
}

export { allowedMimesForType };

export async function saveVehicleDocumentFile(
  file: File,
  type: DocumentType,
): Promise<{ url: string; fileName: string; mime: string; sizeBytes: number }> {
  const allowed = allowedMimesForType(type);
  if (!allowed.has(file.type)) {
    throw new Error("INVALID_FILE_TYPE");
  }

  const max = file.type === PDF_TYPE ? MAX_PDF : MAX_IMAGE;
  if (file.size > max) {
    throw new Error(file.type === PDF_TYPE ? "PDF_TOO_LARGE" : "IMAGE_TOO_LARGE");
  }

  const filename = `${randomUUID()}.${extForMime(file.type)}`;
  const key = `documents/${filename}`;
  const body = Buffer.from(await file.arrayBuffer());
  assertFileMatchesMime(body, file.type);
  const url = await uploadPublicObject({
    key,
    body,
    contentType: file.type,
  });

  return {
    url,
    fileName: file.name || filename,
    mime: file.type,
    sizeBytes: file.size,
  };
}

export async function deleteVehicleDocumentFile(url: string | null | undefined) {
  await deletePublicObject(url);
}
