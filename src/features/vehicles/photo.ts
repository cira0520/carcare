import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "vehicles");
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function saveVehiclePhoto(file: File): Promise<string> {
  if (!ALLOWED.has(file.type)) {
    throw new Error("INVALID_IMAGE_TYPE");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("IMAGE_TOO_LARGE");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });

  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const filename = `${randomUUID()}.${ext}`;
  const fullPath = path.join(UPLOAD_DIR, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(fullPath, buffer);

  return `/uploads/vehicles/${filename}`;
}

export async function deleteVehiclePhoto(photoUrl: string | null | undefined) {
  if (!photoUrl?.startsWith("/uploads/vehicles/")) return;
  const filename = path.basename(photoUrl);
  const fullPath = path.join(UPLOAD_DIR, filename);
  try {
    await unlink(fullPath);
  } catch {
    // ignore missing file
  }
}
