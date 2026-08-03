import type { AppPorts } from "../../domain/ports/index.js";
import type { RetrievedChunk } from "../../domain/entities/types.js";

export type SearchInput = {
  query: string;
  topK?: number;
  minScore?: number;
  language?: string;
};

export async function semanticSearch(
  ports: AppPorts,
  input: SearchInput,
): Promise<{ query: string; results: RetrievedChunk[] }> {
  const query = input.query.trim();
  if (!query) throw new Error("query is required");

  const cacheKey = `search:${input.language || "any"}:${input.topK || ports.config.RAG_TOP_K}:${query}`;
  const cached = await ports.cache.get<{ query: string; results: RetrievedChunk[] }>(cacheKey);
  if (cached) return cached;

  const embedded = await ports.llm.embed([query]);
  const results = await ports.vectors.semanticSearch({
    embedding: embedded.vectors[0]!,
    topK: input.topK ?? ports.config.RAG_TOP_K,
    minScore: input.minScore ?? ports.config.RAG_MIN_SCORE,
    language: input.language,
  });

  const payload = { query, results };
  await ports.cache.set(cacheKey, payload, ports.config.CACHE_TTL_SECONDS);
  return payload;
}
