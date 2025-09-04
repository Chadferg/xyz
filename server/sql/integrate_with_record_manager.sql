-- ======================================================================================
-- RECORD MANAGER INTEGRATION: VECTOR SEARCH ENHANCEMENT
--
-- This file integrates the enhanced vector search with your existing
-- LangChain Record Manager data storage system from docs/1399_RECORD_MANAGER_DATA_STORAGE.md
-- ======================================================================================

-- Enable required extensions (already available in your setup)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- ======================================================================================
-- INTEGRATED HYBRID SEARCH FUNCTIONS
-- Now work with your Record Manager tables: a_00900_doccontrol_documents
-- ======================================================================================

CREATE OR REPLACE FUNCTION hybrid_search_record_manager_documents(
    query_text TEXT,
    similarity_threshold FLOAT DEFAULT 0.7,
    limit_count INTEGER DEFAULT 100,
    user_id_param UUID DEFAULT NULL
)
RETURNS TABLE (
    document_id UUID,
    title TEXT,
    description TEXT,
    file_path TEXT,
    storage_url TEXT,
    status TEXT,
    langchain_processing_status TEXT,
    langchain_chunk_count INTEGER,
    embedding_count BIGINT,
    job_count BIGINT,
    score REAL,
    rank_type TEXT,
    organization_id UUID,
    created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Return hybrid search results integrated with your Record Manager data
    RETURN QUERY
    WITH document_stats AS (
        -- Get document statistics from your tables
        SELECT
            d.id,
            COUNT(DISTINCT e.id) as embedding_count,
            COUNT(DISTINCT j.id) as job_count,
            MAX(j.completed_at) as last_job_completed
        FROM a_00900_doccontrol_documents d
        LEFT JOIN a_00900_doccontrol_document_embeddings e ON d.id = e.document_id
        LEFT JOIN a_00900_doccontrol_langchain_jobs j ON d.id = j.document_id
        GROUP BY d.id
    ),

    user_context AS (
        -- Get user context if provided
        SELECT
            ae.organisation_id,
            ae.project_id,
            ae.project_phase_id
        FROM active_entities ae
        WHERE user_id_param IS NOT NULL
          AND ae.user_id = user_id_param
        LIMIT 1
    ),

    scored_results AS (
        -- Your main document table with Record Manager integration
        SELECT
            d.id AS document_id,
            d.title,
            d.description,
            d.file_path,
            d.storage_url,
            d.status,
            d.langchain_processing_status,
            d.langchain_chunk_count,
            ds.embedding_count,
            ds.job_count,
            d.organization_id,
            d.created_at,

            -- Enhanced hybrid scoring
            (ts_rank_cd(to_tsvector('english',
                coalesce(d.title, '') || ' ' ||
                coalesce(d.description, '') || ' ' ||
                coalesce(d.keywords::text, '') || ' ' ||
                coalesce(d.tags::text, '') || ' ' ||
                coalesce(d.langchain_metadata->>'source', '')
            ), plainto_tsquery('english', query_text)) * 3.0 +

            CASE
                WHEN d.title ILIKE '%' || query_text || '%' THEN 5.0
                WHEN d.description ILIKE '%' || query_text || '%' THEN 3.0
                WHEN d.keywords::text ILIKE '%' || query_text || '%' THEN 2.0
                WHEN d.langchain_processing_status = 'completed' THEN 1.5
                WHEN d.organization_id IN (SELECT organisation_id FROM user_context) THEN 1.0
                ELSE 0.5
            END) AS combined_score,

            'record_manager_hybrid'::TEXT AS rank_type

        FROM a_00900_doccontrol_documents d
        LEFT JOIN document_stats ds ON d.id = ds.id
        WHERE d.langchain_processing_status != 'failed'
          AND d.status != 'deleted'
          AND (
              -- Full-text search
              to_tsvector('english', coalesce(d.title, '') || ' ' || coalesce(d.description, '')) @@
              plainto_tsquery('english', query_text)

              -- Exact matches
              OR d.title ILIKE '%' || query_text || '%'
              OR d.description ILIKE '%' || query_text || '%'
              OR d.keywords::text ILIKE '%' || query_text || '%'
              OR d.tags::text ILIKE '%' || query_text || '%'
              OR d.langchain_metadata->>'source' ILIKE '%' || query_text || '%'

              -- Record Manager specific fields
              OR d.langchain_loader_type ILIKE '%' || query_text || '%'
              OR d.langchain_embedding_model ILIKE '%' || query_text || '%'
          )
    )

    SELECT
        sr.document_id,
        sr.title,
        sr.description,
        sr.file_path,
        sr.storage_url,
        sr.status,
        sr.langchain_processing_status,
        sr.langchain_chunk_count,
        sr.embedding_count,
        sr.job_count,
        sr.combined_score AS score,
        sr.rank_type,
        sr.organization_id,
        sr.created_at
    FROM scored_results sr
    WHERE sr.combined_score > similarity_threshold
    ORDER BY sr.combined_score DESC,
             sr.embedding_count DESC, -- Prefer documents with embeddings
             sr.created_at DESC
    LIMIT limit_count;
END;
$$;

-- ======================================================================================
-- VECTOR SEARCH FUNCTION USING RECORD MANAGER EMBEDDINGS
-- This function can leverage your actual stored embeddings
-- ======================================================================================

CREATE OR REPLACE FUNCTION semantic_search_record_manager_vector(
    search_embedding VECTOR(1536), -- 1536 for OpenAI's text-embedding-3-small
    similarity_threshold FLOAT DEFAULT 0.7,
    limit_count INTEGER DEFAULT 50,
    user_id_param UUID DEFAULT NULL
)
RETURNS TABLE (
    document_id UUID,
    chunk_index INTEGER,
    chunk_text TEXT,
    similarity_score FLOAT,
    embedding_model VARCHAR(100),
    chunk_metadata JSONB,
    title TEXT,
    file_name TEXT,
    organization_id UUID,
    created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Semantic search using your stored embeddings with document metadata
    RETURN QUERY
    WITH vector_results AS (
        SELECT
            e.document_id,
            e.chunk_index,
            e.chunk_text,
            e.chunk_metadata,
            e.embedding_model,
            e.created_at,
            -- Cosine similarity scoring
            1 - (e.embedding <=> search_embedding) AS similarity

        FROM a_00900_doccontrol_document_embeddings e
        WHERE 1 - (e.embedding <=> search_embedding) > similarity_threshold
    ),

    document_info AS (
        SELECT
            d.id,
            d.title,
            d.file_name,
            d.organization_id,
            d.langchain_processing_status
        FROM a_00900_doccontrol_documents d
        WHERE d.langchain_processing_status = 'completed'
          AND d.status != 'deleted'
    )

    SELECT
        vr.document_id,
        vr.chunk_index::INTEGER,
        vr.chunk_text,
        vr.similarity::FLOAT AS similarity_score,
        vr.embedding_model,
        vr.chunk_metadata,
        di.title,
        di.file_name,
        di.organization_id,
        vr.created_at
    FROM vector_results vr
    JOIN document_info di ON vr.document_id = di.id
    ORDER BY vr.similarity DESC
    LIMIT limit_count;
END;
$$;

-- ======================================================================================
-- VECTOR SEARCH ENHANCEMENT FOR RECORD MANAGER TABLES
-- ======================================================================================

-- Performance indexes for your Record Manager tables
CREATE INDEX IF NOT EXISTS idx_rm_docs_langchain_status
ON a_00900_doccontrol_documents(langchain_processing_status);

CREATE INDEX IF NOT EXISTS idx_rm_docs_langchain_trace
ON a_00900_doccontrol_documents(langchain_trace_id);

CREATE INDEX IF NOT EXISTS idx_rm_docs_langchain_loader
ON a_00900_doccontrol_documents(langchain_loader_type);

-- Embedding table indexes
CREATE INDEX IF NOT EXISTS idx_rm_embeddings_document
ON a_00900_doccontrol_document_embeddings(document_id);

CREATE INDEX IF NOT EXISTS idx_rm_embeddings_model
ON a_00900_doccontrol_document_embeddings(embedding_model);

-- Full-text search indexes for Record Manager content
CREATE INDEX IF NOT EXISTS idx_rm_docs_fts
ON a_00900_doccontrol_documents USING GIN (
    to_tsvector('english',
        coalesce(title, '') || ' ' ||
        coalesce(description, '') || ' ' ||
        coalesce(keywords::text, '') || ' ' ||
        coalesce(langchain_metadata->>'source', '')
    )
);

CREATE INDEX IF NOT EXISTS idx_rm_jobs_status
ON a_00900_doccontrol_langchain_jobs(status);

CREATE INDEX IF NOT EXISTS idx_rm_jobs_document
ON a_00900_doccontrol_langchain_jobs(document_id);

-- ======================================================================================
-- EXPANDED SEARCH FUNCTION FOR EMILS WITH RECORD MANAGER INTEGRATION
-- ======================================================================================

CREATE OR REPLACE FUNCTION hybrid_search_record_manager_emails(
    query_text TEXT,
    similarity_threshold FLOAT DEFAULT 0.7,
    limit_count INTEGER DEFAULT 100,
    user_id_param UUID DEFAULT NULL
)
RETURNS TABLE (
    email_id UUID,
    subject TEXT,
    sender_email TEXT,
    recipient_email TEXT,
    body_text TEXT,
    body_html TEXT,
    ai_summary TEXT,
    langchain_processed BOOLEAN,
    score REAL,
    rank_type TEXT,
    created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Enhanced email search with Record Manager compatibility
    RETURN QUERY
    WITH scored_emails AS (
        SELECT
            e.id AS email_id,
            e.subject,
            e.sender_email,
            e.recipient_email,
            e.body_text,
            e.body_html,
            e.ai_summary,
            CASE
                WHEN e.ai_summary IS NOT NULL AND e.ai_summary != '' THEN true
                ELSE false
            END AS langchain_processed,
            e.created_at,

            -- Enhanced email scoring with LangChain context
            (ts_rank_cd(to_tsvector('english',
                coalesce(e.subject, '') || ' ' ||
                coalesce(e.sender_name, '') || ' ' ||
                coalesce(e.ai_summary, '') || ' ' ||
                coalesce(e.body_text, '') || ' ' ||
                coalesce(array_to_string(e.ai_entities, ' '), '')
            ), plainto_tsquery('english', query_text)) * 3.0 +

            CASE
                WHEN e.subject ILIKE '%' || query_text || '%' THEN 4.0
                WHEN e.sender_email ILIKE '%' || query_text || '%' THEN 3.5
                WHEN e.ai_summary ILIKE '%' || query_text || '%' THEN 3.0
                WHEN e.sender_name ILIKE '%' || query_text || '%' THEN 2.5
                WHEN e.body_text ILIKE '%' || query_text || '%' THEN 2.0
                WHEN e.langchain_processed = true THEN 1.0  -- Boost LangChain processed emails
                ELSE 0.0
            END) AS combined_score,

            'record_manager_email_hybrid'::TEXT AS rank_type

        FROM emails e
        LEFT JOIN a_0900_user_langchain_settings uls ON e.user_id = uls.user_id
        WHERE e.is_deleted = false
          AND (
              e.subject ILIKE '%' || query_text || '%' OR
              e.sender_name ILIKE '%' || query_text || '%' OR
              e.sender_email ILIKE '%' || query_text || '%' OR
              e.recipient_email ILIKE '%' || query_text || '%' OR
              e.ai_summary ILIKE '%' || query_text || '%' OR
              e.body_text ILIKE '%' || query_text || '%' OR
              to_tsvector('english', coalesce(e.subject, '') || ' ' ||
                           coalesce(e.ai_summary, '')) @@
              plainto_tsquery('english', query_text)
          )
    )

    SELECT
        se.email_id,
        se.subject,
        se.sender_email,
        se.recipient_email,
        se.body_text,
        se.body_html,
        se.ai_summary,
        se.langchain_processed,
        se.combined_score AS score,
        se.rank_type,
        se.created_at
    FROM scored_emails se
    WHERE se.combined_score > similarity_threshold
    ORDER BY se.combined_score DESC, se.langchain_processed DESC, se.created_at DESC
    LIMIT limit_count;
END;
$$;

-- ======================================================================================
-- RECORD MANAGER CONFIGURATION FUNCTION
-- ======================================================================================

CREATE OR REPLACE FUNCTION get_record_manager_table_config()
RETURNS TABLE (
    table_name TEXT,
    description TEXT,
    record_count BIGINT,
    has_index BOOLEAN
) LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    SELECT
        t.table_name::TEXT,
        CASE
            WHEN t.table_name = 'a_00900_doccontrol_documents' THEN 'Enhanced document records with LangChain metadata'
            WHEN t.table_name = 'a_00900_doccontrol_document_embeddings' THEN 'Document text chunks and vector embeddings'
            WHEN t.table_name = 'a_00900_doccontrol_langchain_jobs' THEN 'Asynchronous processing job management'
            WHEN t.table_name = 'a_0900_user_langchain_settings' THEN 'User-specific LangChain configuration'
            ELSE 'Other table'
        END::TEXT AS description,
        CASE
            WHEN t.table_name = 'a_00900_doccontrol_documents' THEN
                (SELECT COUNT(*) FROM a_00900_doccontrol_documents)
            WHEN t.table_name = 'a_00900_doccontrol_document_embeddings' THEN
                (SELECT COUNT(*) FROM a_00900_doccontrol_document_embeddings)
            WHEN t.table_name = 'a_00900_doccontrol_langchain_jobs' THEN
                (SELECT COUNT(*) FROM a_00900_doccontrol_langchain_jobs)
            WHEN t.table_name = 'a_0900_user_langchain_settings' THEN
                (SELECT COUNT(*) FROM a_0900_user_langchain_settings)
            ELSE 0
        END::BIGINT AS record_count,
        CASE
            WHEN t.table_name = 'a_00900_doccontrol_documents' THEN
                EXISTS(SELECT 1 FROM pg_indexes WHERE tablename = 'a_00900_doccontrol_documents' AND indexname LIKE '%langchain%')
            WHEN t.table_name = 'a_00900_doccontrol_document_embeddings' THEN
                EXISTS(SELECT 1 FROM pg_indexes WHERE tablename = 'a_00900_doccontrol_document_embeddings')
            ELSE false
        END::BOOLEAN AS has_index
    FROM information_schema.tables t
    WHERE t.table_schema = 'public'
      AND t.table_name IN (
          'a_00900_doccontrol_documents',
          'a_00900_doccontrol_document_embeddings',
          'a_00900_doccontrol_langchain_jobs',
          'a_0900_user_langchain_settings'
      )
      AND t.table_type = 'BASE TABLE'
    ORDER BY t.table_name;
END;
$$;

-- ======================================================================================
-- END OF RECORD MANAGER INTEGRATION
-- ======================================================================================
