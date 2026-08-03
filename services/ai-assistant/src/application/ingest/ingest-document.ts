import { createHash } from "crypto";
import type { AppPorts } from "../../domain/ports/index.js";
import { chunkText } from "./chunking.js";
import { resolveExtractor, sourceTypeFromFile } from "./extractors.js";

export type IngestDocumentInput = {
  title?: string;
  fileName: string;
  mimeType?: string;
  language?: string;
  buffer: Buffer;
  metadata?: Record<string, unknown>;
};

export type IngestDocumentResult = {
  documentId: string;
  chunkCount: number;
  sourceType: string;
};

export async function ingestDocument(
  ports: AppPorts,
  input: IngestDocumentInput,
): Promise<IngestDocumentResult> {
  const extractor = resolveExtractor(ports.extractors, input.fileName, input.mimeType);
  const text = (await extractor.extract(input.buffer, input.fileName)).trim();
  if (!text) {
    throw new Error("Extracted document text is empty");
  }

  const sourceType = sourceTypeFromFile(input.fileName, input.mimeType);
  const checksum = createHash("sha256").update(input.buffer).digest("hex");
  const doc = await ports.documents.create({
    title: input.title || input.fileName,
    sourceType,
    mimeType: input.mimeType,
    fileName: input.fileName,
    language: input.language ?? "en",
    checksum,
    metadata: input.metadata,
  });

  const chunks = chunkText(text, {
    chunkSize: ports.config.CHUNK_SIZE,
    overlap: ports.config.CHUNK_OVERLAP,
  });

  // Embed in small batches (async, non-blocking for caller when awaited as a job)
  const batchSize = 8;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    const embedded = await ports.llm.embed(batch.map((c) => c.content));
    await Promise.all(
      batch.map((chunk, j) =>
        ports.vectors.upsertChunk({
          documentId: doc.id,
          chunkIndex: chunk.index,
          content: chunk.content,
          tokenCount: chunk.tokenCount,
          embedding: embedded.vectors[j]!,
          metadata: { fileName: input.fileName },
        }),
      ),
    );
  }

  ports.logger.info(
    { documentId: doc.id, chunkCount: chunks.length, sourceType },
    "document ingested",
  );

  return {
    documentId: doc.id,
    chunkCount: chunks.length,
    sourceType,
  };
}
