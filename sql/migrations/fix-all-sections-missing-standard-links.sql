-- Fix All Sections Missing Standard Links (00200 All Documents and 03010 Email Management)
-- This script ensures that ALL main sections without sub-buttons have the standard child links
-- as documented in the accordion master documentation

-- Function to add standard child links to a section
CREATE OR REPLACE FUNCTION add_standard_child_links(section_prefix TEXT, section_name TEXT)
RETURNS VOID AS $$
DECLARE
    section_main_id UUID;
    existing_all_docs_count INTEGER;
    existing_email_mgmt_count INTEGER;
    existing_d_prefix_count INTEGER;
    existing_e_prefix_count INTEGER;
    d_prefix TEXT;
    e_prefix TEXT;
BEGIN
    -- Get the main section page ID
    SELECT page_id INTO section_main_id 
    FROM pages 
    WHERE page_prefix = section_prefix 
      AND parent_page_id IS NULL 
    LIMIT 1;

    -- Check if we found the main section page
    IF section_main_id IS NULL THEN
        RAISE NOTICE 'Section % (%) not found in pages table, skipping', section_prefix, section_name;
        RETURN;
    END IF;

    -- Generate D and E prefixes for this section
    d_prefix := 'D' || section_prefix;
    e_prefix := 'E' || section_prefix;

    -- Check if standard All Documents child already exists (00200)
    SELECT COUNT(*) INTO existing_all_docs_count
    FROM pages 
    WHERE page_prefix = '00200' 
      AND parent_page_id = section_main_id;

    -- Check if standard Email Management child already exists (03010)
    SELECT COUNT(*) INTO existing_email_mgmt_count
    FROM pages 
    WHERE page_prefix = '03010' 
      AND parent_page_id = section_main_id;

    -- Check if section-specific Document Control already exists (D-prefix)
    SELECT COUNT(*) INTO existing_d_prefix_count
    FROM pages 
    WHERE page_prefix = d_prefix 
      AND parent_page_id = section_main_id;

    -- Check if section-specific Email Management already exists (E-prefix)
    SELECT COUNT(*) INTO existing_e_prefix_count
    FROM pages 
    WHERE page_prefix = e_prefix 
      AND parent_page_id = section_main_id;

    RAISE NOTICE 'Processing section % (%): Standard All Docs: %, Standard Email: %, D-prefix: %, E-prefix: %', 
                 section_prefix, section_name, existing_all_docs_count, existing_email_mgmt_count, 
                 existing_d_prefix_count, existing_e_prefix_count;

    -- Add All Documents child if neither standard nor D-prefix exists
    IF existing_all_docs_count = 0 AND existing_d_prefix_count = 0 THEN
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
            section_main_id,
            true,
            (SELECT organization_id FROM pages WHERE page_id = section_main_id),
            (SELECT organisation_name FROM pages WHERE page_id = section_main_id),
            (SELECT sector_id FROM pages WHERE page_id = section_main_id),
            NOW(),
            NOW(),
            200
        );
        RAISE NOTICE 'Added All Documents child to section % (%)', section_prefix, section_name;
    ELSE
        IF existing_d_prefix_count > 0 THEN
            RAISE NOTICE 'Section % (%) already has section-specific Document Control (%)', section_prefix, section_name, d_prefix;
        ELSE
            RAISE NOTICE 'Section % (%) already has standard All Documents child', section_prefix, section_name;
        END IF;
    END IF;

    -- Add Email Management child if neither standard nor E-prefix exists
    IF existing_email_mgmt_count = 0 AND existing_e_prefix_count = 0 THEN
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
            section_main_id,
            true,
            (SELECT organization_id FROM pages WHERE page_id = section_main_id),
            (SELECT organisation_name FROM pages WHERE page_id = section_main_id),
            (SELECT sector_id FROM pages WHERE page_id = section_main_id),
            NOW(),
            NOW(),
            3010
        );
        RAISE NOTICE 'Added Email Management child to section % (%)', section_prefix, section_name;
    ELSE
        IF existing_e_prefix_count > 0 THEN
            RAISE NOTICE 'Section % (%) already has section-specific Email Management (%)', section_prefix, section_name, e_prefix;
        ELSE
            RAISE NOTICE 'Section % (%) already has standard Email Management child', section_prefix, section_name;
        END IF;
    END IF;

END;
$$ LANGUAGE plpgsql;

-- Main execution block
DO $$
DECLARE
    section_record RECORD;
    sections_without_subsections CURSOR FOR
        SELECT DISTINCT
            main.page_prefix,
            main.page_name
        FROM pages main
        WHERE main.parent_page_id IS NULL  -- Main sections only
          AND main.page_prefix ~ '^[0-9]{5}$'  -- 5-digit prefixes only
          AND main.page_prefix NOT IN ('00200', '03010')  -- Exclude the standard links themselves
          AND NOT EXISTS (
              -- Exclude sections that already have sub-sections (not just standard links)
              SELECT 1 FROM pages sub 
              WHERE sub.parent_page_id = main.page_id 
                AND sub.page_prefix NOT IN ('00200', '03010')
                AND sub.page_prefix ~ '^[0-9]{5}$'
          )
        ORDER BY main.page_prefix;
BEGIN
    RAISE NOTICE '========== FIXING ALL SECTIONS MISSING STANDARD LINKS ==========';
    
    -- Process each section that doesn't have sub-sections
    FOR section_record IN sections_without_subsections LOOP
        PERFORM add_standard_child_links(
            section_record.page_prefix, 
            section_record.page_name
        );
    END LOOP;

    RAISE NOTICE '========== STANDARD LINKS FIX COMPLETE ==========';
END $$;

-- Clean up the function
DROP FUNCTION IF EXISTS add_standard_child_links(TEXT, TEXT);

-- Verify the results - show all main sections and their standard child links
SELECT 
    main.page_prefix as main_section,
    main.page_name as main_section_name,
    COUNT(CASE WHEN child.page_prefix = '00200' THEN 1 END) as all_docs_children,
    COUNT(CASE WHEN child.page_prefix = '03010' THEN 1 END) as email_mgmt_children,
    COUNT(CASE WHEN child.page_prefix NOT IN ('00200', '03010') THEN 1 END) as other_children
FROM pages main
LEFT JOIN pages child ON child.parent_page_id = main.page_id
WHERE main.parent_page_id IS NULL 
  AND main.page_prefix ~ '^[0-9]{5}$'
  AND main.page_prefix NOT IN ('00200', '03010')
GROUP BY main.page_prefix, main.page_name
ORDER BY main.page_prefix;

-- Show the specific hierarchy for sections that should now have standard links
SELECT 
    p.page_prefix,
    p.page_name,
    COALESCE(parent.page_prefix, 'ROOT') as parent_prefix,
    COALESCE(parent.page_name, 'ROOT') as parent_name,
    p.organization_id,
    p.organisation_name
FROM pages p
LEFT JOIN pages parent ON p.parent_page_id = parent.page_id
WHERE (p.parent_page_id IS NULL AND p.page_prefix ~ '^[0-9]{5}$' AND p.page_prefix NOT IN ('00200', '03010'))
   OR (p.page_prefix IN ('00200', '03010') AND parent.page_prefix ~ '^[0-9]{5}$')
ORDER BY 
    COALESCE(parent.page_prefix, p.page_prefix),
    CASE WHEN p.parent_page_id IS NULL THEN 0 ELSE 1 END,
    p.page_prefix;
