-- Update document_embeddings table to support department-aware embeddings
-- FIXED: Use UUID for document_store_id to match document_stores.id type

-- Add new columns for department awareness (using correct UUID type)
ALTER TABLE document_embeddings 
ADD COLUMN IF NOT EXISTS document_store_id UUID REFERENCES document_stores(id),
ADD COLUMN IF NOT EXISTS discipline_code TEXT,
ADD COLUMN IF NOT EXISTS flowise_store_id TEXT;

-- Create indexes for efficient department-based searching
CREATE INDEX IF NOT EXISTS idx_document_embeddings_document_store_id ON document_embeddings(document_store_id);
CREATE INDEX IF NOT EXISTS idx_document_embeddings_discipline_code ON document_embeddings(discipline_code);
CREATE INDEX IF NOT EXISTS idx_document_embeddings_flowise_store_id ON document_embeddings(flowise_store_id);

-- Create composite index for department + content search
CREATE INDEX IF NOT EXISTS idx_document_embeddings_discipline_content ON document_embeddings(discipline_code, content);

-- Update existing records to have discipline codes (if any exist without them)
UPDATE document_embeddings 
SET discipline_code = '00435'
WHERE discipline_code IS NULL;

-- Create function for department-aware search
CREATE OR REPLACE FUNCTION search_department_embeddings(
    department_code text,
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
    discipline_code text,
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
        de.discipline_code,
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
        de.discipline_code = department_code
        AND (
            to_tsvector('english', de.content) @@ plainto_tsquery('english', search_query)
            OR de.content ILIKE '%' || search_query || '%'
            OR (query_embedding IS NOT NULL AND 1 - (de.embedding <=> query_embedding) > similarity_threshold)
        )
    ORDER BY combined_score DESC
    LIMIT max_results;
END;
$$ LANGUAGE plpgsql;

-- Create view for consolidated document information
CREATE OR REPLACE VIEW consolidated_documents AS
SELECT 
    de.id as embedding_id,
    de.source,
    de.content,
    de.metadata,
    de.discipline_code,
    de.created_at as embedding_created_at,
    ds.id as document_store_uuid,
    ds.name as document_store_name,
    ds.description as document_store_description,
    ds.security_level,
    ds.access_roles,
    fd.id as flowise_document_id,
    fd.document_name,
    fd.original_filename,
    fd.file_size,
    fd.mime_type,
    fd.total_chunks,
    fd.total_characters,
    fd.status as processing_status,
    fd.uploaded_at,
    fd.processed_at
FROM document_embeddings de
LEFT JOIN document_stores ds ON de.document_store_id = ds.id
LEFT JOIN flowise_documents fd ON fd.document_store_id = ds.id 
    AND fd.original_filename = de.source;

-- Create function to get department statistics
CREATE OR REPLACE FUNCTION get_department_embedding_stats(department_code text DEFAULT NULL)
RETURNS TABLE (
    discipline_code text,
    document_store_name text,
    document_store_uuid uuid,
    total_embeddings bigint,
    total_documents bigint,
    avg_chunks_per_document numeric,
    latest_upload timestamptz,
    security_level text
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        de.discipline_code,
        ds.name as document_store_name,
        ds.id as document_store_uuid,
        COUNT(de.id) as total_embeddings,
        COUNT(DISTINCT de.source) as total_documents,
        ROUND(COUNT(de.id)::numeric / NULLIF(COUNT(DISTINCT de.source), 0), 2) as avg_chunks_per_document,
        MAX(de.created_at) as latest_upload,
        ds.security_level
    FROM document_embeddings de
    LEFT JOIN document_stores ds ON de.document_store_id = ds.id
    WHERE (department_code IS NULL OR de.discipline_code = department_code)
    GROUP BY de.discipline_code, ds.name, ds.id, ds.security_level
    ORDER BY total_embeddings DESC;
END;
$$ LANGUAGE plpgsql;

-- Create function to link existing embeddings to document stores by discipline code
CREATE OR REPLACE FUNCTION link_embeddings_to_stores()
RETURNS TABLE (
    updated_count bigint,
    discipline_code text,
    document_store_id uuid
) AS $$
BEGIN
    RETURN QUERY
    WITH updates AS (
        UPDATE document_embeddings de
        SET document_store_id = ds.id,
            flowise_store_id = ds.flowise_id
        FROM document_stores ds
        WHERE de.discipline_code = ds.discipline_code
        AND de.document_store_id IS NULL
        AND ds.is_active = true
        RETURNING de.discipline_code, ds.id as store_id
    )
    SELECT 
        COUNT(*) as updated_count,
        updates.discipline_code,
        updates.store_id as document_store_id
    FROM updates
    GROUP BY updates.discipline_code, updates.store_id;
END;
$$ LANGUAGE plpgsql;

-- Add comments for documentation
COMMENT ON COLUMN document_embeddings.document_store_id IS 'UUID reference to document_stores table for department routing';
COMMENT ON COLUMN document_embeddings.discipline_code IS 'Page prefix/discipline code for department-specific routing';
COMMENT ON COLUMN document_embeddings.flowise_store_id IS 'Flowise store ID for integration when available';
COMMENT ON FUNCTION search_department_embeddings IS 'Search embeddings within a specific department with hybrid text+vector search';
COMMENT ON VIEW consolidated_documents IS 'Unified view of document embeddings with store and processing information';
COMMENT ON FUNCTION get_department_embedding_stats IS 'Get statistics about embeddings by department';
COMMENT ON FUNCTION link_embeddings_to_stores IS 'Link existing embeddings to document stores based on discipline code';

-- Grant permissions (adjust as needed)
-- GRANT SELECT ON consolidated_documents TO your_app_user;
-- GRANT EXECUTE ON FUNCTION search_department_embeddings TO your_app_user;
-- GRANT EXECUTE ON FUNCTION get_department_embedding_stats TO your_app_user;
-- GRANT EXECUTE ON FUNCTION link_embeddings_to_stores TO your_app_user;

-- Example usage after running this script:
-- SELECT * FROM link_embeddings_to_stores(); -- Link existing embeddings to stores
-- SELECT * FROM get_department_embedding_stats(); -- View department statistics
-- SELECT * FROM search_department_embeddings('00435', 'contract terms'); -- Search department
-- SELECT * FROM consolidated_documents WHERE discipline_code = '00435'; -- View consolidated data
