import type { AppConfig } from "../../config/env.js";
import type { AppPorts } from "../../domain/ports/index.js";
import { createLogger } from "../logging/logger.js";
import { createRedisCache, createMemoryCache } from "../cache/redis-cache.js";
import { createJwtAuth } from "../auth/jwt.js";
import { createOllamaClient, createStubLlm } from "../ollama/client.js";
import { createPrismaClient } from "../prisma/client.js";
import {
  createDocumentRepository,
  createVectorSearch,
} from "../repositories/document-vector-repo.js";
import { createAutomotiveRepository } from "../repositories/automotive-repo.js";
import { createCarCareVehicleProfilePort } from "../repositories/vehicle-profile.js";
import { createChatAuditRepository } from "../repositories/chat-audit.js";
import { defaultExtractors } from "../../application/ingest/extractors.js";

export type Container = {
  ports: AppPorts;
  prisma: ReturnType<typeof createPrismaClient>;
  dispose: () => Promise<void>;
};

export function createContainer(
  config: AppConfig,
  options?: { stubLlm?: boolean; memoryCache?: boolean },
): Container {
  const logger = createLogger(config.LOG_LEVEL);
  const prisma = createPrismaClient(config.AI_DATABASE_URL);
  const cache = options?.memoryCache
    ? createMemoryCache(config.CACHE_TTL_SECONDS)
    : createRedisCache(config.REDIS_URL, config.CACHE_TTL_SECONDS);

  const auth = createJwtAuth({
    secret: config.AI_JWT_SECRET,
    issuer: config.AI_JWT_ISSUER,
    audience: config.AI_JWT_AUDIENCE,
  });

  const llm = options?.stubLlm
    ? createStubLlm({ embeddingDim: config.EMBEDDING_DIM })
    : createOllamaClient({
        baseUrl: config.OLLAMA_BASE_URL,
        chatModel: config.OLLAMA_CHAT_MODEL,
        embedModel: config.OLLAMA_EMBED_MODEL,
        allowedModels: config.allowedModels,
        logger,
      });

  const ports: AppPorts = {
    config,
    logger,
    cache,
    auth,
    llm,
    vectors: createVectorSearch(prisma),
    documents: createDocumentRepository(prisma),
    automotive: createAutomotiveRepository(prisma),
    vehicles: createCarCareVehicleProfilePort(config.CARCARE_DATABASE_URL),
    chatAudit: createChatAuditRepository(prisma),
    extractors: defaultExtractors,
  };

  return {
    ports,
    prisma,
    async dispose() {
      await prisma.$disconnect();
      if ("quit" in cache && typeof (cache as { quit?: () => Promise<void> }).quit === "function") {
        await (cache as { quit: () => Promise<void> }).quit();
      }
    },
  };
}
