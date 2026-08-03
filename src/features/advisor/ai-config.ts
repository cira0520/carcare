import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformSettings } from "@/lib/db/schema/admin";

export { AI_PROVIDER_PRESETS } from "./ai-presets";

export const AI_CONFIG_KEY = "ai.config";

export type AiConfigStored = {
  /** When set, overrides OPENAI_API_KEY env */
  apiKey?: string | null;
  /** OpenAI-compatible base URL, e.g. https://api.groq.com/openai/v1 */
  baseUrl?: string | null;
  model?: string | null;
  temperature?: number | null;
};

export type ResolvedAiConfig = {
  apiKey: string | null;
  baseUrl: string;
  model: string;
  temperature: number;
  source: "database" | "env" | "none";
  /** Masked hint for UI — never the full secret */
  apiKeyHint: string | null;
  envConfigured: boolean;
  dbConfigured: boolean;
};

function maskKey(key: string | null | undefined): string | null {
  const t = key?.trim();
  if (!t) return null;
  if (t.length <= 8) return "••••";
  return `${t.slice(0, 3)}…${t.slice(-4)}`;
}

function normalizeBaseUrl(url: string | null | undefined): string {
  const fallback = "https://api.openai.com/v1";
  const raw = url?.trim() || fallback;
  return raw.replace(/\/+$/, "");
}

/** True for Ollama / vLLM / LAN endpoints (no paid cloud key required). */
export function isLocalAiEndpoint(baseUrl: string): boolean {
  try {
    const host = new URL(baseUrl).hostname.toLowerCase();
    return (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "ollama" ||
      host === "host.docker.internal" ||
      host.endsWith(".local") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("172.")
    );
  } catch {
    return false;
  }
}

export function isDeepSeekEndpoint(baseUrl: string): boolean {
  try {
    const host = new URL(baseUrl).hostname.toLowerCase();
    return host === "api.deepseek.com" || host.endsWith(".deepseek.com");
  } catch {
    return false;
  }
}

export async function getStoredAiConfig(): Promise<AiConfigStored> {
  try {
    const db = await getDb();
    const rows = await db
      .select()
      .from(platformSettings)
      .where(eq(platformSettings.key, AI_CONFIG_KEY))
      .limit(1);
    const raw = rows[0]?.valueJson;
    if (!raw) return {};
    const parsed = JSON.parse(raw) as AiConfigStored;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function resolveAiConfig(): Promise<ResolvedAiConfig> {
  const stored = await getStoredAiConfig();
  const openaiEnvKey = process.env.OPENAI_API_KEY?.trim() || null;
  const deepseekEnvKey = process.env.DEEPSEEK_API_KEY?.trim() || null;
  const dbKey = stored.apiKey?.trim() || null;
  const baseUrl = normalizeBaseUrl(
    stored.baseUrl ||
      process.env.OPENAI_BASE_URL ||
      (deepseekEnvKey ? "https://api.deepseek.com/v1" : undefined),
  );
  const local = isLocalAiEndpoint(baseUrl);
  const deepseek = isDeepSeekEndpoint(baseUrl);
  const envKey =
    deepseek && deepseekEnvKey
      ? deepseekEnvKey
      : openaiEnvKey || deepseekEnvKey || null;
  const apiKey = dbKey || envKey || (local ? "local" : null);
  const source: ResolvedAiConfig["source"] = dbKey
    ? "database"
    : envKey
      ? "env"
      : local
        ? "env"
        : "none";

  const temperature =
    typeof stored.temperature === "number" && Number.isFinite(stored.temperature)
      ? stored.temperature
      : local
        ? 0.2
        : 0.4;

  const defaultModel = local
    ? "qwen2.5:3b"
    : deepseek
      ? "deepseek-chat"
      : "gpt-4o-mini";

  return {
    apiKey,
    baseUrl,
    model:
      stored.model?.trim() ||
      process.env.OPENAI_MODEL?.trim() ||
      process.env.DEEPSEEK_MODEL?.trim() ||
      defaultModel,
    temperature,
    source,
    apiKeyHint: maskKey(apiKey),
    envConfigured: Boolean(openaiEnvKey || deepseekEnvKey) || local,
    dbConfigured: Boolean(dbKey),
  };
}

export async function saveAiConfig(input: {
  adminId: string;
  /** New key; empty string means keep existing */
  apiKey?: string | null;
  clearApiKey?: boolean;
  baseUrl?: string | null;
  model?: string | null;
  temperature?: number | null;
}): Promise<void> {
  const existing = await getStoredAiConfig();
  let nextKey = existing.apiKey ?? null;
  if (input.clearApiKey) {
    nextKey = null;
  } else if (input.apiKey != null && String(input.apiKey).trim() !== "") {
    nextKey = String(input.apiKey).trim();
  }

  const next: AiConfigStored = {
    apiKey: nextKey,
    baseUrl: input.baseUrl?.trim()
      ? normalizeBaseUrl(input.baseUrl)
      : existing.baseUrl ?? null,
    model: input.model?.trim()
      ? input.model.trim()
      : existing.model ?? null,
    temperature:
      typeof input.temperature === "number" && Number.isFinite(input.temperature)
        ? input.temperature
        : existing.temperature ?? null,
  };

  const db = await getDb();
  const valueJson = JSON.stringify(next);
  const rows = await db
    .select({ key: platformSettings.key })
    .from(platformSettings)
    .where(eq(platformSettings.key, AI_CONFIG_KEY))
    .limit(1);

  if (rows[0]) {
    await db
      .update(platformSettings)
      .set({
        valueJson,
        updatedAt: new Date(),
        updatedByAdminId: input.adminId,
      })
      .where(eq(platformSettings.key, AI_CONFIG_KEY));
  } else {
    await db.insert(platformSettings).values({
      key: AI_CONFIG_KEY,
      valueJson,
      updatedByAdminId: input.adminId,
    });
  }
}
