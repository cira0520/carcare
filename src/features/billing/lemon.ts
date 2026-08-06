import { createHmac, timingSafeEqual } from "crypto";
import { resolveLemonConfig } from "./lemon-config";

const API_BASE = "https://api.lemonsqueezy.com/v1";

export function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export async function getLemonApiKey(): Promise<string> {
  const { apiKey } = await resolveLemonConfig();
  if (!apiKey) throw new Error("LEMON_NOT_CONFIGURED");
  return apiKey;
}

export type LemonJson = Record<string, unknown>;

export async function lemonFetch<T = LemonJson>(
  path: string,
  init?: RequestInit & { json?: unknown },
): Promise<T> {
  const apiKey = await getLemonApiKey();
  const headers: Record<string, string> = {
    Accept: "application/vnd.api+json",
    Authorization: `Bearer ${apiKey}`,
    ...(init?.headers as Record<string, string> | undefined),
  };
  let body = init?.body;
  if (init?.json !== undefined) {
    headers["Content-Type"] = "application/vnd.api+json";
    body = JSON.stringify(init.json);
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    body,
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const err = new Error(`LEMON_API_${res.status}`);
    (err as Error & { detail?: unknown }).detail = data;
    throw err;
  }
  return data as T;
}

/** Lemon Squeezy webhook signature (HMAC-SHA256 hex of raw body). */
export function verifyLemonWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): boolean {
  if (!signatureHeader || !secret) return false;
  const digest = createHmac("sha256", secret).update(rawBody).digest("hex");
  try {
    const a = Buffer.from(digest, "utf8");
    const b = Buffer.from(signatureHeader.trim(), "utf8");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export type LemonSubscriptionSnapshot = {
  id: string;
  status: string;
  customerId: string | null;
  variantId: string | null;
  userId: string | null;
  workshopId: string | null;
  tenant: string | null;
  plan: string | null;
  customerPortalUrl: string | null;
};

export function parseLemonSubscription(
  data: LemonJson | null | undefined,
  customData?: Record<string, string> | null,
): LemonSubscriptionSnapshot | null {
  if (!data || typeof data !== "object") return null;
  const id = String(data.id || "");
  if (!id) return null;
  const attrs = (data.attributes || {}) as Record<string, unknown>;
  const urls = (attrs.urls || {}) as Record<string, unknown>;
  const custom = customData || {};
  return {
    id,
    status: String(attrs.status || ""),
    customerId:
      attrs.customer_id != null ? String(attrs.customer_id) : null,
    variantId: attrs.variant_id != null ? String(attrs.variant_id) : null,
    userId: custom.user_id || custom.userId || null,
    workshopId: custom.workshop_id || custom.workshopId || null,
    tenant: custom.tenant || null,
    plan: custom.plan || null,
    customerPortalUrl:
      typeof urls.customer_portal === "string" ? urls.customer_portal : null,
  };
}
