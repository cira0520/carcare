import { randomUUID } from "crypto";
import {
  deletePublicObject,
  uploadPublicObject,
} from "@/lib/storage/s3";
import { assertFileMatchesMime } from "@/lib/storage/file-signature";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function saveVehiclePhoto(file: File): Promise<string> {
  if (!ALLOWED.has(file.type)) {
    throw new Error("INVALID_IMAGE_TYPE");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("IMAGE_TOO_LARGE");
  }

  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const key = `vehicles/${randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  assertFileMatchesMime(buffer, file.type);
  return uploadPublicObject({
    key,
    body: buffer,
    contentType: file.type,
  });
}

export async function deleteVehiclePhoto(photoUrl: string | null | undefined) {
  await deletePublicObject(photoUrl);
}
