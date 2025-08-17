-- Create Commercial Section with prefix 00250 to resolve 00200 conflict
-- This fixes the issue where 00200 was conflicting with "All Documents" standard link

DO $$
DECLARE
    new_section_id UUID;
    org_id UUID;
    sector_id UUID;
BEGIN
    RAISE NOTICE '========== CREATING COMMERCIAL SECTION (00250) ==========';
    
    -- Get organization and sector info from a working section (like Landscaping)
    SELECT organization_id, sector_id INTO org_id, sector_id
    FROM pages 
    WHERE page_prefix = '03000' AND parent_page_id IS NULL
    LIMIT 1;
    
    RAISE NOTICE 'Using organization: % and sector: %', org_id, sector_id;
    
    -- Create the main Commercial section
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_slug,
        organisation_name,
        organization_id,
        sector_name,
        sector_id,
        parent_page_id,
        is_active,
        display_order,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        '00250',
        'Commercial',
        'commercial',
        'Simandou',
        org_id,
        'Construction',
        sector_id,
        NULL, -- This is a main section
        true,
        250, -- Display order for main section
        NOW(),
        NOW()
    ) RETURNING page_id INTO new_section_id;
    
    RAISE NOTICE '✅ Created main Commercial section with ID: %', new_section_id;
    
    -- Add the main page direct link (00250 - Commercial as child of itself)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_slug,
        organisation_name,
        organization_id,
        sector_name,
        sector_id,
        parent_page_id,
        is_active,
        display_order,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        '00250',
        'Commercial',
        'commercial',
        'Simandou',
        org_id,
        'Construction',
        sector_id,
        new_section_id, -- Child of the main section
        true,
        1, -- First in display order (main page link first)
        NOW(),
        NOW()
    );
    
    RAISE NOTICE '✅ Added main page direct link for Commercial';
    
    -- Add standard "All Documents" link
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_slug,
        organisation_name,
        organization_id,
        sector_name,
        sector_id,
        parent_page_id,
        is_active,
        display_order,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        '00200',
        'All Documents',
        'all-documents',
        'Simandou',
        org_id,
        'Construction',
        sector_id,
        new_section_id, -- Child of Commercial section
        true,
        200, -- Second in display order
        NOW(),
        NOW()
    );
    
    RAISE NOTICE '✅ Added All Documents standard link';
    
    -- Add standard "Email Management" link
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_slug,
        organisation_name,
        organization_id,
        sector_name,
        sector_id,
        parent_page_id,
        is_active,
        display_order,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        '03010',
        'Email Management',
        'email-management',
        'Simandou',
        org_id,
        'Construction',
        sector_id,
        new_section_id, -- Child of Commercial section
        true,
        3010, -- Third in display order
        NOW(),
        NOW()
    );
    
    RAISE NOTICE '✅ Added Email Management standard link';
    
    RAISE NOTICE '';
    RAISE NOTICE '========== COMMERCIAL SECTION CREATION COMPLETED ==========';
    RAISE NOTICE 'Commercial section now has proper accordion hierarchy:';
    RAISE NOTICE '  1. 00250 - Commercial (main page direct link)';
    RAISE NOTICE '  2. 00200 - All Documents (standard link)';
    RAISE NOTICE '  3. 03010 - Email Management (standard link)';
    RAISE NOTICE '';
    RAISE NOTICE 'This resolves the 00200 conflict and matches Landscaping structure!';
END $$;

-- Verification query
SELECT 
    'COMMERCIAL SECTION VERIFICATION' as verification_type,
    main.page_prefix as main_prefix,
    main.page_name as main_name,
    child.page_prefix as child_prefix,
    child.page_name as child_name,
    child.display_order,
    CASE 
        WHEN child.page_prefix = '00250' AND child.display_order = 1 THEN '✅ Main page link (FIRST)'
        WHEN child.page_prefix = '00200' AND child.display_order = 200 THEN '✅ All Documents (SECOND)'
        WHEN child.page_prefix = '03010' AND child.display_order = 3010 THEN '✅ Email Management (THIRD)'
        ELSE '❓ Other'
    END as status
FROM pages main
JOIN pages child ON child.parent_page_id = main.page_id
WHERE main.page_prefix = '00250' 
    AND main.parent_page_id IS NULL
ORDER BY child.display_order;

-- Show the new structure
SELECT 
    'NEW COMMERCIAL STRUCTURE' as info,
    '📂 00250 - Commercial' as section,
    '   ├── 00250 - Commercial (main page direct link)' as child_1,
    '   ├── 00200 - All Documents (standard link)' as child_2,
    '   └── 03010 - Email Management (standard link)' as child_3,
    'This matches the working Landscaping structure!' as result;
