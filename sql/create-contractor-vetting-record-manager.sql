-- Create Contractor Vetting Record Manager Tables
-- This SQL file creates tables for deduplication and incremental ingestion per 1300_00220 implementation plan

-- 1. Document Hashes Table (for deduplication per 1300_00220 Record Manager integration)
CREATE TABLE IF NOT EXISTS public.contractor_vetting_document_hashes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES public.a_02400_contractor_vetting_documents(id) ON DELETE CASCADE,
    version TEXT NOT NULL,
    document_hash TEXT NOT NULL, -- SHA-256 hash of the entire document
    content_hash TEXT NOT NULL, -- SHA-256 hash of document content (for incremental ingestion)
    chunk_id TEXT, -- Specific chunk identifier for vector store deduplication
    file_size BIGINT,
    mime_type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    source_path TEXT, -- Original file path
    department_id UUID REFERENCES public.organizations(id), -- Department scoping
    UNIQUE(document_hash, version) -- Prevent duplicate document versions
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_vetting_document_hashes IS 'Document hashes for deduplication and incremental ingestion per 1300_00220';
COMMENT ON COLUMN public.contractor_vetting_document_hashes.document_id IS 'Reference to main document';
COMMENT ON COLUMN public.contractor_vetting_document_hashes.version IS 'Document version for hash uniqueness';
COMMENT ON COLUMN public.contractor_vetting_document_hashes.document_hash IS 'SHA-256 hash of entire document for deduplication';
COMMENT ON COLUMN public.contractor_vetting_document_hashes.content_hash IS 'SHA-256 hash of content for incremental ingestion';
COMMENT ON COLUMN public.contractor_vetting_document_hashes.chunk_id IS 'Chunk identifier for vector store deduplication';
COMMENT ON COLUMN public.contractor_vetting_document_hashes.source_path IS 'Original file path for tracking';

-- 2. Ingestion Registry Table (for tracking incremental ingestion)
CREATE TABLE IF NOT EXISTS public.contractor_vetting_ingestion_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_hash TEXT NOT NULL,
    content_hash TEXT NOT NULL,
    ingestion_status TEXT DEFAULT 'pending' CHECK (ingestion_status IN ('pending', 'processing', 'completed', 'failed', 'skipped')),
    ingestion_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completion_timestamp TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    vector_store_id TEXT, -- Reference to vector store record
    metadata JSONB, -- Additional ingestion metadata
    department_id UUID REFERENCES public.organizations(id)
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_vetting_ingestion_registry IS 'Registry for tracking document ingestion status per 1300_00220';
COMMENT ON COLUMN public.contractor_vetting_ingestion_registry.document_hash IS 'Document hash for deduplication';
COMMENT ON COLUMN public.contractor_vetting_ingestion_registry.content_hash IS 'Content hash for incremental processing';
COMMENT ON COLUMN public.contractor_vetting_ingestion_registry.ingestion_status IS 'Current ingestion status';
COMMENT ON COLUMN public.contractor_vetting_ingestion_registry.vector_store_id IS 'Reference to vector store record';
COMMENT ON COLUMN public.contractor_vetting_ingestion_registry.metadata IS 'Additional ingestion metadata';

-- 3. Document Parts Table (for discrete additions per 1300_00220)
CREATE TABLE IF NOT EXISTS public.contractor_vetting_document_parts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES public.a_02400_contractor_vetting_documents(id) ON DELETE CASCADE,
    part_number TEXT NOT NULL,
    part_title TEXT,
    content_hash TEXT NOT NULL, -- Hash of this specific part
    part_content TEXT, -- Extracted content for this part
    start_page INTEGER,
    end_page INTEGER,
    word_count INTEGER,
    character_count INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    version TEXT DEFAULT '1.0.0',
    parent_part_id UUID REFERENCES public.contractor_vetting_document_parts(id), -- For hierarchical parts
    UNIQUE(document_id, part_number, version)
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_vetting_document_parts IS 'Document parts for discrete additions per 1300_00220';
COMMENT ON COLUMN public.contractor_vetting_document_parts.document_id IS 'Reference to main document';
COMMENT ON COLUMN public.contractor_vetting_document_parts.part_number IS 'Part identifier';
COMMENT ON COLUMN public.contractor_vetting_document_parts.content_hash IS 'Hash of this specific part';
COMMENT ON COLUMN public.contractor_vetting_document_parts.part_content IS 'Extracted content for this part';
COMMENT ON COLUMN public.contractor_vetting_document_parts.parent_part_id IS 'Parent part for hierarchical structure';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_document_hashes_doc_id ON contractor_vetting_document_hashes(document_id);
CREATE INDEX IF NOT EXISTS idx_document_hashes_hash ON contractor_vetting_document_hashes(document_hash);
CREATE INDEX IF NOT EXISTS idx_document_hashes_content_hash ON contractor_vetting_document_hashes(content_hash);
CREATE INDEX IF NOT EXISTS idx_document_hashes_dept ON contractor_vetting_document_hashes(department_id);
CREATE INDEX IF NOT EXISTS idx_ingestion_registry_status ON contractor_vetting_ingestion_registry(ingestion_status);
CREATE INDEX IF NOT EXISTS idx_ingestion_registry_hash ON contractor_vetting_ingestion_registry(document_hash);
CREATE INDEX IF NOT EXISTS idx_ingestion_registry_dept ON contractor_vetting_ingestion_registry(department_id);
CREATE INDEX IF NOT EXISTS idx_document_parts_doc_id ON contractor_vetting_document_parts(document_id);
CREATE INDEX IF NOT EXISTS idx_document_parts_hash ON contractor_vetting_document_parts(content_hash);
CREATE INDEX IF NOT EXISTS idx_document_parts_parent ON contractor_vetting_document_parts(parent_part_id);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_document_hashes_updated_at 
    BEFORE UPDATE ON contractor_vetting_document_hashes 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_document_parts_updated_at 
    BEFORE UPDATE ON contractor_vetting_document_parts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add Row Level Security policies
ALTER TABLE contractor_vetting_document_hashes ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_vetting_ingestion_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_vetting_document_parts ENABLE ROW LEVEL SECURITY;

-- Grant necessary permissions
GRANT ALL ON TABLE contractor_vetting_document_hashes TO authenticated;
GRANT ALL ON TABLE contractor_vetting_ingestion_registry TO authenticated;
GRANT ALL ON TABLE contractor_vetting_document_parts TO authenticated;

-- Sample data insertion for testing
-- INSERT INTO contractor_vetting_document_hashes (document_id, version, document_hash, content_hash, file_size, mime_type, source_path)
-- VALUES ('00000000-0000-0000-0000-000000000000', '1.0.0', 'dummy_hash_12345', 'content_hash_12345', 1024000, 'application/pdf', '/test/documents/financial.pdf');

-- INSERT INTO contractor_vetting_ingestion_registry (document_hash, content_hash, ingestion_status, vector_store_id)
-- VALUES ('dummy_hash_12345', 'content_hash_12345', 'completed', 'vector_store_12345');

-- Confirmation message
SELECT 'Contractor Vetting Record Manager tables created successfully per 1300_00220 implementation plan' AS result;
