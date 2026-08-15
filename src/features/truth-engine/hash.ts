import { createHash } from "crypto";

/**
 * Integrity anchor abstraction — current implementation is DatabaseHash.
 * Future: BlockchainAnchor without rewriting the Truth Engine.
 */
export type IntegrityAnchorProvider = {
  readonly kind: "DatabaseHash" | "BlockchainAnchor";
  hash(canonicalPayload: string): string;
  verify(canonicalPayload: string, storedHash: string | null | undefined): boolean;
};

export const databaseHashAnchor: IntegrityAnchorProvider = {
  kind: "DatabaseHash",
  hash(canonicalPayload: string) {
    return createHash("sha256").update(canonicalPayload, "utf8").digest("hex");
  },
  verify(canonicalPayload, storedHash) {
    if (!storedHash) return false;
    return this.hash(canonicalPayload) === storedHash;
  },
};

let activeAnchor: IntegrityAnchorProvider = databaseHashAnchor;

export function getIntegrityAnchor(): IntegrityAnchorProvider {
  return activeAnchor;
}

/** Test / future hook — do not use for production blockchain yet. */
export function setIntegrityAnchor(provider: IntegrityAnchorProvider) {
  activeAnchor = provider;
}

export type ServiceHashInput = {
  vin: string | null | undefined;
  servedAt: string;
  odometerKm: number | null | undefined;
  type: string;
  title: string;
  workshop: string | null | undefined;
  verificationStatus: string;
  verifiedAtIso?: string | null;
};

export function canonicalServicePayload(input: ServiceHashInput): string {
  return [
    (input.vin || "").trim().toUpperCase(),
    input.servedAt,
    input.odometerKm == null ? "" : String(input.odometerKm),
    input.type,
    input.title.trim(),
    (input.workshop || "").trim().toLowerCase(),
    input.verificationStatus,
    input.verifiedAtIso || "",
  ].join("|");
}

export function hashServiceRecord(input: ServiceHashInput): string {
  return getIntegrityAnchor().hash(canonicalServicePayload(input));
}

export function verifyServiceRecordHash(
  input: ServiceHashInput,
  storedHash: string | null | undefined,
): boolean {
  return getIntegrityAnchor().verify(
    canonicalServicePayload(input),
    storedHash,
  );
}

export function fingerprintConflict(
  type: string,
  a: string,
  b: string,
): string {
  const [x, y] = [a, b].sort();
  return getIntegrityAnchor().hash(`${type}|${x}|${y}`);
}
