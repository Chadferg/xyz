-- Fix Construction Section Hierarchy Data Structure
-- This script creates the proper page hierarchy for the construction section (00300)
-- Adding 00200 (All Documents) and 03010 (Email Management) as child pages

-- First, let's get the page_ids we need to reference
DO $$
DECLARE
    construction_main_id UUID;
    all_docs_template_id UUID;
    email_mgmt_template_id UUID;
BEGIN
    -- Get existing page IDs
    SELECT page_id INTO construction_main_id FROM pages WHERE page_prefix = '00300' LIMIT 1;
    SELECT page_id INTO all_docs_template_id FROM pages WHERE page_prefix = '00200' AND parent_page_id IS NULL LIMIT 1;
    SELECT page_id INTO email_mgmt_template_id FROM pages WHERE page_prefix = '03010' AND parent_page_id IS NULL LIMIT 1;

    -- Check if we found the construction main page
    IF construction_main_id IS NULL THEN
        RAISE EXCEPTION 'Construction main page (00300) not found in pages table';
    END IF;

    RAISE NOTICE 'Found Construction main page ID: %', construction_main_id;
    RAISE NOTICE 'Found All Documents template ID: %', all_docs_template_id;
    RAISE NOTICE 'Found Email Management template ID: %', email_mgmt_template_id;

    -- Create child entry for 00200 All Documents under Construction (00300)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_slug,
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
        'all-documents',
        construction_main_id,
        true,
        (SELECT organization_id FROM pages WHERE page_id = construction_main_id),
        (SELECT organisation_name FROM pages WHERE page_id = construction_main_id),
        (SELECT sector_id FROM pages WHERE page_id = construction_main_id),
        NOW(),
        NOW(),
        200
    ) ON CONFLICT DO NOTHING;

    -- Create child entry for 03010 Email Management under Construction (00300)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_slug,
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
        'email-management',
        construction_main_id,
        true,
        (SELECT organization_id FROM pages WHERE page_id = construction_main_id),
        (SELECT organisation_name FROM pages WHERE page_id = construction_main_id),
        (SELECT sector_id FROM pages WHERE page_id = construction_main_id),
        NOW(),
        NOW(),
        3010
    ) ON CONFLICT DO NOTHING;

    RAISE NOTICE 'Construction section hierarchy data structure has been updated successfully!';
END $$;

-- Verify the new structure for Construction section
SELECT 
    p.page_prefix,
    p.page_name,
    COALESCE(parent.page_prefix, 'none') as parent_prefix,
    COALESCE(parent.page_name, 'none') as parent_name,
    p.organization_id,
    p.organisation_name
FROM pages p
LEFT JOIN pages parent ON p.parent_page_id = parent.page_id
WHERE p.page_prefix IN ('00300', '00200', '03010')
   AND (p.parent_page_id IS NULL OR parent.page_prefix = '00300')
ORDER BY 
    CASE 
        WHEN p.parent_page_id IS NULL THEN 0 
        ELSE 1 
    END,
    p.page_prefix;

-- Also check if there are any other sections that might need the same fix
SELECT DISTINCT
    main.page_prefix as main_section,
    main.page_name as main_section_name,
    COUNT(child.page_id) as child_count,
    STRING_AGG(child.page_prefix, ', ') as child_prefixes
FROM pages main
LEFT JOIN pages child ON child.parent_page_id = main.page_id 
    AND child.page_prefix IN ('00200', '03010')
WHERE main.page_prefix NOT IN ('00200', '03010') 
    AND main.parent_page_id IS NULL
    AND main.page_prefix ~ '^[0-9]{5}$'
GROUP BY main.page_prefix, main.page_name
ORDER BY main.page_prefix;
