-- Update the page_prefix column to allow 6 characters instead of 5
-- This will accommodate prefixes like "E00200", "D00300", etc.

ALTER TABLE public.pages 
ALTER COLUMN page_prefix TYPE VARCHAR(6);

-- Update the comment to reflect the new length
COMMENT ON COLUMN public.pages.page_prefix IS 'Page prefix - up to 6 characters (e.g., 00100, E00200, D00300)';
