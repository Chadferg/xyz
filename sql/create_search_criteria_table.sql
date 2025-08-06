-- Create table to store dynamic search criteria for vector searches
CREATE TABLE IF NOT EXISTS public.vector_search_criteria (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    table_name TEXT NOT NULL,
    search_name TEXT NOT NULL,
    description TEXT,
    filter_criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique combination of table_name and search_name
    CONSTRAINT unique_table_search UNIQUE (table_name, search_name)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_vector_search_criteria_table_name ON public.vector_search_criteria(table_name);
CREATE INDEX IF NOT EXISTS idx_vector_search_criteria_active ON public.vector_search_criteria(is_active);

-- Insert sample search criteria for contracts post-award table
INSERT INTO public.vector_search_criteria (table_name, search_name, description, filter_criteria) VALUES
('a_00435_contracts_post_vector', 'vi_003_search', 'Search for VI-003 variation instruction documents', '{"reference_id": "VI-003"}'),
('a_00435_contracts_post_vector', 'contracts_post_award', 'Search for contracts post-award documents', '{"discipline": "contracts post-award"}'),
('a_00435_contracts_post_vector', 'variation_instructions', 'Search for variation instruction documents', '{"document_type_primary": "variation instruction"}'),
('a_00435_contracts_post_vector', 'unsigned_documents', 'Search for unsigned documents', '{"document_type_secondary": "unsigned"}'),
('a_00435_contracts_post_vector', 'durban_project', 'Search for Durban Highway Bridge project documents', '{"project_name_code": "Durban Highway Bridge Expansion Project"}')
ON CONFLICT (table_name, search_name) DO UPDATE SET
    description = EXCLUDED.description,
    filter_criteria = EXCLUDED.filter_criteria,
    updated_at = NOW();

-- Create function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_vector_search_criteria_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update the updated_at field
DROP TRIGGER IF EXISTS trigger_update_vector_search_criteria_updated_at ON public.vector_search_criteria;
CREATE TRIGGER trigger_update_vector_search_criteria_updated_at
    BEFORE UPDATE ON public.vector_search_criteria
    FOR EACH ROW
    EXECUTE FUNCTION update_vector_search_criteria_updated_at();

-- Enable RLS (Row Level Security) if needed
-- ALTER TABLE public.vector_search_criteria ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.vector_search_criteria IS 'Stores dynamic search criteria for vector similarity searches';
COMMENT ON COLUMN public.vector_search_criteria.table_name IS 'Name of the vector table to search';
COMMENT ON COLUMN public.vector_search_criteria.search_name IS 'Unique identifier for this search configuration';
COMMENT ON COLUMN public.vector_search_criteria.filter_criteria IS 'JSONB object containing the filter criteria for the search';
