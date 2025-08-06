-- =====================================================
-- Populate Accordion Page Mappings
-- Maps existing pages to accordion sections
-- =====================================================

-- First, let's see what pages we have and map them to sections
-- This will populate the section_pages table to connect pages to accordion sections

-- Home Section Pages
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection) 
SELECT 
    'accordion-button-00100',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_prefix = '00100'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Administration Section Pages  
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00102',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_prefix LIKE '00102%' OR p.page_prefix LIKE '0016%' OR p.page_prefix LIKE '0018%'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Commercial Section Pages (00200-00299 range)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00200',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_prefix LIKE '002%'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Construction Section Pages (00300-00399 range)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00300',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_prefix LIKE '003%'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Contracts Section Pages (00400-00499 range)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00400',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_prefix LIKE '004%'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Design/Engineering Section Pages (00800-00899 range)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00800',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_prefix LIKE '008%' AND p.page_prefix NOT LIKE '0088%'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors Section Pages (00880-00889 range)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00880',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_prefix LIKE '0088%'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Document Control Section Pages (00900-00999 range)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00900',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_prefix LIKE '009%'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Information Technology Section Pages (02050+ range)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02050',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_prefix LIKE '0205%' OR p.page_prefix LIKE '021%' OR p.page_prefix LIKE '022%'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- =====================================================
-- Add any remaining pages to appropriate sections
-- =====================================================

-- Catch any pages that might not fit the standard pattern
-- You can customize these mappings based on your specific needs

-- Example: Add specific pages to sections manually if needed
-- INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
-- SELECT 'accordion-button-00100', page_id, 10, false 
-- FROM pages WHERE page_name = 'Specific Page Name'
-- ON CONFLICT (section_key, page_id) DO NOTHING;

-- =====================================================
-- Verification Query
-- =====================================================

-- Check the results
SELECT 
    s.section_name,
    s.section_key,
    COUNT(sp.page_id) as page_count,
    STRING_AGG(p.page_name, ', ' ORDER BY sp.display_order) as pages
FROM sections s
LEFT JOIN section_pages sp ON s.section_key = sp.section_key
LEFT JOIN pages p ON sp.page_id = p.page_id
GROUP BY s.section_name, s.section_key, s.display_order
ORDER BY s.display_order;

-- =====================================================
-- Success Message
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE 'Page mappings populated successfully!';
    RAISE NOTICE 'Pages have been mapped to accordion sections based on page prefixes';
    RAISE NOTICE 'Run the verification query above to see the results';
    RAISE NOTICE 'You can now refresh your application to see dynamic accordion with pages';
END $$;
