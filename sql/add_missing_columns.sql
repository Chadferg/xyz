-- Migration to add all missing columns to a_00900_doccontrol_documents table
BEGIN;

ALTER TABLE a_00900_doccontrol_documents
ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES document_stores(id),
ADD COLUMN IF NOT EXISTS storage_type TEXT CHECK (storage_type IN ('flowise_store', 'supabase_bucket')),
ADD COLUMN IF NOT EXISTS flowise_document_id TEXT,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now(),
ADD COLUMN IF NOT EXISTS title TEXT,
ADD COLUMN IF NOT EXISTS embedding_details JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS is_embedded BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS storage_path TEXT;

COMMENT ON COLUMN a_00900_doccontrol_documents.store_id IS 'Reference to the document store this document belongs to';
COMMENT ON COLUMN a_00900_doccontrol_documents.storage_type IS 'Type of storage used: flowise_store or supabase_bucket';
COMMENT ON COLUMN a_00900_doccontrol_documents.flowise_document_id IS 'ID returned by Flowise after document upsert';
COMMENT ON COLUMN a_00900_doccontrol_documents.title IS 'Document title for display purposes';
COMMENT ON COLUMN a_00900_doccontrol_documents.embedding_details IS 'Metadata about embedding process';
COMMENT ON COLUMN a_00900_doccontrol_documents.is_embedded IS 'Whether document has been processed for vector search';

COMMIT;
