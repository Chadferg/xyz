-- Add enhanced fields to contractors table for advanced filtering capabilities
-- This script is for existing installations that need to add the enhanced fields

-- Add contractor_type column if it doesn't exist
DO $$ 
BEGIN
    BEGIN
        ALTER TABLE public.contractors ADD COLUMN contractor_type TEXT;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column contractor_type already exists in contractors table';
    END;
END $$;

-- Add construction_type column if it doesn't exist
DO $$ 
BEGIN
    BEGIN
        ALTER TABLE public.contractors ADD COLUMN construction_type TEXT;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column construction_type already exists in contractors table';
    END;
END $$;

-- Add sector column if it doesn't exist
DO $$ 
BEGIN
    BEGIN
        ALTER TABLE public.contractors ADD COLUMN sector TEXT;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column sector already exists in contractors table';
    END;
END $$;

-- Add comments for the new columns
COMMENT ON COLUMN public.contractors.contractor_type IS 'Type of contractor (e.g., general, electrical, plumbing)';
COMMENT ON COLUMN public.contractors.construction_type IS 'Type of construction (EPCM, EPC, Construction Only, Design-Build)';
COMMENT ON COLUMN public.contractors.sector IS 'Industry sector (Mining, Oil & Gas, Power Generation, etc)';

-- Create indexes for better performance on the new columns
CREATE INDEX IF NOT EXISTS idx_contractors_contractor_type ON contractors(contractor_type);
CREATE INDEX IF NOT EXISTS idx_contractors_construction_type ON contractors(construction_type);
CREATE INDEX IF NOT EXISTS idx_contractors_sector ON contractors(sector);
