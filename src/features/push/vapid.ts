/**
 * VAPID Web Push configuration.
 * Private key must never be exposed to the client.
 */

export type VapidConfig = {
  publicKey: string;
  privateKey: string;
  subject: string;
};

export function resolveVapidConfig(): VapidConfig | null {
  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim() || "";
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim() || "";
  const subject =
    process.env.VAPID_SUBJECT?.trim() || "mailto:office@carcaredigital.com";

  if (!publicKey || !privateKey) return null;
  return { publicKey, privateKey, subject };
}

export function isWebPushConfigured(): boolean {
  return resolveVapidConfig() !== null;
}

/** Safe to expose to the browser. */
export function getVapidPublicKey(): string | null {
  return resolveVapidConfig()?.publicKey ?? null;
}
