-- Add missing columns to the pages table
ALTER TABLE public.pages 
ADD COLUMN IF NOT EXISTS sector_uuid UUID,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS hierarchy_level INTEGER,
ADD COLUMN IF NOT EXISTS is_standard_link BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_virtual BOOLEAN DEFAULT false;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_pages_sector_uuid ON public.pages (sector_uuid);
CREATE INDEX IF NOT EXISTS idx_pages_is_active ON public.pages (is_active);
CREATE INDEX IF NOT EXISTS idx_pages_hierarchy_level ON public.pages (hierarchy_level);
CREATE INDEX IF NOT EXISTS idx_pages_is_standard_link ON public.pages (is_standard_link);
CREATE INDEX IF NOT EXISTS idx_pages_is_virtual ON public.pages (is_virtual);

-- Add comments for documentation
COMMENT ON COLUMN public.pages.sector_uuid IS 'UUID of the sector for this page';
COMMENT ON COLUMN public.pages.is_active IS 'Whether this page is active';
COMMENT ON COLUMN public.pages.hierarchy_level IS 'Level in the hierarchy (0 = top level, 1 = subsection, etc.)';
COMMENT ON COLUMN public.pages.is_standard_link IS 'Whether this is a standard link (e.g., All Documents, Email Management)';
COMMENT ON COLUMN public.pages.is_virtual IS 'Whether this is a virtual page (not directly linked to a folder)';
