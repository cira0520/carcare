import { keyFromStoredUrl } from "./s3";

/**
 * Storage keys that may be served without authentication.
 * Vehicle photos appear on public surfaces (passport, marketplace listings);
 * partner logos appear on the landing marquee. Everything else (documents,
 * service receipts) is owner-only.
 */
const PUBLIC_KEY_PREFIXES = ["vehicles/", "partners/"] as const;

/** Filename charset excludes LIKE wildcards so keys are safe in suffix matches. */
const SAFE_KEY = /^[a-z]+\/[A-Za-z0-9.-]+$/;

export function isSafeStorageKey(key: string): boolean {
  return SAFE_KEY.test(key) && !key.includes("..");
}

export function isPublicStorageKey(key: string): boolean {
  return PUBLIC_KEY_PREFIXES.some((prefix) => key.startsWith(prefix));
}

/**
 * Owner-only URL for a stored private file. Falls back to the original value
 * when the key cannot be derived (legacy absolute URLs).
 */
export function toPrivateFileUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const key = keyFromStoredUrl(url);
  if (!key || !isSafeStorageKey(key)) return url;
  return `/api/files/${key}`;
}
