-- Function to fetch relevant pages (top-level and direct sub-pages) for modal targeting dropdown.
-- Excludes generic links like 'All documents' and 'All team chat'.
-- Returns 'id' as section_id (value) and a formatted name indicating hierarchy for section_name (display).
CREATE OR REPLACE FUNCTION get_top_level_pages() -- Keeping name for now, but function scope changed
RETURNS TABLE(section_id TEXT, section_name TEXT) AS $$
BEGIN
  RETURN QUERY
  WITH relevant_pages AS (
    SELECT
      ao.id,
      ao.name,
      ao.parent_id,
      ao.display_order,
      parent.name AS parent_name,
      parent.display_order AS parent_display_order
    FROM
      public.accordion_options ao
    LEFT JOIN
      public.accordion_options parent ON ao.parent_id = parent.id
    WHERE
      -- Include top-level items OR direct children of top-level items
      (ao.parent_id IS NULL OR ao.parent_id IN (SELECT id FROM public.accordion_options WHERE parent_id IS NULL))
      -- Exclude specific generic link names AND specific structural headers like 'Chatbots'
      AND ao.name NOT IN ('All documents', 'All team chat', 'Chatbots')
      -- Add more exclusions if needed, e.g., based on menu_level or specific IDs/names
      -- AND ao.menu_level <= 1 -- Example: Limit to top and first sub-level if needed
  )
  SELECT
    rp.id::TEXT AS section_id, -- Use the raw ID (as text) for the value
    CASE
      WHEN rp.parent_name IS NOT NULL THEN rp.parent_name || ' -> ' || rp.name -- Format for sub-pages
      ELSE rp.name -- Keep original name for top-level pages
    END::TEXT AS section_name
  FROM
    relevant_pages rp
  ORDER BY
    -- Order by parent's display order (if applicable), then own display order
    COALESCE(rp.parent_display_order, rp.display_order),
    rp.display_order;
END;
$$ LANGUAGE plpgsql;

-- Grant execution permission to the authenticated role
GRANT EXECUTE ON FUNCTION get_top_level_pages() TO authenticated;

-- Optional: Grant to anon role if needed for unauthenticated access (unlikely for this use case)
-- GRANT EXECUTE ON FUNCTION get_top_level_pages() TO anon;

COMMENT ON FUNCTION get_top_level_pages() IS 'Fetches id (as section_id) and formatted name (parent -> child, as section_name) for top-level AND direct sub-pages suitable for modal target dropdown, excluding generic links. Ordered by parent display_order then item display_order.';
