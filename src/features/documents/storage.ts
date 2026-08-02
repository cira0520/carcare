import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import type { DocumentType } from "@/lib/db/schema/vehicle-documents";
import { allowedMimesForType, PDF_TYPE } from "./mime";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "documents");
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
    throw new Error(
      file.type === PDF_TYPE || type === "receipt_pdf"
        ? "INVALID_FILE_TYPE"
        : "INVALID_FILE_TYPE",
    );
  }

  const max = file.type === PDF_TYPE ? MAX_PDF : MAX_IMAGE;
  if (file.size > max) {
    throw new Error(file.type === PDF_TYPE ? "PDF_TOO_LARGE" : "IMAGE_TOO_LARGE");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const filename = `${randomUUID()}.${extForMime(file.type)}`;
  const fullPath = path.join(UPLOAD_DIR, filename);
  await writeFile(fullPath, Buffer.from(await file.arrayBuffer()));

  return {
    url: `/uploads/documents/${filename}`,
    fileName: file.name || filename,
    mime: file.type,
    sizeBytes: file.size,
  };
}

export async function deleteVehicleDocumentFile(url: string | null | undefined) {
  if (!url?.startsWith("/uploads/documents/")) return;
  try {
    await unlink(path.join(UPLOAD_DIR, path.basename(url)));
  } catch {
    // ignore missing
  }
}
