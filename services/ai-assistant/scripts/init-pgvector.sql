-- Initialize pgvector for CarCare AI Assistant DB
CREATE EXTENSION IF NOT EXISTS vector;

-- Created after Prisma push; safe to re-run when column exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'document_chunks' AND column_name = 'embedding'
  ) THEN
    CREATE INDEX IF NOT EXISTS document_chunks_embedding_hnsw_idx
      ON document_chunks
      USING hnsw (embedding vector_cosine_ops);
  END IF;
END $$;
