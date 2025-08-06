-- Create test table for Cohere embeddings (1024 dimensions)
CREATE TABLE a_test (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  metadata JSONB,
  embedding vector(1024)  -- Cohere embed-english-v3.0 uses 1024 dimensions
);

-- Create search function
CREATE OR REPLACE FUNCTION match_documents_test(
  query_embedding vector(1024),
  match_count int DEFAULT 5,
  filter jsonb DEFAULT '{}'
) RETURNS TABLE (
  id UUID,
  content TEXT,
  metadata JSONB,
  similarity float
) LANGUAGE SQL STABLE AS $$
  SELECT
    id,
    content,
    metadata,
    1 - (a_test.embedding <=> query_embedding) AS similarity
  FROM a_test
  WHERE metadata @> filter
  ORDER BY similarity DESC
  LIMIT match_count;
$$;

-- Create index for faster search
CREATE INDEX ON a_test USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
