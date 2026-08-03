import { z } from "zod";

const bool = (v: string | undefined, fallback: boolean) => {
  if (v == null || v === "") return fallback;
  return ["1", "true", "yes", "on"].includes(v.toLowerCase());
};

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4100),
  HOST: z.string().default("0.0.0.0"),
  LOG_LEVEL: z.string().default("info"),

  AI_DATABASE_URL: z.string().min(1),
  /** Read-only URL to CarCare main DB (vehicle profile enrichment). Optional in tests. */
  CARCARE_DATABASE_URL: z.string().optional(),

  REDIS_URL: z.string().default("redis://redis:6379"),

  OLLAMA_BASE_URL: z.string().default("http://ollama:11434"),
  OLLAMA_CHAT_MODEL: z.string().default("qwen3:8b"),
  OLLAMA_EMBED_MODEL: z.string().default("nomic-embed-text"),
  /** Comma-separated allow-list for model switching */
  OLLAMA_ALLOWED_MODELS: z
    .string()
    .default("qwen3:8b,gemma3:4b,gemma2:9b,llama3.1:8b,llama3.2:3b"),

  AI_JWT_SECRET: z.string().min(16),
  AI_JWT_ISSUER: z.string().default("carcare-digital"),
  AI_JWT_AUDIENCE: z.string().default("carcare-ai"),

  RATE_LIMIT_MAX: z.coerce.number().default(60),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60_000),

  RAG_TOP_K: z.coerce.number().default(6),
  RAG_MIN_SCORE: z.coerce.number().default(0.25),
  CHUNK_SIZE: z.coerce.number().default(800),
  CHUNK_OVERLAP: z.coerce.number().default(120),
  EMBEDDING_DIM: z.coerce.number().default(768),

  CACHE_TTL_SECONDS: z.coerce.number().default(300),
  REQUIRE_RAG: z.string().optional(),
});

export type AppConfig = z.infer<typeof envSchema> & {
  requireRag: boolean;
  allowedModels: string[];
};

let cached: AppConfig | null = null;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  if (cached && env === process.env) return cached;
  const parsed = envSchema.parse(env);
  const config: AppConfig = {
    ...parsed,
    requireRag: bool(parsed.REQUIRE_RAG, true),
    allowedModels: parsed.OLLAMA_ALLOWED_MODELS.split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  };
  if (env === process.env) cached = config;
  return config;
}

export function resetConfigCache() {
  cached = null;
}
