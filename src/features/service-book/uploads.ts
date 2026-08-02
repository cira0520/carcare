import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "services");
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const PDF_TYPE = "application/pdf";
const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_PDF = 10 * 1024 * 1024;

async function saveFile(
  file: File,
  ext: string,
): Promise<{ url: string; fileName: string; mime: string; sizeBytes: number }> {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const filename = `${randomUUID()}.${ext}`;
  const fullPath = path.join(UPLOAD_DIR, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(fullPath, buffer);
  return {
    url: `/uploads/services/${filename}`,
    fileName: file.name || filename,
    mime: file.type,
    sizeBytes: file.size,
  };
}

export async function saveServiceImage(file: File) {
  if (!IMAGE_TYPES.has(file.type)) throw new Error("INVALID_IMAGE_TYPE");
  if (file.size > MAX_IMAGE) throw new Error("IMAGE_TOO_LARGE");
  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  return { ...await saveFile(file, ext), kind: "image" as const };
}

export async function saveServicePdf(file: File) {
  if (file.type !== PDF_TYPE) throw new Error("INVALID_PDF_TYPE");
  if (file.size > MAX_PDF) throw new Error("PDF_TOO_LARGE");
  return { ...await saveFile(file, "pdf"), kind: "pdf" as const };
}

export async function deleteServiceUpload(url: string | null | undefined) {
  if (!url?.startsWith("/uploads/services/")) return;
  const fullPath = path.join(UPLOAD_DIR, path.basename(url));
  try {
    await unlink(fullPath);
  } catch {
    // ignore
  }
}
