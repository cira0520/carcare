import { resolveAiConfig } from "./ai-config";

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
 * Minimal OpenAI-compatible Chat Completions client (OpenAI, Groq, OpenRouter, …).
 * API key / base URL / model resolve from admin platform_settings, then env.
 */
export async function chatCompletion(
  messages: ChatMessage[],
  options?: { model?: string; temperature?: number },
): Promise<string> {
  const config = await resolveAiConfig();
  if (!config.apiKey) {
    throw new OpenAiConfigError();
  }

  const res = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options?.model ?? config.model,
      temperature: options?.temperature ?? config.temperature,
      messages,
    }),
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
}
