-- Enhanced Vector Search Criteria Table for Multiple Disciplines
-- Run this SQL script in your Supabase SQL Editor

-- Drop existing table if you want to start fresh (OPTIONAL - only if you want to recreate)
-- DROP TABLE IF EXISTS public.vector_search_criteria CASCADE;

-- Create enhanced table to store dynamic search criteria for vector searches across all disciplines
CREATE TABLE IF NOT EXISTS public.vector_search_criteria (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    discipline TEXT NOT NULL,                    -- NEW: discipline identifier (e.g., 'contracts_post_award', 'civil_engineering')
    table_name TEXT NOT NULL,                   -- vector table name (e.g., 'a_00435_contracts_post_vector')
    search_name TEXT NOT NULL,                  -- unique search identifier within discipline
    description TEXT,
    filter_criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique combination of discipline and search_name
    CONSTRAINT unique_discipline_search UNIQUE (discipline, search_name)
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_vector_search_criteria_discipline ON public.vector_search_criteria(discipline);
CREATE INDEX IF NOT EXISTS idx_vector_search_criteria_table_name ON public.vector_search_criteria(table_name);
CREATE INDEX IF NOT EXISTS idx_vector_search_criteria_active ON public.vector_search_criteria(is_active);
CREATE INDEX IF NOT EXISTS idx_vector_search_criteria_discipline_active ON public.vector_search_criteria(discipline, is_active);

-- Insert sample search criteria for multiple disciplines
INSERT INTO public.vector_search_criteria (discipline, table_name, search_name, description, filter_criteria) VALUES

-- Contracts Post-Award Discipline
('contracts_post_award', 'a_00435_contracts_post_vector', 'vi_003_search', 'Search for VI-003 variation instruction documents', '{"reference_id": "VI-003"}'),
('contracts_post_award', 'a_00435_contracts_post_vector', 'variation_instructions', 'Search for variation instruction documents', '{"document_type_primary": "variation instruction"}'),
('contracts_post_award', 'a_00435_contracts_post_vector', 'unsigned_documents', 'Search for unsigned documents', '{"document_type_secondary": "unsigned"}'),
('contracts_post_award', 'a_00435_contracts_post_vector', 'durban_project', 'Search for Durban Highway Bridge project documents', '{"project_name_code": "Durban Highway Bridge Expansion Project"}'),
('contracts_post_award', 'a_00435_contracts_post_vector', 'urgent_variations', 'Search for urgent variation documents', '{"priority": "urgent", "document_type_primary": "variation instruction"}'),

-- Civil Engineering Discipline (example - adjust table name as needed)
('civil_engineering', 'a_00850_civil_engineering_vector', 'foundation_specs', 'Foundation specification documents', '{"spec_type": "foundation", "status": "approved"}'),
('civil_engineering', 'a_00850_civil_engineering_vector', 'structural_drawings', 'Structural drawing documents', '{"document_type": "drawing", "category": "structural"}'),
('civil_engineering', 'a_00850_civil_engineering_vector', 'concrete_specs', 'Concrete specification documents', '{"material_type": "concrete", "document_type": "specification"}'),

-- Electrical Engineering Discipline (example - adjust table name as needed)
('electrical_engineering', 'a_00860_electrical_engineering_vector', 'power_systems', 'Power system documents', '{"system_type": "power", "voltage_level": "high"}'),
('electrical_engineering', 'a_00860_electrical_engineering_vector', 'control_panels', 'Control panel specifications', '{"equipment_type": "control_panel"}'),
('electrical_engineering', 'a_00860_electrical_engineering_vector', 'lighting_design', 'Lighting design documents', '{"system_type": "lighting", "design_phase": "final"}'),

-- Mechanical Engineering Discipline (example - adjust table name as needed)
('mechanical_engineering', 'a_00870_mechanical_engineering_vector', 'pump_specs', 'Pump specification documents', '{"equipment_type": "pump"}'),
('mechanical_engineering', 'a_00870_mechanical_engineering_vector', 'hvac_systems', 'HVAC system documents', '{"system_type": "hvac"}'),
('mechanical_engineering', 'a_00870_mechanical_engineering_vector', 'piping_drawings', 'Piping and instrumentation drawings', '{"document_type": "drawing", "category": "piping"}')

-- Handle conflicts by updating existing records
ON CONFLICT (discipline, search_name) DO UPDATE SET
    description = EXCLUDED.description,
    filter_criteria = EXCLUDED.filter_criteria,
    table_name = EXCLUDED.table_name,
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

-- Enable RLS (Row Level Security) if needed - uncomment if you want to restrict access
-- ALTER TABLE public.vector_search_criteria ENABLE ROW LEVEL SECURITY;

-- Add helpful comments
COMMENT ON TABLE public.vector_search_criteria IS 'Stores dynamic search criteria for vector similarity searches across all disciplines';
COMMENT ON COLUMN public.vector_search_criteria.discipline IS 'Discipline identifier (e.g., contracts_post_award, civil_engineering)';
COMMENT ON COLUMN public.vector_search_criteria.table_name IS 'Name of the vector table to search (e.g., a_00435_contracts_post_vector)';
COMMENT ON COLUMN public.vector_search_criteria.search_name IS 'Unique identifier for this search configuration within the discipline';
COMMENT ON COLUMN public.vector_search_criteria.filter_criteria IS 'JSONB object containing the filter criteria for the search';

-- Verify the setup
SELECT 
    discipline,
    COUNT(*) as search_count,
    array_agg(DISTINCT table_name) as tables_used
FROM public.vector_search_criteria 
WHERE is_active = true
GROUP BY discipline
ORDER BY discipline;

-- Show sample data
SELECT 
    discipline,
    search_name,
    description,
    table_name,
    filter_criteria
FROM public.vector_search_criteria 
WHERE is_active = true
ORDER BY discipline, search_name
LIMIT 10;
