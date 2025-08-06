-- Fix Construction Section to Follow Main Button Hierarchy Structure
-- According to docs/0950_ACCORDION_MASTER_DOCUMENTATION.md
-- 
-- CORRECT Structure should be:
-- 00300 - Construction (main button)
--   ├── 00300 - Construction (direct link) ← MISSING!
--   ├── 00200 - All Documents (link)
--   └── 03010 - Email Management (link)

DO $$
DECLARE
    construction_main_id UUID;
    construction_main_page RECORD;
BEGIN
    -- Get the main Construction page
    SELECT * INTO construction_main_page FROM pages WHERE page_prefix = '00300' AND parent_page_id IS NULL LIMIT 1;
    
    IF construction_main_page.page_id IS NULL THEN
        RAISE EXCEPTION 'Construction main page (00300) not found in pages table';
    END IF;
    
    construction_main_id := construction_main_page.page_id;
    RAISE NOTICE 'Found Construction main page ID: %', construction_main_id;

    -- 1. CRITICAL FIX: Add the main Construction page as a child of itself
    -- This creates the "00300 - Construction (direct link)" entry
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        display_name,
        page_slug,
        page_path,
        parent_page_id,
        is_active,
        organization_id,
        organisation_name,
        sector_id,
        created_at,
        updated_at,
        display_order
    ) VALUES (
        gen_random_uuid(),
        '00300',
        'Construction',
        'Construction',
        'construction',
        '/00300-construction',
        construction_main_id,  -- Parent is the main page itself
        true,
        construction_main_page.organization_id,
        construction_main_page.organisation_name,
        construction_main_page.sector_id,
        NOW(),
        NOW(),
        300  -- Display first
    ) ON CONFLICT DO NOTHING;

    -- 2. Add 00200 All Documents as child (if not exists)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        display_name,
        page_slug,
        page_path,
        parent_page_id,
        is_active,
        organization_id,
        organisation_name,
        sector_id,
        created_at,
        updated_at,
        display_order
    ) VALUES (
        gen_random_uuid(),
        '00200',
        'All Documents',
        'All Documents',
        'all-documents',
        '/00200-all-documents',
        construction_main_id,
        true,
        construction_main_page.organization_id,
        construction_main_page.organisation_name,
        construction_main_page.sector_id,
        NOW(),
        NOW(),
        200  -- Display second
    ) ON CONFLICT DO NOTHING;

    -- 3. Add 03010 Email Management as child (if not exists)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        display_name,
        page_slug,
        page_path,
        parent_page_id,
        is_active,
        organization_id,
        organisation_name,
        sector_id,
        created_at,
        updated_at,
        display_order
    ) VALUES (
        gen_random_uuid(),
        '03010',
        'Email Management',
        'Email Management',
        'email-management',
        '/03010-email-management',
        construction_main_id,
        true,
        construction_main_page.organization_id,
        construction_main_page.organisation_name,
        construction_main_page.sector_id,
        NOW(),
        NOW(),
        3010  -- Display third
    ) ON CONFLICT DO NOTHING;

    RAISE NOTICE 'Construction Main Button Hierarchy has been fixed!';
END $$;

-- Verify the corrected structure
SELECT 
    'CONSTRUCTION HIERARCHY VERIFICATION' as verification_type,
    p.page_prefix,
    p.page_name,
    p.display_name,
    CASE 
        WHEN p.parent_page_id IS NULL THEN 'MAIN BUTTON'
        ELSE 'CHILD LINK'
    END as hierarchy_level,
    COALESCE(parent.page_prefix, 'ROOT') as parent_prefix,
    p.display_order,
    p.organisation_name
FROM pages p
LEFT JOIN pages parent ON p.parent_page_id = parent.page_id
WHERE (p.page_prefix = '00300' OR p.parent_page_id = (
    SELECT page_id FROM pages WHERE page_prefix = '00300' AND parent_page_id IS NULL LIMIT 1
))
ORDER BY 
    CASE WHEN p.parent_page_id IS NULL THEN 0 ELSE 1 END,
    p.display_order;

-- Show expected vs actual structure
SELECT 
    'EXPECTED STRUCTURE' as info,
    '00300 - Construction (main button)' as level_0,
    '  ├── 00300 - Construction (direct link)' as level_1_1,
    '  ├── 00200 - All Documents (link)' as level_1_2,
    '  └── 03010 - Email Management (link)' as level_1_3;
