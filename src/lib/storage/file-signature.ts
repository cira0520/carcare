/**
 * Magic-byte checks so a declared Content-Type cannot smuggle another format.
 * Covers only the formats we accept for uploads.
 */

export type UploadFormat = "image/jpeg" | "image/png" | "image/webp" | "application/pdf";

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  return signature.every((byte, i) => bytes[offset + i] === byte);
}

function detectFormat(bytes: Uint8Array): UploadFormat | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) return "application/pdf";
  // WEBP = "RIFF" .... "WEBP"
  if (
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return "image/webp";
  }
  return null;
}

/**
 * Throws `FILE_CONTENT_MISMATCH` when the bytes do not match the declared MIME.
 */
export function assertFileMatchesMime(body: Buffer, declaredMime: string): void {
  const detected = detectFormat(new Uint8Array(body.subarray(0, 16)));
  if (detected !== declaredMime) {
    throw new Error("FILE_CONTENT_MISMATCH");
  }
}
