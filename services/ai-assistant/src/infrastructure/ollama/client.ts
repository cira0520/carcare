import type { EmbeddingResult } from "../../domain/entities/types.js";
import type { LlmMessage, LlmPort, LoggerPort } from "../../domain/ports/index.js";

type OllamaChatResponse = {
  message?: { content?: string };
  error?: string;
};

type OllamaEmbedResponse = {
  embeddings?: number[][];
  embedding?: number[];
  error?: string;
};

export function createOllamaClient(opts: {
  baseUrl: string;
  chatModel: string;
  embedModel: string;
  allowedModels: string[];
  logger: LoggerPort;
}): LlmPort {
  const base = opts.baseUrl.replace(/\/+$/, "");
  const log = opts.logger.child({ component: "ollama" });

  function resolveChatModel(requested?: string): string {
    const model = (requested || opts.chatModel).trim();
    if (!opts.allowedModels.includes(model)) {
      throw new Error(
        `Model "${model}" is not allowed. Allowed: ${opts.allowedModels.join(", ")}`,
      );
    }
    return model;
  }

  async function postJson<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
    const res = await fetch(`${base}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    const data = (await res.json()) as T & { error?: string };
    if (!res.ok) {
      throw new Error((data as { error?: string }).error || `Ollama HTTP ${res.status}`);
    }
    if ((data as { error?: string }).error) {
      throw new Error((data as { error?: string }).error);
    }
    return data;
  }

  return {
    async chat(messages, options) {
      const model = resolveChatModel(options?.model);
      log.debug({ model, n: messages.length }, "chat");
      const data = await postJson<OllamaChatResponse>("/api/chat", {
        model,
        stream: false,
        options: { temperature: options?.temperature ?? 0.2 },
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      });
      const content = data.message?.content?.trim();
      if (!content) throw new Error("Empty Ollama chat response");
      return content;
    },

    async *chatStream(messages, options) {
      const model = resolveChatModel(options?.model);
      log.debug({ model, n: messages.length }, "chatStream");
      const res = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          stream: true,
          options: { temperature: options?.temperature ?? 0.2 },
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      if (!res.ok || !res.body) {
        throw new Error(`Ollama stream HTTP ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const json = JSON.parse(trimmed) as {
              message?: { content?: string };
              done?: boolean;
            };
            const piece = json.message?.content;
            if (piece) yield piece;
          } catch {
            // skip malformed SSE/json line
          }
        }
      }
    },

    async embed(texts, options): Promise<EmbeddingResult> {
      const model = options?.model || opts.embedModel;
      log.debug({ model, n: texts.length }, "embed");
      // Ollama /api/embed supports batch in recent versions
      const data = await postJson<OllamaEmbedResponse>("/api/embed", {
        model,
        input: texts,
      });
      let vectors = data.embeddings;
      if (!vectors && data.embedding) {
        vectors = [data.embedding];
      }
      if (!vectors?.length) {
        // fallback older /api/embeddings one-by-one
        vectors = [];
        for (const t of texts) {
          const one = await postJson<{ embedding: number[] }>("/api/embeddings", {
            model,
            prompt: t,
          });
          vectors.push(one.embedding);
        }
      }
      return {
        model,
        dimensions: vectors[0]?.length ?? 0,
        vectors,
      };
    },

    async listModels() {
      const res = await fetch(`${base}/api/tags`);
      if (!res.ok) throw new Error(`Ollama tags HTTP ${res.status}`);
      const data = (await res.json()) as { models?: Array<{ name: string }> };
      return (data.models ?? []).map((m) => m.name);
    },
  };
}

/** Deterministic stub for unit tests — no network */
export function createStubLlm(opts?: {
  chatReply?: string;
  embeddingDim?: number;
}): LlmPort {
  const dim = opts?.embeddingDim ?? 768;
  const reply =
    opts?.chatReply ??
    [
      "## Summary",
      "Based on retrieved sources only.",
      "",
      "## Confidence",
      "0.72",
      "",
      "## Sources",
      "- doc-1",
    ].join("\n");

  return {
    async chat() {
      return reply;
    },
    async *chatStream() {
      for (const word of reply.split(" ")) {
        yield `${word} `;
      }
    },
    async embed(texts) {
      const vectors = texts.map((t, i) => {
        const v = new Array(dim).fill(0);
        for (let j = 0; j < t.length; j++) {
          v[j % dim] += (t.charCodeAt(j) % 31) / 31 + i * 0.001;
        }
        const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
        return v.map((x) => x / norm);
      });
      return { model: "stub-embed", dimensions: dim, vectors };
    },
    async listModels() {
      return ["qwen3:8b", "gemma3:4b", "llama3.1:8b"];
    },
  };
}

export type { LlmMessage };
