-- Create document_embeddings table for direct embeddings storage
-- This bypasses the broken Flowise document store system

CREATE TABLE IF NOT EXISTS document_embeddings (
    id BIGSERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    embedding vector(1536), -- OpenAI embedding dimensions
    metadata JSONB,
    source TEXT,
    page INTEGER,
    section TEXT,
    chunk_id TEXT UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for efficient searching
CREATE INDEX IF NOT EXISTS idx_document_embeddings_source ON document_embeddings(source);
CREATE INDEX IF NOT EXISTS idx_document_embeddings_chunk_id ON document_embeddings(chunk_id);
CREATE INDEX IF NOT EXISTS idx_document_embeddings_created_at ON document_embeddings(created_at);

-- Create GIN index for metadata JSONB searching
CREATE INDEX IF NOT EXISTS idx_document_embeddings_metadata ON document_embeddings USING GIN(metadata);

-- Create full-text search index for content
CREATE INDEX IF NOT EXISTS idx_document_embeddings_content_fts ON document_embeddings USING GIN(to_tsvector('english', content));

-- Enable pgvector extension if not already enabled
CREATE EXTENSION IF NOT EXISTS vector;

-- Create vector similarity index (cosine distance)
CREATE INDEX IF NOT EXISTS idx_document_embeddings_embedding_cosine ON document_embeddings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Create function for similarity search
CREATE OR REPLACE FUNCTION search_similar_documents(
    query_embedding vector(1536),
    similarity_threshold float DEFAULT 0.8,
    max_results int DEFAULT 10
)
RETURNS TABLE (
    id bigint,
    content text,
    metadata jsonb,
    source text,
    page integer,
    section text,
    similarity float
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        de.id,
        de.content,
        de.metadata,
        de.source,
        de.page,
        de.section,
        1 - (de.embedding <=> query_embedding) as similarity
    FROM document_embeddings de
    WHERE 1 - (de.embedding <=> query_embedding) > similarity_threshold
    ORDER BY de.embedding <=> query_embedding
    LIMIT max_results;
END;
$$ LANGUAGE plpgsql;

-- Create function for hybrid search (text + vector)
CREATE OR REPLACE FUNCTION hybrid_search_documents(
    search_query text,
    query_embedding vector(1536) DEFAULT NULL,
    similarity_threshold float DEFAULT 0.7,
    max_results int DEFAULT 10
)
RETURNS TABLE (
    id bigint,
    content text,
    metadata jsonb,
    source text,
    page integer,
    section text,
    text_rank float,
    vector_similarity float,
    combined_score float
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        de.id,
        de.content,
        de.metadata,
        de.source,
        de.page,
        de.section,
        ts_rank(to_tsvector('english', de.content), plainto_tsquery('english', search_query)) as text_rank,
        CASE 
            WHEN query_embedding IS NOT NULL THEN 1 - (de.embedding <=> query_embedding)
            ELSE 0.0
        END as vector_similarity,
        CASE 
            WHEN query_embedding IS NOT NULL THEN 
                (ts_rank(to_tsvector('english', de.content), plainto_tsquery('english', search_query)) * 0.3) +
                ((1 - (de.embedding <=> query_embedding)) * 0.7)
            ELSE ts_rank(to_tsvector('english', de.content), plainto_tsquery('english', search_query))
        END as combined_score
    FROM document_embeddings de
    WHERE 
        to_tsvector('english', de.content) @@ plainto_tsquery('english', search_query)
        OR (query_embedding IS NOT NULL AND 1 - (de.embedding <=> query_embedding) > similarity_threshold)
    ORDER BY combined_score DESC
    LIMIT max_results;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_document_embeddings_updated_at
    BEFORE UPDATE ON document_embeddings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions (adjust as needed for your setup)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON document_embeddings TO your_app_user;
-- GRANT USAGE, SELECT ON SEQUENCE document_embeddings_id_seq TO your_app_user;

COMMENT ON TABLE document_embeddings IS 'Direct embeddings storage bypassing Flowise document store system';
COMMENT ON COLUMN document_embeddings.embedding IS 'Vector embedding (1536 dimensions for OpenAI text-embedding-ada-002)';
COMMENT ON COLUMN document_embeddings.metadata IS 'JSON metadata including pagePrefix, discipline, security level, etc.';
COMMENT ON FUNCTION search_similar_documents IS 'Vector similarity search using cosine distance';
COMMENT ON FUNCTION hybrid_search_documents IS 'Hybrid search combining full-text and vector similarity';
