-- Enhance Document Control Documents Table
-- Add columns to support hybrid storage approach (Flowise + Supabase bucket)

-- Add new columns to track hybrid storage
ALTER TABLE public.a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.document_stores(id),
ADD COLUMN IF NOT EXISTS storage_type TEXT CHECK (storage_type IN ('flowise_store', 'supabase_bucket')),
ADD COLUMN IF NOT EXISTS storage_path TEXT,
ADD COLUMN IF NOT EXISTS is_embedded BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS embedding_details JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS flowise_document_id TEXT,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- Add comments for new columns
COMMENT ON COLUMN public.a_00900_doccontrol_documents.store_id IS 'Reference to the logical document store';
COMMENT ON COLUMN public.a_00900_doccontrol_documents.storage_type IS 'Type of storage used: flowise_store or supabase_bucket';
COMMENT ON COLUMN public.a_00900_doccontrol_documents.storage_path IS 'Path/ID for retrieving the document from storage';
COMMENT ON COLUMN public.a_00900_doccontrol_documents.is_embedded IS 'Whether document has been processed for vector search';
COMMENT ON COLUMN public.a_00900_doccontrol_documents.embedding_details IS 'Metadata about embedding process (model, chunking, etc.)';
COMMENT ON COLUMN public.a_00900_doccontrol_documents.flowise_document_id IS 'ID returned by Flowise after document upsert';
COMMENT ON COLUMN public.a_00900_doccontrol_documents.updated_at IS 'Timestamp of last update';

-- Create indexes for new columns to improve query performance
CREATE INDEX IF NOT EXISTS idx_doccontrol_store_id ON public.a_00900_doccontrol_documents(store_id);
CREATE INDEX IF NOT EXISTS idx_doccontrol_storage_type ON public.a_00900_doccontrol_documents(storage_type);
CREATE INDEX IF NOT EXISTS idx_doccontrol_is_embedded ON public.a_00900_doccontrol_documents(is_embedded);
CREATE INDEX IF NOT EXISTS idx_doccontrol_flowise_id ON public.a_00900_doccontrol_documents(flowise_document_id);

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_doccontrol_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at on row changes
DROP TRIGGER IF EXISTS trigger_update_doccontrol_updated_at ON public.a_00900_doccontrol_documents;
CREATE TRIGGER trigger_update_doccontrol_updated_at
    BEFORE UPDATE ON public.a_00900_doccontrol_documents
    FOR EACH ROW
    EXECUTE FUNCTION update_doccontrol_updated_at();

-- Grant permissions for the enhanced table
GRANT SELECT, INSERT, UPDATE, DELETE ON public.a_00900_doccontrol_documents TO authenticated;
