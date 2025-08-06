-- =====================================================
-- Clear All Existing Mappings and Create Minimal Clean Mappings
-- This will remove all current mappings and create clean, specific mappings
-- =====================================================

-- STEP 1: Clear all existing mappings
DELETE FROM section_pages;

-- STEP 2: Create minimal mappings based on unique page identification
-- We'll map only the primary/unique pages to avoid duplicates

-- Home section - only the actual Home page
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00100',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Home' AND p.page_prefix = '00100'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Administration section - only Administration page (not all the duplicates)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00102',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Administration' AND p.page_prefix = '00102'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Commercial section - only Commercial page
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00200',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Commercial' AND p.page_prefix = '00200'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Construction section - only Construction page
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00300',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Construction' AND p.page_prefix = '00300'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Contracts section - main contracts pages only
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00400',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_name IN ('Contracts') AND p.page_prefix = '00400'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Pre-award subsection
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00425',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Contracts Pre Award' AND p.page_prefix = '00425'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Post-award subsection
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00435',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Contracts Post Award' AND p.page_prefix = '00435'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Design subsections - only the specific engineering pages
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00825',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Architectural' AND p.page_prefix = '00825'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00835',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Chemical Engineering' AND p.page_prefix = '00835'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00850',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Civil Engineering' AND p.page_prefix = '00850'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00860',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Electrical Engineering' AND p.page_prefix = '00860'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00870',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Mechanical Engineering' AND p.page_prefix = '00870'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Developer subsections
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00872-developer',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Developer' AND p.page_prefix = '00872'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00875-sales-subsection',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Sales' AND p.page_prefix = '00875'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors subsections - only the specific director pages
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00880',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Board of Directors' AND p.page_prefix = '00880'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00882',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Director Construction' AND p.page_prefix = '00882'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00883',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Director Contracts' AND p.page_prefix = '00883'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00884',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Director Engineering' AND p.page_prefix = '00884'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00884-1',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Director Finance' AND p.page_prefix = '00889'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00885',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Director HSE' AND p.page_prefix = '00885'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00886',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Director Logistics' AND p.page_prefix = '00886'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00888',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Director Procurement' AND p.page_prefix = '00888'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00890',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Director Projects' AND p.page_prefix = '00890'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00895',
    p.page_id,
    1,
    true
FROM pages p 
WHERE p.page_name = 'Director Project' AND p.page_prefix = '00895'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Document Control - only Document Control pages
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00900',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_name = 'Document Control' AND p.page_prefix = '00900'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Sector-based sections - only the primary pages
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01000',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Environmental' AND p.page_prefix = '01000'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01100',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Ethics' AND p.page_prefix = '01100'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01200',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Finance' AND p.page_prefix = '01200'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01300',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Governance' AND p.page_prefix = '01300'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01400',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Health' AND p.page_prefix = '01400'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01500',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Human Resources' AND p.page_prefix = '01500'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01600',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Local Content' AND p.page_prefix = '01600'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01700',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Logistics' AND p.page_prefix = '01700'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01750',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Legal' AND p.page_prefix = '01750'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01800',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Operations' AND p.page_prefix = '01800'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01850',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Other Parties' AND p.page_prefix = '01850'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01900',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Procurement' AND p.page_prefix = '01900'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Project Controls - specific pages
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02000',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    false
FROM pages p 
WHERE p.page_name IN ('Project Controls', 'Quantity Surveying', 'Scheduling') 
  AND p.page_prefix IN ('02000', '02025', '02035')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Information Technology - main page only
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02050',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Information Technology' AND p.page_prefix = '02050'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- IT subsections - specific pages only
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02050-dev-settings',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    true
FROM pages p 
WHERE p.page_name IN ('Modal Management', 'UI Settings') 
  AND p.page_prefix IN ('00170', '00165')
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02050-user-settings',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_prefix),
    true
FROM pages p 
WHERE p.page_name IN ('User Management', 'User Signup') 
  AND p.page_prefix IN ('00155', '00150')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Other sections - primary pages only
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02075',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Inspection' AND p.page_prefix = '02075'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02100',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Public Relations' AND p.page_prefix = '02100'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02200',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Quality Assurance' AND p.page_prefix = '02200'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02250',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Quality Control' AND p.page_prefix = '02250'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02400',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Safety' AND p.page_prefix = '02400'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02500',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Security' AND p.page_prefix = '02500'
ON CONFLICT (section_key, page_id) DO NOTHING;

INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-03000',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name = 'Landscaping' AND p.page_prefix = '03000'
ON CONFLICT (section_key, page_id) DO NOTHING;

-- =====================================================
-- VERIFICATION QUERY
-- =====================================================

-- Check the clean results
SELECT 
    s.title as section_name,
    s.section_key,
    s.option_id,
    COUNT(sp.page_id) as page_count,
    STRING_AGG(p.page_name, ', ' ORDER BY sp.display_order) as mapped_pages
FROM accordion_sections s
LEFT JOIN section_pages sp ON s.section_key = sp.section_key
LEFT JOIN pages p ON sp.page_id = p.page_id
GROUP BY s.title, s.section_key, s.option_id, s.display_order
ORDER BY s.display_order;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE 'Clean accordion page mappings completed!';
    RAISE NOTICE 'All duplicate mappings cleared and replaced with specific page mappings';
    RAISE NOTICE 'Each section now contains only its intended primary pages';
    RAISE NOTICE 'Run the verification query above to see the clean results';
END $$;
