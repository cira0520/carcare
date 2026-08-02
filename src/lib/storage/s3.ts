/**
 * S3-compatible object storage (AWS S3 / Cloudflare R2 / MinIO).
 * Uploads return same-origin `/media/...` URLs served by the Next.js media route.
 * Falls back to local `public/uploads` when STORAGE_* is not configured.
 */

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import type { Readable } from "stream";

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
let publicReadEnsured = false;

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

/** App-relative URL stored in DB and used in <img src>. */
export function mediaUrlForKey(key: string): string {
  return `/media/${key.replace(/^\/+/, "")}`;
}

/**
 * Normalize any stored photo/document URL to a same-origin `/media/...` path
 * so images work even when MinIO anonymous access is denied.
 */
export function toDisplayMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("/media/")) return url;
  const key = keyFromStoredUrl(url);
  return key ? mediaUrlForKey(key) : url;
}

/**
 * Extract object key from a stored URL (`/media/...`, `/uploads/...`, or public MinIO URL).
 */
export function keyFromStoredUrl(url: string): string | null {
  if (url.startsWith("/media/")) {
    return url.slice("/media/".length);
  }
  if (url.startsWith("/uploads/")) {
    return url.slice("/uploads/".length);
  }

  const config = readConfig();
  if (config && url.startsWith(config.publicUrl + "/")) {
    return url.slice(config.publicUrl.length + 1);
  }

  // Absolute same-origin /files/bucket/key (Caddy → MinIO)
  try {
    const parsed = new URL(url, "http://localhost");
    if (parsed.pathname.startsWith("/media/")) {
      return parsed.pathname.slice("/media/".length);
    }
    if (parsed.pathname.startsWith("/uploads/")) {
      return parsed.pathname.slice("/uploads/".length);
    }
    const filesMatch = parsed.pathname.match(/^\/files\/[^/]+\/(.+)$/);
    if (filesMatch?.[1]) {
      return filesMatch[1];
    }
  } catch {
    // ignore
  }

  return null;
}

async function ensurePublicRead(config: StorageConfig) {
  if (publicReadEnsured) return;
  publicReadEnsured = true;
  const policy = JSON.stringify({
    Version: "2012-10-17",
    Statement: [
      {
        Sid: "PublicReadGetObject",
        Effect: "Allow",
        Principal: { AWS: ["*"] },
        Action: ["s3:GetObject"],
        Resource: [`arn:aws:s3:::${config.bucket}/*`],
      },
    ],
  });
  try {
    await getClient(config).send(
      new PutBucketPolicyCommand({
        Bucket: config.bucket,
        Policy: policy,
      }),
    );
  } catch (error) {
    // Non-fatal: app still serves via /media with credentials.
    console.warn("[storage] could not set public-read bucket policy", error);
  }
}

/**
 * Upload a public object. Returns a browser-reachable same-origin `/media/...` URL.
 * `key` example: `vehicles/uuid.jpg`
 */
export async function uploadPublicObject(opts: {
  key: string;
  body: Buffer;
  contentType: string;
}): Promise<string> {
  const config = readConfig();
  if (config) {
    await ensurePublicRead(config);
    await getClient(config).send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: opts.key,
        Body: opts.body,
        ContentType: opts.contentType,
      }),
    );
    return mediaUrlForKey(opts.key);
  }

  const fullPath = path.join(process.cwd(), "public", "uploads", opts.key);
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, opts.body);
  return mediaUrlForKey(opts.key);
}

export type StoredObject = {
  body: Buffer;
  contentType: string;
};

export async function getPublicObject(key: string): Promise<StoredObject | null> {
  const safeKey = key.replace(/^\/+/, "");
  if (!safeKey || safeKey.includes("..")) return null;

  const config = readConfig();
  if (config) {
    await ensurePublicRead(config);
    try {
      const result = await getClient(config).send(
        new GetObjectCommand({ Bucket: config.bucket, Key: safeKey }),
      );
      const bytes = await streamToBuffer(result.Body as Readable | undefined);
      return {
        body: bytes,
        contentType: result.ContentType || guessContentType(safeKey),
      };
    } catch {
      // Fall through to local disk (dev / migration).
    }
  }

  try {
    const fullPath = path.join(process.cwd(), "public", "uploads", safeKey);
    const body = await readFile(fullPath);
    return { body, contentType: guessContentType(safeKey) };
  } catch {
    return null;
  }
}

export async function deletePublicObject(url: string | null | undefined) {
  if (!url) return;

  const key = keyFromStoredUrl(url);
  if (!key) return;

  const config = readConfig();
  if (config) {
    try {
      await getClient(config).send(
        new DeleteObjectCommand({ Bucket: config.bucket, Key: key }),
      );
    } catch {
      // ignore missing / network errors on cleanup
    }
  }

  try {
    await unlink(path.join(process.cwd(), "public", "uploads", key));
  } catch {
    // ignore missing file
  }
}

function guessContentType(key: string): string {
  const ext = path.extname(key).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".pdf") return "application/pdf";
  if (ext === ".gif") return "image/gif";
  return "image/jpeg";
}

async function streamToBuffer(body: Readable | undefined): Promise<Buffer> {
  if (!body) return Buffer.alloc(0);
  const chunks: Buffer[] = [];
  for await (const chunk of body) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}
