-- Drop the existing pages table
DROP TABLE IF EXISTS public.pages;

-- Create the pages table with the new schema
CREATE TABLE IF NOT EXISTS public.pages (
    page_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_prefix VARCHAR(5) UNIQUE NOT NULL,
    page_name VARCHAR(255) NOT NULL,
    page_slug VARCHAR(255) NOT NULL,
    sector_id UUID REFERENCES public.sectors(sector_id) ON DELETE SET NULL,
    organization_id INTEGER REFERENCES public.companies(id), -- Storing as INTEGER now, referencing companies table
    organisation_ids TEXT[], -- Array of organization IDs for multi-organization support
    organisation_name VARCHAR(255),
    sector_name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Add index for faster lookups by page_prefix
CREATE INDEX IF NOT EXISTS idx_pages_page_prefix ON public.pages (page_prefix);

-- Add index for faster lookups by sector_id
CREATE INDEX IF NOT EXISTS idx_pages_sector_id ON public.pages (sector_id);

-- Add index for faster lookups by organization_id
CREATE INDEX IF NOT EXISTS idx_pages_organization_id ON public.pages (organization_id);

-- Optional: Add a trigger for updated_at column for the pages table
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_pages_updated_at') THEN
        CREATE TRIGGER set_pages_updated_at
        BEFORE UPDATE ON public.pages
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    END IF;
END
$$;
