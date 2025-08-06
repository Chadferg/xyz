-- Query to fetch all pages with their hierarchical relationships
-- This query includes parent-child relationships and display order

SELECT 
    p.page_id,
    p.page_prefix,
    p.page_name,
    p.page_slug,
    p.sector_id,
    p.organization_id,
    p.parent_page_id,
    p.display_order,
    parent.page_prefix as parent_prefix,
    parent.page_name as parent_name,
    s.sector_name,
    p.created_at,
    p.updated_at
FROM public.pages p
LEFT JOIN public.pages parent ON p.parent_page_id = parent.page_id
LEFT JOIN public.sectors s ON p.sector_id = s.sector_id
ORDER BY 
    COALESCE(parent.page_prefix, p.page_prefix),
    p.display_order NULLS LAST,
    p.page_prefix;
