-- Create Flowise Record Manager table for PostgreSQL/Supabase
-- This table tracks document chunks to prevent duplicates and manage document lifecycle

CREATE TABLE IF NOT EXISTS public.flowise_record_manager (
    uuid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT NOT NULL UNIQUE,
    group_id TEXT,
    updated_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now(),
    metadata JSONB DEFAULT '{}'
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_flowise_record_manager_key ON public.flowise_record_manager(key);
CREATE INDEX IF NOT EXISTS idx_flowise_record_manager_group_id ON public.flowise_record_manager(group_id);
CREATE INDEX IF NOT EXISTS idx_flowise_record_manager_updated_at ON public.flowise_record_manager(updated_at);

-- Add RLS (Row Level Security) policies if needed
ALTER TABLE public.flowise_record_manager ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users (adjust as needed for your security model)
CREATE POLICY "Enable all operations for authenticated users" ON public.flowise_record_manager
    FOR ALL USING (auth.role() = 'authenticated');

-- Create policy for service role (for server-side operations)
CREATE POLICY "Enable all operations for service role" ON public.flowise_record_manager
    FOR ALL USING (auth.role() = 'service_role');

-- Add comments for documentation
COMMENT ON TABLE public.flowise_record_manager IS 'Record Manager table for Flowise Document Store to track document chunks and prevent duplicates';
COMMENT ON COLUMN public.flowise_record_manager.uuid IS 'Primary key UUID';
COMMENT ON COLUMN public.flowise_record_manager.key IS 'Unique identifier for the document chunk (typically hash of content + metadata)';
COMMENT ON COLUMN public.flowise_record_manager.group_id IS 'Group identifier for related documents (e.g., document store ID or page prefix)';
COMMENT ON COLUMN public.flowise_record_manager.updated_at IS 'Timestamp when the record was last updated';
COMMENT ON COLUMN public.flowise_record_manager.created_at IS 'Timestamp when the record was created';
COMMENT ON COLUMN public.flowise_record_manager.metadata IS 'Additional metadata about the document chunk';

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_flowise_record_manager_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_flowise_record_manager_updated_at
    BEFORE UPDATE ON public.flowise_record_manager
    FOR EACH ROW
    EXECUTE FUNCTION update_flowise_record_manager_updated_at();
