import type { AppPorts } from "../../domain/ports/index.js";
import type { EmbeddingResult } from "../../domain/entities/types.js";

export async function createEmbeddings(
  ports: AppPorts,
  texts: string[],
  model?: string,
): Promise<EmbeddingResult> {
  if (!texts.length) {
    throw new Error("texts must be a non-empty array");
  }
  if (texts.length > 64) {
    throw new Error("max 64 texts per request");
  }
  return ports.llm.embed(texts, model ? { model } : undefined);
}
