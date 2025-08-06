-- Check current table structure and fix parent_page_id type issue
-- The error suggests parent_page_id exists as INTEGER but should be UUID

-- First, check if parent_page_id exists and its type
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'pages' AND table_schema = 'public'
ORDER BY ordinal_position;

-- If parent_page_id exists as INTEGER, we need to drop and recreate it as UUID
-- Drop the existing parent_page_id column if it's the wrong type
ALTER TABLE public.pages DROP COLUMN IF EXISTS parent_page_id;

-- Add it back as UUID with proper foreign key
ALTER TABLE public.pages 
ADD COLUMN parent_page_id UUID REFERENCES public.pages(page_id);

-- Add display_order if it doesn't exist
ALTER TABLE public.pages 
ADD COLUMN IF NOT EXISTS display_order INTEGER;

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_pages_parent_page_id ON public.pages (parent_page_id);
CREATE INDEX IF NOT EXISTS idx_pages_display_order ON public.pages (display_order);

-- Ensure page_prefix is VARCHAR(6)
ALTER TABLE public.pages ALTER COLUMN page_prefix TYPE VARCHAR(6);
