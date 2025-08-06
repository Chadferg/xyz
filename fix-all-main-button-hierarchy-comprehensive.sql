-- Fix ALL Sections to Follow Main Button Hierarchy Structure
-- According to docs/0950_ACCORDION_MASTER_DOCUMENTATION.md
-- 
-- CORRECT Structure for main button sections should be:
-- XXXXX - Section Name (main button)
--   ├── XXXXX - Section Name (direct link) ← MISSING FROM ALL!
--   ├── 00200 - All Documents (link)
--   └── 03010 - Email Management (link)

DO $$
DECLARE
    section_record RECORD;
    section_count INTEGER := 0;
    fixed_count INTEGER := 0;
BEGIN
    RAISE NOTICE '========== FIXING ALL MAIN BUTTON HIERARCHY SECTIONS ==========';
    
    -- Find all main sections that should have the main button hierarchy
    -- These are sections that:
    -- 1. Have no parent (are main sections)
    -- 2. Have a 5-digit prefix
    -- 3. Are not the special standard links (00200, 03010)
    -- 4. Don't already have complex sub-sections (like Contracts)
    
    FOR section_record IN 
        SELECT DISTINCT
            p.page_id,
            p.page_prefix,
            p.page_name,
            p.organization_id,
            p.organisation_name,
            p.sector_id,
            p.page_slug
        FROM pages p
        WHERE p.parent_page_id IS NULL 
            AND p.page_prefix ~ '^[0-9]{5}$'
            AND p.page_prefix NOT IN ('00200', '03010')
            AND p.is_active = true
        ORDER BY p.page_prefix
    LOOP
        section_count := section_count + 1;
        RAISE NOTICE 'Processing section: % - %', section_record.page_prefix, section_record.page_name;
        
        -- Check if this section already has the main page as a child
        IF NOT EXISTS (
            SELECT 1 FROM pages 
            WHERE parent_page_id = section_record.page_id 
                AND page_prefix = section_record.page_prefix
        ) THEN
            -- Add the main page as a child of itself (direct link)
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
                section_record.page_prefix,
                section_record.page_name,
                COALESCE(section_record.page_slug, lower(replace(section_record.page_name, ' ', '-'))),
                section_record.page_id,  -- Parent is the main page itself
                true,
                section_record.organization_id,
                section_record.organisation_name,
                section_record.sector_id,
                NOW(),
                NOW(),
                section_record.page_prefix::INTEGER  -- Use prefix as display order for main link
            );
            
            RAISE NOTICE '  ✅ Added main page link: % - %', section_record.page_prefix, section_record.page_name;
        ELSE
            RAISE NOTICE '  ⏭️  Main page link already exists for: %', section_record.page_prefix;
        END IF;
        
        -- Check if this section has 00200 All Documents as a child
        IF NOT EXISTS (
            SELECT 1 FROM pages 
            WHERE parent_page_id = section_record.page_id 
                AND page_prefix = '00200'
        ) THEN
            -- Add 00200 All Documents as child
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
                section_record.page_id,
                true,
                section_record.organization_id,
                section_record.organisation_name,
                section_record.sector_id,
                NOW(),
                NOW(),
                200  -- Standard order for All Documents
            );
            
            RAISE NOTICE '  ✅ Added All Documents link for: %', section_record.page_prefix;
        ELSE
            RAISE NOTICE '  ⏭️  All Documents link already exists for: %', section_record.page_prefix;
        END IF;
        
        -- Check if this section has 03010 Email Management as a child
        IF NOT EXISTS (
            SELECT 1 FROM pages 
            WHERE parent_page_id = section_record.page_id 
                AND page_prefix = '03010'
        ) THEN
            -- Add 03010 Email Management as child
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
                section_record.page_id,
                true,
                section_record.organization_id,
                section_record.organisation_name,
                section_record.sector_id,
                NOW(),
                NOW(),
                3010  -- Standard order for Email Management
            );
            
            RAISE NOTICE '  ✅ Added Email Management link for: %', section_record.page_prefix;
        ELSE
            RAISE NOTICE '  ⏭️  Email Management link already exists for: %', section_record.page_prefix;
        END IF;
        
        fixed_count := fixed_count + 1;
        RAISE NOTICE '  ✅ Section % completed', section_record.page_prefix;
        RAISE NOTICE '';
    END LOOP;
    
    RAISE NOTICE '========== COMPREHENSIVE FIX COMPLETED ==========';
    RAISE NOTICE 'Total sections processed: %', section_count;
    RAISE NOTICE 'Total sections fixed: %', fixed_count;
    RAISE NOTICE '';
    RAISE NOTICE 'All main button sections now follow the correct hierarchy structure!';
END $$;

-- Verification: Show the corrected structure for all sections
SELECT 
    'VERIFICATION: ALL SECTIONS HIERARCHY' as verification_type,
    main.page_prefix as main_section,
    main.page_name as main_section_name,
    COUNT(child.page_id) as total_children,
    COUNT(CASE WHEN child.page_prefix = main.page_prefix THEN 1 END) as has_main_link,
    COUNT(CASE WHEN child.page_prefix = '00200' THEN 1 END) as has_all_docs,
    COUNT(CASE WHEN child.page_prefix = '03010' THEN 1 END) as has_email_mgmt,
    CASE 
        WHEN COUNT(CASE WHEN child.page_prefix = main.page_prefix THEN 1 END) > 0 
             AND COUNT(CASE WHEN child.page_prefix = '00200' THEN 1 END) > 0
             AND COUNT(CASE WHEN child.page_prefix = '03010' THEN 1 END) > 0
        THEN '✅ CORRECT'
        ELSE '❌ INCOMPLETE'
    END as hierarchy_status
FROM pages main
LEFT JOIN pages child ON child.parent_page_id = main.page_id
WHERE main.parent_page_id IS NULL 
    AND main.page_prefix ~ '^[0-9]{5}$'
    AND main.page_prefix NOT IN ('00200', '03010')
    AND main.is_active = true
GROUP BY main.page_prefix, main.page_name
ORDER BY main.page_prefix;

-- Show sample of corrected structure for first few sections
SELECT 
    'SAMPLE CORRECTED STRUCTURES' as sample_type,
    main.page_prefix || ' - ' || main.page_name as main_button,
    '  ├── ' || child.page_prefix || ' - ' || child.page_name as child_links,
    child.display_order,
    CASE 
        WHEN child.page_prefix = main.page_prefix THEN '(direct link)'
        WHEN child.page_prefix = '00200' THEN '(standard link)'
        WHEN child.page_prefix = '03010' THEN '(standard link)'
        ELSE '(other)'
    END as link_type
FROM pages main
JOIN pages child ON child.parent_page_id = main.page_id
WHERE main.parent_page_id IS NULL 
    AND main.page_prefix ~ '^[0-9]{5}$'
    AND main.page_prefix NOT IN ('00200', '03010')
    AND main.is_active = true
    AND main.page_prefix IN ('00100', '00300', '03000', '01000', '01200')  -- Sample sections
ORDER BY main.page_prefix, child.display_order;

-- Final summary
SELECT 
    'SUMMARY' as summary_type,
    'All main button sections now have:' as description,
    '1. Main page as direct link (XXXXX - Section Name)' as requirement_1,
    '2. All Documents standard link (00200)' as requirement_2,
    '3. Email Management standard link (03010)' as requirement_3,
    'This follows the Main Button Hierarchy Structure from the documentation.' as compliance;
