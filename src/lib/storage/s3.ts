/**
 * S3-compatible object storage (AWS S3 / Cloudflare R2 / MinIO).
 * Falls back to local `public/uploads` when STORAGE_* is not configured (local dev).
 */

import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

export type StorageObjectRef = {
  bucket: string;
  key: string;
};

type StorageConfig = {
  bucket: string;
  region: string;
  endpoint?: string;
  accessKeyId: string;
  secretAccessKey: string;
  forcePathStyle: boolean;
  publicUrl: string;
};

let client: S3Client | null = null;

function readConfig(): StorageConfig | null {
  const endpoint = process.env.STORAGE_ENDPOINT?.trim();
  const bucket = process.env.STORAGE_BUCKET?.trim();
  const accessKeyId = process.env.STORAGE_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.STORAGE_SECRET_ACCESS_KEY?.trim();
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) {
    return null;
  }

  const forcePathStyle =
    process.env.STORAGE_FORCE_PATH_STYLE === "true" ||
    process.env.STORAGE_FORCE_PATH_STYLE === "1";
  const publicUrl = (
    process.env.STORAGE_PUBLIC_URL?.trim() ||
    `${endpoint.replace(/\/$/, "")}/${bucket}`
  ).replace(/\/$/, "");

  return {
    bucket,
    region: process.env.STORAGE_REGION?.trim() || "auto",
    endpoint,
    accessKeyId,
    secretAccessKey,
    forcePathStyle,
    publicUrl,
  };
}

export function isObjectStorageConfigured(): boolean {
  return readConfig() !== null;
}

function getClient(config: StorageConfig): S3Client {
  if (!client) {
    client = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      forcePathStyle: config.forcePathStyle,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }
  return client;
}

export function getStorageConfig(): StorageConfig {
  const config = readConfig();
  if (!config) {
    throw new Error(
      "Storage is not configured. Set STORAGE_ENDPOINT, STORAGE_BUCKET, and credentials.",
    );
  }
  return config;
}

/**
 * Upload a public object. Returns a browser-reachable URL.
 * `key` example: `vehicles/uuid.jpg`
 */
export async function uploadPublicObject(opts: {
  key: string;
  body: Buffer;
  contentType: string;
}): Promise<string> {
  const config = readConfig();
  if (config) {
    await getClient(config).send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: opts.key,
        Body: opts.body,
        ContentType: opts.contentType,
      }),
    );
    return `${config.publicUrl}/${opts.key}`;
  }

  const fullPath = path.join(process.cwd(), "public", "uploads", opts.key);
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, opts.body);
  return `/uploads/${opts.key}`;
}

export async function deletePublicObject(url: string | null | undefined) {
  if (!url) return;

  const config = readConfig();
  if (config && url.startsWith(config.publicUrl + "/")) {
    const key = url.slice(config.publicUrl.length + 1);
    if (!key) return;
    try {
      await getClient(config).send(
        new DeleteObjectCommand({ Bucket: config.bucket, Key: key }),
      );
    } catch {
      // ignore missing / network errors on cleanup
    }
    return;
  }

  if (url.startsWith("/uploads/")) {
    const fullPath = path.join(process.cwd(), "public", url);
    try {
      await unlink(fullPath);
    } catch {
      // ignore missing file
    }
  }
}
