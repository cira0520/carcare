import type { Prisma, PrismaClient } from "@prisma/client";
import type { DocumentRepository, VectorSearchPort } from "../../domain/ports/index.js";
import type { DocumentSource, RetrievedChunk } from "../../domain/entities/types.js";

function vectorLiteral(embedding: number[]): string {
  return `[${embedding.join(",")}]`;
}

function asJson(
  value: Record<string, unknown> | undefined,
): Prisma.InputJsonValue | undefined {
  if (!value) return undefined;
  return value as Prisma.InputJsonValue;
}

export function createDocumentRepository(prisma: PrismaClient): DocumentRepository {
  return {
    async create(input) {
      const doc = await prisma.document.create({
        data: {
          title: input.title,
          sourceType: input.sourceType,
          mimeType: input.mimeType,
          fileName: input.fileName,
          language: input.language ?? "en",
          checksum: input.checksum,
          metadata: asJson(input.metadata),
        },
      });
      return { id: doc.id };
    },
    async findById(id) {
      const doc = await prisma.document.findUnique({ where: { id } });
      if (!doc) return null;
      return { id: doc.id, title: doc.title, sourceType: doc.sourceType };
    },
  };
}

export function createVectorSearch(prisma: PrismaClient): VectorSearchPort {
  return {
    async upsertChunk(input) {
      const existing = await prisma.documentChunk.findUnique({
        where: {
          documentId_chunkIndex: {
            documentId: input.documentId,
            chunkIndex: input.chunkIndex,
          },
        },
      });

      const id =
        existing?.id ??
        (
          await prisma.documentChunk.create({
            data: {
              documentId: input.documentId,
              chunkIndex: input.chunkIndex,
              content: input.content,
              tokenCount: input.tokenCount,
              metadata: asJson(input.metadata),
            },
          })
        ).id;

      if (existing) {
        await prisma.documentChunk.update({
          where: { id },
          data: {
            content: input.content,
            tokenCount: input.tokenCount,
            metadata: asJson(input.metadata),
          },
        });
      }

      await prisma.$executeRawUnsafe(
        `UPDATE document_chunks SET embedding = $1::vector WHERE id = $2`,
        vectorLiteral(input.embedding),
        id,
      );
      return id;
    },

    async semanticSearch(input) {
      const rows = await prisma.$queryRawUnsafe<
        Array<{
          id: string;
          document_id: string;
          content: string;
          title: string;
          source_type: string;
          score: number;
        }>
      >(
        `
        SELECT
          c.id,
          c.document_id,
          c.content,
          d.title,
          d.source_type::text AS source_type,
          (1 - (c.embedding <=> $1::vector))::float8 AS score
        FROM document_chunks c
        JOIN documents d ON d.id = c.document_id
        WHERE c.embedding IS NOT NULL
          AND ($3::text IS NULL OR d.language = $3)
        ORDER BY c.embedding <=> $1::vector
        LIMIT $2
        `,
        vectorLiteral(input.embedding),
        input.topK,
        input.language ?? null,
      );

      return rows
        .filter((r) => r.score >= input.minScore)
        .map(
          (r): RetrievedChunk => ({
            chunkId: r.id,
            documentId: r.document_id,
            documentTitle: r.title,
            content: r.content,
            score: r.score,
            sourceType: r.source_type as DocumentSource,
          }),
        );
    },
  };
}
