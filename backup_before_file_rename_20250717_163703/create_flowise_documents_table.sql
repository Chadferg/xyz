-- Create table to track individual Flowise documents and loaders
-- This provides a local cache/index of what's in each Flowise document store

CREATE TABLE IF NOT EXISTS public.flowise_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Document Store Reference
    document_store_id UUID NOT NULL REFERENCES public.document_stores(id) ON DELETE CASCADE,
    
    -- Flowise Identifiers
    flowise_loader_id TEXT NOT NULL,
    flowise_file_id TEXT,
    
    -- Document Information
    document_name TEXT NOT NULL,
    original_filename TEXT,
    file_size BIGINT,
    mime_type TEXT,
    
    -- Processing Information
    loader_name TEXT,
    loader_type TEXT,
    splitter_name TEXT,
    total_chunks INTEGER DEFAULT 0,
    total_characters INTEGER DEFAULT 0,
    
    -- Status and Metadata
    status TEXT DEFAULT 'EMPTY' CHECK (status IN ('EMPTY', 'SYNC', 'UPSERTED', 'ERROR')),
    uploaded_at TIMESTAMPTZ,
    processed_at TIMESTAMPTZ,
    
    -- Metadata from Flowise
    loader_config JSONB DEFAULT '{}',
    document_metadata JSONB DEFAULT '{}',
    splitter_config JSONB DEFAULT '{}',
    
    -- Local tracking
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    last_synced_at TIMESTAMPTZ DEFAULT now(),
    
    -- Ensure unique combination of store + loader + file
    UNIQUE(document_store_id, flowise_loader_id, flowise_file_id)
);

-- Comments for documentation
COMMENT ON TABLE public.flowise_documents IS 'Local tracking of individual documents and loaders within Flowise document stores';
COMMENT ON COLUMN public.flowise_documents.document_store_id IS 'Reference to the document store containing this document';
COMMENT ON COLUMN public.flowise_documents.flowise_loader_id IS 'Flowise loader ID that processed this document';
COMMENT ON COLUMN public.flowise_documents.flowise_file_id IS 'Flowise file ID (if available)';
COMMENT ON COLUMN public.flowise_documents.document_name IS 'Display name for the document';
COMMENT ON COLUMN public.flowise_documents.original_filename IS 'Original filename when uploaded';
COMMENT ON COLUMN public.flowise_documents.file_size IS 'File size in bytes';
COMMENT ON COLUMN public.flowise_documents.mime_type IS 'MIME type of the document';
COMMENT ON COLUMN public.flowise_documents.loader_name IS 'Human-readable name of the loader';
COMMENT ON COLUMN public.flowise_documents.loader_type IS 'Type of loader (pdfFile, textFile, etc.)';
COMMENT ON COLUMN public.flowise_documents.splitter_name IS 'Text splitter used for chunking';
COMMENT ON COLUMN public.flowise_documents.total_chunks IS 'Number of chunks created from this document';
COMMENT ON COLUMN public.flowise_documents.total_characters IS 'Total character count in the document';
COMMENT ON COLUMN public.flowise_documents.status IS 'Processing status in Flowise';
COMMENT ON COLUMN public.flowise_documents.uploaded_at IS 'When the document was uploaded to Flowise';
COMMENT ON COLUMN public.flowise_documents.processed_at IS 'When the document was processed/embedded';
COMMENT ON COLUMN public.flowise_documents.loader_config IS 'Flowise loader configuration';
COMMENT ON COLUMN public.flowise_documents.document_metadata IS 'Document metadata from Flowise';
COMMENT ON COLUMN public.flowise_documents.splitter_config IS 'Text splitter configuration';
COMMENT ON COLUMN public.flowise_documents.last_synced_at IS 'Last time this record was synced from Flowise';

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_flowise_documents_store_id ON public.flowise_documents(document_store_id);
CREATE INDEX IF NOT EXISTS idx_flowise_documents_loader_id ON public.flowise_documents(flowise_loader_id);
CREATE INDEX IF NOT EXISTS idx_flowise_documents_status ON public.flowise_documents(status);
CREATE INDEX IF NOT EXISTS idx_flowise_documents_name ON public.flowise_documents(document_name);
CREATE INDEX IF NOT EXISTS idx_flowise_documents_uploaded ON public.flowise_documents(uploaded_at);
CREATE INDEX IF NOT EXISTS idx_flowise_documents_synced ON public.flowise_documents(last_synced_at);

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_flowise_documents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS trigger_update_flowise_documents_updated_at ON public.flowise_documents;
CREATE TRIGGER trigger_update_flowise_documents_updated_at
    BEFORE UPDATE ON public.flowise_documents
    FOR EACH ROW
    EXECUTE FUNCTION update_flowise_documents_updated_at();

-- Grant appropriate permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.flowise_documents TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.flowise_documents TO service_role;

-- Create a view for easy querying with store information
CREATE OR REPLACE VIEW public.flowise_documents_with_stores AS
SELECT 
    fd.*,
    ds.name as store_name,
    ds.description as store_description,
    ds.metadata as store_metadata
FROM public.flowise_documents fd
JOIN public.document_stores ds ON fd.document_store_id = ds.id
WHERE ds.is_active = true;

COMMENT ON VIEW public.flowise_documents_with_stores IS 'View combining Flowise documents with their document store information';

-- Grant permissions on the view
GRANT SELECT ON public.flowise_documents_with_stores TO authenticated;
GRANT SELECT ON public.flowise_documents_with_stores TO service_role;
