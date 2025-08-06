-- Add parent_page_id and display_order columns to the pages table
-- This enables explicit hierarchical relationships between pages

-- Add the parent_page_id column
ALTER TABLE public.pages
ADD COLUMN parent_page_id UUID REFERENCES public.pages(page_id) ON DELETE SET NULL;

-- Add the display_order column for ordering subsections within a parent
ALTER TABLE public.pages
ADD COLUMN display_order INTEGER;

-- Create index on parent_page_id for better query performance
CREATE INDEX IF NOT EXISTS idx_pages_parent_page_id ON public.pages (parent_page_id);

-- Create index on display_order for better sorting performance
CREATE INDEX IF NOT EXISTS idx_pages_display_order ON public.pages (display_order);

-- Add a unique constraint on (parent_page_id, display_order) to ensure unique ordering within each parent
-- Note: This allows NULL values for both columns (top-level pages)
ALTER TABLE public.pages
ADD CONSTRAINT unique_parent_display_order 
UNIQUE (parent_page_id, display_order) 
DEFERRABLE INITIALLY DEFERRED;

COMMENT ON COLUMN public.pages.parent_page_id IS 'References the parent page for hierarchical structure. NULL indicates a top-level page.';
COMMENT ON COLUMN public.pages.display_order IS 'Order of display within the parent section. NULL for top-level pages or when order is not specified.';
