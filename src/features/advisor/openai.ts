import { resolveAiConfig, isLocalAiEndpoint } from "./ai-config";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export class OpenAiConfigError extends Error {
  constructor(message = "AI API key is not configured") {
    super(message);
    this.name = "OpenAiConfigError";
  }
}

export class OpenAiRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OpenAiRequestError";
  }
}

type OpenAiChatResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
  error?: { message?: string };
};

/**
 * Minimal OpenAI-compatible Chat Completions client
 * (OpenAI, DeepSeek, Groq, OpenRouter, Ollama, vLLM, …).
 */
export async function chatCompletion(
  messages: ChatMessage[],
  options?: { model?: string; temperature?: number },
): Promise<string> {
  const config = await resolveAiConfig();
  const local = isLocalAiEndpoint(config.baseUrl);
  const apiKey = config.apiKey || (local ? "local" : null);
  if (!apiKey) {
    throw new OpenAiConfigError();
  }

  const controller = new AbortController();
  const timeoutMs = local ? 45_000 : 45_000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: options?.model ?? config.model,
        temperature: options?.temperature ?? config.temperature,
        messages,
      }),
      signal: controller.signal,
    });

    const data = (await res.json()) as OpenAiChatResponse;

    if (!res.ok) {
      throw new OpenAiRequestError(
        data.error?.message || `AI HTTP ${res.status}`,
      );
    }

    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new OpenAiRequestError("Empty response from AI provider");
    }

    return content;
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      throw new OpenAiRequestError(
        local
          ? "Local AI timed out — model may still be loading or the VPS is under load"
          : "AI request timed out",
      );
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
