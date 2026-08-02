export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export class OpenAiConfigError extends Error {
  constructor(message = "OPENAI_API_KEY is not configured") {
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
 * Minimal OpenAI Chat Completions client (no SDK).
 */
export async function chatCompletion(
  messages: ChatMessage[],
  options?: { model?: string; temperature?: number },
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new OpenAiConfigError();
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options?.model ?? "gpt-4o-mini",
      temperature: options?.temperature ?? 0.4,
      messages,
    }),
  });

  const data = (await res.json()) as OpenAiChatResponse;

  if (!res.ok) {
    throw new OpenAiRequestError(
      data.error?.message || `OpenAI HTTP ${res.status}`,
    );
  }

  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new OpenAiRequestError("Empty response from OpenAI");
  }

  return content;
}
