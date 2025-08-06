-- Create Document Stores Table
-- This table manages logical document store groupings for Flowise integration

CREATE TABLE IF NOT EXISTS public.document_stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    metadata JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true
);

-- Add comments for documentation
COMMENT ON TABLE public.document_stores IS 'Logical grouping for documents to be managed and upserted via Flowise';
COMMENT ON COLUMN public.document_stores.name IS 'Unique name for the document store';
COMMENT ON COLUMN public.document_stores.description IS 'Human-readable description of the store purpose';
COMMENT ON COLUMN public.document_stores.metadata IS 'Additional configuration and metadata for the store';
COMMENT ON COLUMN public.document_stores.is_active IS 'Whether this store is currently active for new documents';

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_document_stores_name ON public.document_stores(name);
CREATE INDEX IF NOT EXISTS idx_document_stores_active ON public.document_stores(is_active);

-- Insert initial document stores
INSERT INTO public.document_stores (name, description, metadata) VALUES
('general', 'General purpose document store', '{"default": true}'),
('contracts', 'Contract-related documents', '{"discipline": "contracts"}'),
('engineering', 'Engineering documentation', '{"discipline": "engineering"}'),
('safety', 'Safety and compliance documents', '{"discipline": "safety"}')
ON CONFLICT (name) DO NOTHING;

-- Grant appropriate permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.document_stores TO authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;
