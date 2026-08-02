/**
 * S3-compatible object storage client (AWS S3 / Cloudflare R2 / MinIO).
 * Scaffold only — no upload/download implementation yet.
 */

export type StorageObjectRef = {
  bucket: string;
  key: string;
};

export function getStorageConfig() {
  throw new Error(
    "Storage is not configured yet. Set STORAGE_* variables in `.env.local`.",
  );
}

export async function createPresignedUploadUrl(_key: string): Promise<string> {
  void _key;
  throw new Error("Presigned upload not implemented yet.");
}

export async function createPresignedDownloadUrl(_key: string): Promise<string> {
  void _key;
  throw new Error("Presigned download not implemented yet.");
}
