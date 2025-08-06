-- Add the missing columns that exist in the CSV but not in the table
ALTER TABLE public.pages 
ADD COLUMN IF NOT EXISTS parent_page_id UUID REFERENCES public.pages(page_id),
ADD COLUMN IF NOT EXISTS display_order INTEGER;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_pages_parent_page_id ON public.pages (parent_page_id);
CREATE INDEX IF NOT EXISTS idx_pages_display_order ON public.pages (display_order);

-- Add comments for documentation
COMMENT ON COLUMN public.pages.parent_page_id IS 'Reference to parent page for hierarchical structure';
COMMENT ON COLUMN public.pages.display_order IS 'Order for displaying pages within the same parent/level';
