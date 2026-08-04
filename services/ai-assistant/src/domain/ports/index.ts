import type {
  ChatAnswer,
  DocumentSource,
  EmbeddingResult,
  MaintenanceItem,
  ObdDtcView,
  RetrievedChunk,
  VehicleProfile,
} from "../entities/types.js";

export type LoggerPort = {
  info: (obj: unknown, msg?: string) => void;
  warn: (obj: unknown, msg?: string) => void;
  error: (obj: unknown, msg?: string) => void;
  debug: (obj: unknown, msg?: string) => void;
  child: (bindings: Record<string, unknown>) => LoggerPort;
};

export type CachePort = {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
};

export type JwtPayload = {
  sub: string;
  email?: string;
  plan?: string;
};

export type AuthPort = {
  verify(token: string): Promise<JwtPayload>;
};

export type LlmMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LlmPort = {
  chat(messages: LlmMessage[], options?: { model?: string; temperature?: number }): Promise<string>;
  chatStream(
    messages: LlmMessage[],
    options?: { model?: string; temperature?: number },
  ): AsyncIterable<string>;
  embed(texts: string[], options?: { model?: string }): Promise<EmbeddingResult>;
  listModels(): Promise<string[]>;
};

export type VectorSearchPort = {
  upsertChunk(input: {
    documentId: string;
    chunkIndex: number;
    content: string;
    tokenCount: number;
    embedding: number[];
    metadata?: Record<string, unknown>;
  }): Promise<string>;
  semanticSearch(input: {
    embedding: number[];
    topK: number;
    minScore: number;
    language?: string;
  }): Promise<RetrievedChunk[]>;
};

export type DocumentRepository = {
  create(input: {
    title: string;
    sourceType: DocumentSource;
    mimeType?: string;
    fileName?: string;
    language?: string;
    checksum?: string;
    metadata?: Record<string, unknown>;
  }): Promise<{ id: string }>;
  findById(id: string): Promise<{ id: string; title: string; sourceType: string } | null>;
};

export type AutomotiveRepository = {
  getDtcByCode(code: string, locale?: string): Promise<ObdDtcView | null>;
  listMaintenance(input: {
    make?: string;
    model?: string;
    year?: number;
    engineCode?: string;
    locale?: string;
    limit?: number;
  }): Promise<MaintenanceItem[]>;
  findByVinPrefix(vin: string): Promise<{
    manufacturer: string;
    prefix: string;
    description: string | null;
  } | null>;
};

export type VehicleProfilePort = {
  getByIdForUser(userId: string, vehicleId: string): Promise<VehicleProfile | null>;
  getByVin(vin: string): Promise<VehicleProfile | null>;
};

export type ChatAuditPort = {
  save(input: {
    userId: string;
    vehicleId?: string | null;
    locale: string;
    question: string;
    answerMarkdown: string;
    confidence: number;
    sources: unknown;
    model: string;
  }): Promise<void>;
};

export type TextExtractor = {
  supports(mimeOrExt: string): boolean;
  extract(buffer: Buffer, fileName: string): Promise<string>;
};

export type AppPorts = {
  config: import("../../config/env.js").AppConfig;
  logger: LoggerPort;
  cache: CachePort;
  auth: AuthPort;
  llm: LlmPort;
  vectors: VectorSearchPort;
  documents: DocumentRepository;
  automotive: AutomotiveRepository;
  vehicles: VehicleProfilePort;
  chatAudit: ChatAuditPort;
  extractors: TextExtractor[];
};
