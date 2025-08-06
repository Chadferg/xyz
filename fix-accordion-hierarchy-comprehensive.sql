-- Comprehensive Accordion Hierarchy Fix
-- This script fixes all sections to follow the correct hierarchy pattern:
-- 1. Sections without sub-buttons should have: Main Button -> Direct Link, All Documents, Email Management
-- 2. Sections with legitimate sub-buttons (like Contracts) should maintain their structure
-- 3. Remove unnecessary intermediate sub-buttons

-- First, let's identify and fix sections that should NOT have sub-buttons
-- Based on the accordion_sections data, these sections currently have incorrect parent relationships

DO $$
DECLARE
    section_record RECORD;
    main_section_id UUID;
    org_id UUID;
    sect_id UUID;
BEGIN
    RAISE NOTICE '========== COMPREHENSIVE ACCORDION HIERARCHY FIX ==========';
    
    -- Get the default organization and sector IDs
    SELECT organization_id, sector_id INTO org_id, sect_id
    FROM pages 
    WHERE page_prefix = '00300' 
    LIMIT 1;
    
    RAISE NOTICE 'Using organization_id: % and sector_id: %', org_id, sect_id;

    -- Fix sections that should be main buttons without sub-buttons
    -- Note: Sales (00875) should remain as sub-button under Developer (00872)
    
    -- 1. Ensure Sales (00875) is correctly set as sub-button under Developer (00872)
    UPDATE accordion_sections 
    SET parent_section_key = 'accordion-button-00872',
        display_order = 875
    WHERE section_key = 'accordion-button-00875';
    
    -- Remove the sales subsection since 00875 is the correct sub-button
    DELETE FROM accordion_sections 
    WHERE section_key = 'accordion-button-00875-sales-subsection';
    
    DELETE FROM section_organization_mapping 
    WHERE section_key = 'accordion-button-00875-sales-subsection';
    
    -- 2. Fix Developer subsection (00872-developer) - should be main button
    UPDATE accordion_sections 
    SET parent_section_key = NULL,
        display_order = 872
    WHERE section_key = 'accordion-button-00872-developer';
    
    -- 3. Fix all Director sections - they should be sub-buttons under Directors (00875), not individual main buttons
    -- But first, ensure Directors (00876) exists as the main button
    INSERT INTO accordion_sections (
        id, section_key, title, option_id, sector, parent_section_key, display_order, is_active, created_at, updated_at
    ) VALUES (
        gen_random_uuid(),
        'accordion-button-00876',
        'Directors',
        876,
        'epcm',
        NULL,
        876,
        true,
        NOW(),
        NOW()
    ) ON CONFLICT (section_key) DO NOTHING;
    
    -- Add to organization mapping
    INSERT INTO section_organization_mapping (
        id, section_key, organization_id, is_visible, created_at, updated_at
    ) VALUES (
        gen_random_uuid(),
        'accordion-button-00876',
        org_id,
        true,
        NOW(),
        NOW()
    ) ON CONFLICT (section_key, organization_id) DO NOTHING;
    
    -- Update all Director sections to be sub-buttons under Directors (00876)
    UPDATE accordion_sections 
    SET parent_section_key = 'accordion-button-00876'
    WHERE section_key IN (
        'accordion-button-00880',  -- Board of Directors
        'accordion-button-00882',  -- Director: Construction  
        'accordion-button-00883',  -- Director: Contracts
        'accordion-button-00884',  -- Director: Engineering
        'accordion-button-00884-1', -- Director: Finance
        'accordion-button-00885',  -- Director: HSE
        'accordion-button-00886',  -- Director: Logistics
        'accordion-button-00888',  -- Director: Procurement
        'accordion-button-00890',  -- Director: Projects
        'accordion-button-00895'   -- Director: Project
    );
    
    RAISE NOTICE 'Fixed Director sections hierarchy';
    
    -- Now ensure all sections (both main sections and sub-buttons) have the standard child links
    -- This includes: Construction (00300), Commercial (00200), Administration (00102), Sales (00875), etc.
    
    -- Get all sections that should have standard links (both main sections and sub-buttons)
    FOR section_record IN 
        SELECT DISTINCT p.page_id, p.page_prefix, p.page_name, p.organization_id, p.sector_id
        FROM pages p
        WHERE p.page_prefix ~ '^[0-9]{5}$'
          AND p.page_prefix NOT IN ('00200', '03010') -- Exclude the standard links themselves
          AND NOT EXISTS (
              -- Exclude sections that already have legitimate sub-sections (not standard links)
              SELECT 1 FROM pages sub 
              WHERE sub.parent_page_id = p.page_id 
                AND sub.page_prefix ~ '^[0-9]{5}$'
                AND sub.page_prefix NOT IN ('00200', '03010')
          )
    LOOP
        -- Add All Documents (00200) child if it doesn't exist
        IF NOT EXISTS (
            SELECT 1 FROM pages 
            WHERE page_prefix = '00200' 
              AND parent_page_id = section_record.page_id
        ) THEN
            INSERT INTO pages (
                page_id, page_prefix, page_name, page_slug, parent_page_id, is_active,
                organization_id, organisation_name, sector_id, created_at, updated_at, display_order
            ) VALUES (
                gen_random_uuid(), '00200', 'All Documents', 'all-documents',
                section_record.page_id, true, section_record.organization_id,
                (SELECT organisation_name FROM pages WHERE page_id = section_record.page_id),
                section_record.sector_id, NOW(), NOW(), 200
            );
            
            RAISE NOTICE 'Added All Documents to section % (%)', section_record.page_prefix, section_record.page_name;
        END IF;
        
        -- Add Email Management (03010) child if it doesn't exist  
        IF NOT EXISTS (
            SELECT 1 FROM pages 
            WHERE page_prefix = '03010' 
              AND parent_page_id = section_record.page_id
        ) THEN
            INSERT INTO pages (
                page_id, page_prefix, page_name, page_slug, parent_page_id, is_active,
                organization_id, organisation_name, sector_id, created_at, updated_at, display_order
            ) VALUES (
                gen_random_uuid(), '03010', 'Email Management', 'email-management',
                section_record.page_id, true, section_record.organization_id,
                (SELECT organisation_name FROM pages WHERE page_id = section_record.page_id),
                section_record.sector_id, NOW(), NOW(), 3010
            );
            
            RAISE NOTICE 'Added Email Management to section % (%)', section_record.page_prefix, section_record.page_name;
        END IF;
    END LOOP;
    
    RAISE NOTICE '========== HIERARCHY FIX COMPLETE ==========';
END $$;

-- Verification queries
RAISE NOTICE '========== VERIFICATION ==========';

-- Show the corrected accordion_sections hierarchy
SELECT 
    s.section_key,
    s.title,
    s.parent_section_key,
    s.display_order,
    CASE 
        WHEN s.parent_section_key IS NULL THEN 'MAIN BUTTON'
        ELSE 'SUB-BUTTON'
    END as button_type
FROM accordion_sections s
WHERE s.is_active = true
ORDER BY 
    COALESCE(s.parent_section_key, s.section_key),
    s.display_order;

-- Show pages hierarchy for main sections
SELECT 
    p.page_prefix,
    p.page_name,
    COALESCE(parent.page_prefix, 'ROOT') as parent_prefix,
    COALESCE(parent.page_name, 'ROOT') as parent_name,
    p.display_order
FROM pages p
LEFT JOIN pages parent ON p.parent_page_id = parent.page_id
WHERE (p.parent_page_id IS NULL AND p.page_prefix ~ '^[0-9]{5}$')
   OR (p.page_prefix IN ('00200', '03010') AND parent.page_prefix ~ '^[0-9]{5}$')
ORDER BY 
    COALESCE(parent.page_prefix, p.page_prefix),
    CASE WHEN p.parent_page_id IS NULL THEN 0 ELSE 1 END,
    p.page_prefix;

-- Show sections that now have standard links
SELECT 
    main.page_prefix as section,
    main.page_name as section_name,
    COUNT(CASE WHEN child.page_prefix = '00200' THEN 1 END) as has_all_docs,
    COUNT(CASE WHEN child.page_prefix = '03010' THEN 1 END) as has_email_mgmt,
    COUNT(CASE WHEN child.page_prefix NOT IN ('00200', '03010') AND child.page_prefix ~ '^[0-9]{5}$' THEN 1 END) as has_other_subsections
FROM pages main
LEFT JOIN pages child ON child.parent_page_id = main.page_id
WHERE main.parent_page_id IS NULL 
  AND main.page_prefix ~ '^[0-9]{5}$'
  AND main.page_prefix NOT IN ('00200', '03010')
GROUP BY main.page_prefix, main.page_name
ORDER BY main.page_prefix;
