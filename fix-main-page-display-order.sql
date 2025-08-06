-- Fix Main Page Display Order for Accordion Hierarchy
-- The main page direct link should appear FIRST, not after standard links
-- According to docs/0950_ACCORDION_MASTER_DOCUMENTATION.md

DO $$
DECLARE
    section_record RECORD;
    fixed_count INTEGER := 0;
BEGIN
    RAISE NOTICE '========== FIXING MAIN PAGE DISPLAY ORDER ==========';
    
    -- Find all main sections that have their main page link in wrong position
    FOR section_record IN 
        SELECT DISTINCT
            main.page_id as main_id,
            main.page_prefix,
            main.page_name,
            child.page_id as child_id,
            child.display_order as current_order
        FROM pages main
        JOIN pages child ON child.parent_page_id = main.page_id
        WHERE main.parent_page_id IS NULL 
            AND main.page_prefix ~ '^[0-9]{5}$'
            AND main.page_prefix NOT IN ('00200', '03010')
            AND main.is_active = true
            AND child.page_prefix = main.page_prefix  -- This is the main page link
            AND child.display_order > 100  -- Main page link should have lowest order (< 100)
        ORDER BY main.page_prefix
    LOOP
        RAISE NOTICE 'Fixing display order for: % - %', section_record.page_prefix, section_record.page_name;
        RAISE NOTICE '  Current order: %, changing to: 1', section_record.current_order;
        
        -- Update the main page link to have display_order = 1 (first position)
        UPDATE pages 
        SET display_order = 1,
            updated_at = NOW()
        WHERE page_id = section_record.child_id;
        
        fixed_count := fixed_count + 1;
        RAISE NOTICE '  ✅ Fixed display order for: %', section_record.page_prefix;
    END LOOP;
    
    RAISE NOTICE '';
    RAISE NOTICE '========== DISPLAY ORDER FIX COMPLETED ==========';
    RAISE NOTICE 'Total sections fixed: %', fixed_count;
    RAISE NOTICE '';
    RAISE NOTICE 'Main page links now appear FIRST in accordion hierarchy!';
END $$;

-- Verification: Show sections with corrected display order
SELECT 
    'DISPLAY ORDER VERIFICATION' as verification_type,
    main.page_prefix as section,
    main.page_name as section_name,
    child.page_prefix as child_prefix,
    child.page_name as child_name,
    child.display_order,
    CASE 
        WHEN child.page_prefix = main.page_prefix AND child.display_order = 1 THEN '✅ CORRECT (Main page first)'
        WHEN child.page_prefix = main.page_prefix AND child.display_order > 1 THEN '❌ WRONG (Main page not first)'
        WHEN child.page_prefix = '00200' THEN 'Standard link (All Documents)'
        WHEN child.page_prefix = '03010' THEN 'Standard link (Email Management)'
        ELSE 'Other child'
    END as status
FROM pages main
JOIN pages child ON child.parent_page_id = main.page_id
WHERE main.parent_page_id IS NULL 
    AND main.page_prefix ~ '^[0-9]{5}$'
    AND main.page_prefix NOT IN ('00200', '03010')
    AND main.is_active = true
    AND main.page_prefix IN ('00100', '00102', '00300', '00877', '01000', '01200', '03000')  -- Sample sections
ORDER BY main.page_prefix, child.display_order;

-- Summary of expected structure
SELECT 
    'EXPECTED STRUCTURE' as info,
    'Main page direct link should have display_order = 1 (appears first)' as requirement_1,
    'All Documents should have display_order = 200 (appears second)' as requirement_2,
    'Email Management should have display_order = 3010 (appears third)' as requirement_3,
    'This ensures proper hierarchy: Main Page → All Documents → Email Management' as result;
