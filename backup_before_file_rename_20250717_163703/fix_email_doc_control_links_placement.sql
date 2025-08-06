-- SQL Script to Fix Email Management and Document Control Link Placement
-- This removes parent_page_id from E & D prefixed entries so they appear as direct links
-- under main business sections instead of as sub-buttons

BEGIN;

-- Remove parent_page_id from all Email Management entries (E prefixes)
-- This makes them appear as direct links under main sections instead of sub-buttons
UPDATE public.pages 
SET parent_page_id = NULL, 
    display_order = NULL,
    updated_at = now()
WHERE page_prefix LIKE 'E%' 
  AND page_name = 'Email Management'
  AND parent_page_id IS NOT NULL;

-- Remove parent_page_id from all Document Control entries (D prefixes)  
-- This makes them appear as direct links under main sections instead of sub-buttons
UPDATE public.pages 
SET parent_page_id = NULL,
    display_order = NULL, 
    updated_at = now()
WHERE page_prefix LIKE 'D%' 
  AND page_name = 'Document Control'
  AND parent_page_id IS NOT NULL;

-- Verify the changes - show all E & D prefixed entries
SELECT 
    p.page_prefix,
    p.page_name,
    p.parent_page_id,
    p.display_order,
    parent.page_name as parent_page_name,
    s.sector_name,
    p.organization_id
FROM public.pages p
LEFT JOIN public.pages parent ON p.parent_page_id = parent.page_id
LEFT JOIN public.sectors s ON p.sector_id = s.sector_id
WHERE (p.page_prefix LIKE 'E%' OR p.page_prefix LIKE 'D%')
  AND (p.page_name = 'Email Management' OR p.page_name = 'Document Control')
ORDER BY s.sector_name, p.page_prefix;

COMMIT;

-- Expected Results:
-- All E & D prefixed Email Management and Document Control entries should now have:
-- - parent_page_id = NULL (making them top-level links under their main sections)
-- - display_order = NULL (no specific ordering needed for direct links)
-- This will make them appear as direct links under main business buttons
-- instead of being nested under sub-buttons for better UX
