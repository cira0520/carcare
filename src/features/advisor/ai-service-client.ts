import { createHmac } from "crypto";

function base64url(input: Buffer | string): string {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/**
 * Mint a short-lived HS256 JWT for the AI Assistant microservice.
 * Shares AI_JWT_SECRET with services/ai-assistant.
 */
export async function mintAiServiceToken(input: {
  userId: string;
  email?: string;
  plan?: string;
  expiresInSec?: number;
}): Promise<string | null> {
  const secret = process.env.AI_JWT_SECRET?.trim();
  if (!secret || secret.length < 16) return null;

  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const payload: Record<string, unknown> = {
    sub: input.userId,
    iss: process.env.AI_JWT_ISSUER || "carcare-digital",
    aud: process.env.AI_JWT_AUDIENCE || "carcare-ai",
    iat: now,
    exp: now + (input.expiresInSec ?? 15 * 60),
  };
  if (input.email) payload.email = input.email;
  if (input.plan) payload.plan = input.plan;

  const h = base64url(JSON.stringify(header));
  const p = base64url(JSON.stringify(payload));
  const data = `${h}.${p}`;
  const sig = createHmac("sha256", secret).update(data).digest();
  return `${data}.${base64url(sig)}`;
}

export function getAiServiceBaseUrl(): string {
  return (
    process.env.AI_SERVICE_URL?.replace(/\/+$/, "") ||
    "http://ai-assistant:4100"
  );
}

export type AiChatResponse = {
  markdown: string;
  confidence: number;
  citations: Array<{
    documentId: string;
    documentTitle: string;
    chunkId: string;
    score: number;
    excerpt: string;
  }>;
  model: string;
  locale: string;
  usedVehicleProfile: boolean;
};

/** Server-side call into the RAG AI microservice (REST). */
export async function callAiChat(input: {
  token: string;
  question: string;
  vehicleId?: string;
  locale?: string;
  model?: string;
}): Promise<AiChatResponse> {
  const res = await fetch(`${getAiServiceBaseUrl()}/chat`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${input.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question: input.question,
      vehicleId: input.vehicleId,
      locale: input.locale,
      model: input.model,
      stream: false,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`AI service HTTP ${res.status}: ${text}`);
  }
  return (await res.json()) as AiChatResponse;
}
