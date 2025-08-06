-- Enhanced Record Manager for Department-Aware Embeddings
-- Implements duplicate prevention, versioning, and cleanup functionality

-- Create record manager table for tracking document processing
CREATE TABLE IF NOT EXISTS document_processing_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_store_id UUID REFERENCES document_stores(id),
    discipline_code TEXT NOT NULL,
    source_file TEXT NOT NULL,
    file_hash TEXT, -- SHA-256 hash of file content
    file_size BIGINT,
    mime_type TEXT,
    processing_method TEXT DEFAULT 'department_aware_embeddings',
    chunk_count INTEGER DEFAULT 0,
    total_characters INTEGER DEFAULT 0,
    status TEXT DEFAULT 'processing', -- processing, completed, failed, superseded
    version INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ,
    superseded_by UUID REFERENCES document_processing_records(id),
    metadata JSONB DEFAULT '{}',
    
    -- Ensure unique active records per file per department
    CONSTRAINT unique_active_document_per_department 
        EXCLUDE (discipline_code WITH =, source_file WITH =) 
        WHERE (status != 'superseded')
);

-- Create indexes for efficient record management
CREATE INDEX IF NOT EXISTS idx_processing_records_discipline_source ON document_processing_records(discipline_code, source_file);
CREATE INDEX IF NOT EXISTS idx_processing_records_status ON document_processing_records(status);
CREATE INDEX IF NOT EXISTS idx_processing_records_file_hash ON document_processing_records(file_hash);
CREATE INDEX IF NOT EXISTS idx_processing_records_store_id ON document_processing_records(document_store_id);

-- Create function to check for existing documents and handle duplicates
CREATE OR REPLACE FUNCTION check_document_exists(
    p_discipline_code text,
    p_source_file text,
    p_file_hash text DEFAULT NULL,
    p_file_size bigint DEFAULT NULL
)
RETURNS TABLE (
    exists boolean,
    record_id uuid,
    status text,
    version integer,
    chunk_count integer,
    action_required text
) AS $$
DECLARE
    existing_record document_processing_records%ROWTYPE;
BEGIN
    -- Look for existing active record
    SELECT * INTO existing_record
    FROM document_processing_records
    WHERE discipline_code = p_discipline_code
    AND source_file = p_source_file
    AND status != 'superseded'
    ORDER BY version DESC
    LIMIT 1;
    
    IF FOUND THEN
        -- Document exists, determine action needed
        IF existing_record.file_hash IS NOT NULL AND p_file_hash IS NOT NULL THEN
            IF existing_record.file_hash = p_file_hash THEN
                -- Same file, no action needed
                RETURN QUERY SELECT true, existing_record.id, existing_record.status, existing_record.version, existing_record.chunk_count, 'skip_duplicate'::text;
            ELSE
                -- Different file content, needs update
                RETURN QUERY SELECT true, existing_record.id, existing_record.status, existing_record.version, existing_record.chunk_count, 'update_version'::text;
            END IF;
        ELSIF existing_record.file_size IS NOT NULL AND p_file_size IS NOT NULL THEN
            IF existing_record.file_size = p_file_size THEN
                -- Likely same file, skip
                RETURN QUERY SELECT true, existing_record.id, existing_record.status, existing_record.version, existing_record.chunk_count, 'skip_likely_duplicate'::text;
            ELSE
                -- Different size, update
                RETURN QUERY SELECT true, existing_record.id, existing_record.status, existing_record.version, existing_record.chunk_count, 'update_version'::text;
            END IF;
        ELSE
            -- Insufficient info to determine, default to update
            RETURN QUERY SELECT true, existing_record.id, existing_record.status, existing_record.version, existing_record.chunk_count, 'update_version'::text;
        END IF;
    ELSE
        -- No existing record, safe to proceed
        RETURN QUERY SELECT false, NULL::uuid, NULL::text, 0, 0, 'proceed_new'::text;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Create function to start document processing (creates record)
CREATE OR REPLACE FUNCTION start_document_processing(
    p_document_store_id uuid,
    p_discipline_code text,
    p_source_file text,
    p_file_hash text DEFAULT NULL,
    p_file_size bigint DEFAULT NULL,
    p_mime_type text DEFAULT NULL,
    p_metadata jsonb DEFAULT '{}'
)
RETURNS TABLE (
    record_id uuid,
    action_taken text,
    version integer
) AS $$
DECLARE
    existing_check RECORD;
    new_record_id uuid;
    new_version integer := 1;
BEGIN
    -- Check if document already exists
    SELECT * INTO existing_check
    FROM check_document_exists(p_discipline_code, p_source_file, p_file_hash, p_file_size);
    
    IF existing_check.exists THEN
        CASE existing_check.action_required
            WHEN 'skip_duplicate', 'skip_likely_duplicate' THEN
                -- Return existing record, no action needed
                RETURN QUERY SELECT existing_check.record_id, existing_check.action_required, existing_check.version;
                RETURN;
            
            WHEN 'update_version' THEN
                -- Supersede existing record and create new version
                UPDATE document_processing_records
                SET status = 'superseded',
                    updated_at = NOW()
                WHERE id = existing_check.record_id;
                
                new_version := existing_check.version + 1;
        END CASE;
    END IF;
    
    -- Create new processing record
    INSERT INTO document_processing_records (
        document_store_id,
        discipline_code,
        source_file,
        file_hash,
        file_size,
        mime_type,
        version,
        metadata
    ) VALUES (
        p_document_store_id,
        p_discipline_code,
        p_source_file,
        p_file_hash,
        p_file_size,
        p_mime_type,
        new_version,
        p_metadata
    ) RETURNING id INTO new_record_id;
    
    RETURN QUERY SELECT new_record_id, 'created_new'::text, new_version;
END;
$$ LANGUAGE plpgsql;

-- Create function to complete document processing
CREATE OR REPLACE FUNCTION complete_document_processing(
    p_record_id uuid,
    p_chunk_count integer,
    p_total_characters integer,
    p_embedding_ids bigint[] DEFAULT NULL
)
RETURNS boolean AS $$
BEGIN
    UPDATE document_processing_records
    SET status = 'completed',
        chunk_count = p_chunk_count,
        total_characters = p_total_characters,
        processed_at = NOW(),
        updated_at = NOW(),
        metadata = metadata || jsonb_build_object(
            'embedding_ids', p_embedding_ids,
            'completed_at', NOW()
        )
    WHERE id = p_record_id;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- Create function to clean up old embeddings when updating
CREATE OR REPLACE FUNCTION cleanup_superseded_embeddings(
    p_discipline_code text,
    p_source_file text,
    p_current_record_id uuid
)
RETURNS TABLE (
    deleted_embeddings_count bigint,
    deleted_records_count bigint
) AS $$
DECLARE
    embedding_count bigint;
    record_count bigint;
BEGIN
    -- Delete embeddings from superseded records
    WITH superseded_records AS (
        SELECT id, metadata->'embedding_ids' as embedding_ids
        FROM document_processing_records
        WHERE discipline_code = p_discipline_code
        AND source_file = p_source_file
        AND status = 'superseded'
        AND id != p_current_record_id
    )
    DELETE FROM document_embeddings
    WHERE id = ANY(
        SELECT jsonb_array_elements_text(embedding_ids)::bigint
        FROM superseded_records
        WHERE embedding_ids IS NOT NULL
    );
    
    GET DIAGNOSTICS embedding_count = ROW_COUNT;
    
    -- Delete superseded processing records (older than 7 days)
    DELETE FROM document_processing_records
    WHERE discipline_code = p_discipline_code
    AND source_file = p_source_file
    AND status = 'superseded'
    AND updated_at < NOW() - INTERVAL '7 days'
    AND id != p_current_record_id;
    
    GET DIAGNOSTICS record_count = ROW_COUNT;
    
    RETURN QUERY SELECT embedding_count, record_count;
END;
$$ LANGUAGE plpgsql;

-- Create function to get document processing status
CREATE OR REPLACE FUNCTION get_document_processing_status(
    p_discipline_code text DEFAULT NULL,
    p_source_file text DEFAULT NULL
)
RETURNS TABLE (
    record_id uuid,
    discipline_code text,
    source_file text,
    status text,
    version integer,
    chunk_count integer,
    total_characters integer,
    created_at timestamptz,
    processed_at timestamptz,
    file_size bigint,
    mime_type text
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        dpr.id,
        dpr.discipline_code,
        dpr.source_file,
        dpr.status,
        dpr.version,
        dpr.chunk_count,
        dpr.total_characters,
        dpr.created_at,
        dpr.processed_at,
        dpr.file_size,
        dpr.mime_type
    FROM document_processing_records dpr
    WHERE (p_discipline_code IS NULL OR dpr.discipline_code = p_discipline_code)
    AND (p_source_file IS NULL OR dpr.source_file = p_source_file)
    AND dpr.status != 'superseded'
    ORDER BY dpr.created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_processing_record_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_processing_records_updated_at
    BEFORE UPDATE ON document_processing_records
    FOR EACH ROW
    EXECUTE FUNCTION update_processing_record_timestamp();

-- Add comments
COMMENT ON TABLE document_processing_records IS 'Record manager for tracking document processing and preventing duplicates';
COMMENT ON FUNCTION check_document_exists IS 'Check if document already exists and determine required action';
COMMENT ON FUNCTION start_document_processing IS 'Start document processing with duplicate prevention';
COMMENT ON FUNCTION complete_document_processing IS 'Mark document processing as completed';
COMMENT ON FUNCTION cleanup_superseded_embeddings IS 'Clean up old embeddings when document is updated';
COMMENT ON FUNCTION get_document_processing_status IS 'Get current processing status for documents';

-- Example usage:
-- 1. Check if document exists:
-- SELECT * FROM check_document_exists('00435', 'contract.pdf', 'sha256hash', 1024000);

-- 2. Start processing:
-- SELECT * FROM start_document_processing(
--     'uuid-of-document-store',
--     '00435',
--     'contract.pdf',
--     'sha256hash',
--     1024000,
--     'application/pdf',
--     '{"title": "Contract Document"}'
-- );

-- 3. Complete processing:
-- SELECT complete_document_processing('record-uuid', 5, 10000, ARRAY[1,2,3,4,5]);

-- 4. Get status:
-- SELECT * FROM get_document_processing_status('00435', 'contract.pdf');

-- 5. Cleanup old versions:
-- SELECT * FROM cleanup_superseded_embeddings('00435', 'contract.pdf', 'current-record-uuid');
