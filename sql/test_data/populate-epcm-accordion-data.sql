-- =====================================================
-- Populate EPCM Accordion Data
-- =====================================================

-- First, let's get the EPCM organization ID
DO $$
DECLARE
    epcm_org_id UUID;
    section_id UUID;
    page_id UUID;
    project_id UUID;
BEGIN
    -- Get EPCM organization ID
    SELECT id INTO epcm_org_id FROM organizations WHERE name = 'Organisations - EPCM';
    
    IF epcm_org_id IS NULL THEN
        RAISE EXCEPTION 'EPCM organization not found';
    END IF;
    
    RAISE NOTICE 'EPCM Organization ID: %', epcm_org_id;
    
    -- Map sections to EPCM organization
    -- Home section (available to all)
    SELECT id INTO section_id FROM sections WHERE section_key = 'home';
    INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
    VALUES (section_id, epcm_org_id, 1, true)
    ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    -- Administration section
    SELECT id INTO section_id FROM sections WHERE section_key = 'administration';
    INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
    VALUES (section_id, epcm_org_id, 2, true)
    ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    -- Commercial section
    SELECT id INTO section_id FROM sections WHERE section_key = 'commercial';
    INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
    VALUES (section_id, epcm_org_id, 3, true)
    ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    -- Construction section
    SELECT id INTO section_id FROM sections WHERE section_key = 'construction';
    INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
    VALUES (section_id, epcm_org_id, 4, true)
    ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    -- Contracts section
    SELECT id INTO section_id FROM sections WHERE section_key = 'contracts';
    INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
    VALUES (section_id, epcm_org_id, 5, true)
    ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    -- Design section
    SELECT id INTO section_id FROM sections WHERE section_key = 'design';
    INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
    VALUES (section_id, epcm_org_id, 6, true)
    ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    -- Directors section
    SELECT id INTO section_id FROM sections WHERE section_key = 'directors';
    INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
    VALUES (section_id, epcm_org_id, 7, true)
    ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    -- Document Control section
    SELECT id INTO section_id FROM sections WHERE section_key = 'document-control';
    INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
    VALUES (section_id, epcm_org_id, 8, true)
    ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    -- Information Technology section
    SELECT id INTO section_id FROM sections WHERE section_key = 'information-technology';
    INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
    VALUES (section_id, epcm_org_id, 9, true)
    ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    RAISE NOTICE 'Section mappings created for EPCM organization';
    
    -- Now map existing EPCM pages to sections
    -- Home pages
    SELECT id INTO section_id FROM sections WHERE section_key = 'home';
    FOR page_id IN 
        SELECT id FROM pages 
        WHERE organization_id = epcm_org_id 
        AND page_slug LIKE '00100%'
        AND is_active = true
    LOOP
        INSERT INTO section_pages (section_id, page_id, display_order, is_subsection)
        VALUES (section_id, page_id, 1, false)
        ON CONFLICT (section_id, page_id) DO UPDATE SET
            display_order = EXCLUDED.display_order,
            is_subsection = EXCLUDED.is_subsection,
            updated_at = NOW();
    END LOOP;
    
    -- Administration pages
    SELECT id INTO section_id FROM sections WHERE section_key = 'administration';
    FOR page_id IN 
        SELECT id FROM pages 
        WHERE organization_id = epcm_org_id 
        AND page_slug LIKE '00102%'
        AND is_active = true
    LOOP
        INSERT INTO section_pages (section_id, page_id, display_order, is_subsection)
        VALUES (section_id, page_id, 1, false)
        ON CONFLICT (section_id, page_id) DO UPDATE SET
            display_order = EXCLUDED.display_order,
            is_subsection = EXCLUDED.is_subsection,
            updated_at = NOW();
    END LOOP;
    
    -- Commercial pages
    SELECT id INTO section_id FROM sections WHERE section_key = 'commercial';
    FOR page_id IN 
        SELECT id FROM pages 
        WHERE organization_id = epcm_org_id 
        AND page_slug LIKE '00200%'
        AND is_active = true
    LOOP
        INSERT INTO section_pages (section_id, page_id, display_order, is_subsection)
        VALUES (section_id, page_id, 1, false)
        ON CONFLICT (section_id, page_id) DO UPDATE SET
            display_order = EXCLUDED.display_order,
            is_subsection = EXCLUDED.is_subsection,
            updated_at = NOW();
    END LOOP;
    
    -- Construction pages
    SELECT id INTO section_id FROM sections WHERE section_key = 'construction';
    FOR page_id IN 
        SELECT id FROM pages 
        WHERE organization_id = epcm_org_id 
        AND page_slug LIKE '00300%'
        AND is_active = true
    LOOP
        INSERT INTO section_pages (section_id, page_id, display_order, is_subsection)
        VALUES (section_id, page_id, 1, false)
        ON CONFLICT (section_id, page_id) DO UPDATE SET
            display_order = EXCLUDED.display_order,
            is_subsection = EXCLUDED.is_subsection,
            updated_at = NOW();
    END LOOP;
    
    -- Contracts pages (00400-00499)
    SELECT id INTO section_id FROM sections WHERE section_key = 'contracts';
    FOR page_id IN 
        SELECT id FROM pages 
        WHERE organization_id = epcm_org_id 
        AND page_slug LIKE '004%'
        AND is_active = true
    LOOP
        INSERT INTO section_pages (section_id, page_id, display_order, is_subsection)
        VALUES (section_id, page_id, 
                CASE 
                    WHEN page_slug LIKE '00425%' THEN 1  -- Pre-award
                    WHEN page_slug LIKE '00435%' THEN 2  -- Post-award
                    ELSE 3
                END, 
                true)  -- These are subsections
        ON CONFLICT (section_id, page_id) DO UPDATE SET
            display_order = EXCLUDED.display_order,
            is_subsection = EXCLUDED.is_subsection,
            updated_at = NOW();
    END LOOP;
    
    -- Design pages (00800-00899)
    SELECT id INTO section_id FROM sections WHERE section_key = 'design';
    FOR page_id IN 
        SELECT id FROM pages 
        WHERE organization_id = epcm_org_id 
        AND page_slug LIKE '008%'
        AND is_active = true
    LOOP
        INSERT INTO section_pages (section_id, page_id, display_order, is_subsection)
        VALUES (section_id, page_id, 
                CASE 
                    WHEN page_slug LIKE '00825%' THEN 1  -- Architectural
                    WHEN page_slug LIKE '00835%' THEN 2  -- Chemical
                    WHEN page_slug LIKE '00850%' THEN 3  -- Civil
                    WHEN page_slug LIKE '00860%' THEN 4  -- Electrical
                    WHEN page_slug LIKE '00870%' THEN 5  -- Mechanical
                    ELSE 6
                END, 
                true)  -- These are subsections
        ON CONFLICT (section_id, page_id) DO UPDATE SET
            display_order = EXCLUDED.display_order,
            is_subsection = EXCLUDED.is_subsection,
            updated_at = NOW();
    END LOOP;
    
    -- Directors pages (00875-00899)
    SELECT id INTO section_id FROM sections WHERE section_key = 'directors';
    FOR page_id IN 
        SELECT id FROM pages 
        WHERE organization_id = epcm_org_id 
        AND page_slug LIKE '0088%'
        AND is_active = true
    LOOP
        INSERT INTO section_pages (section_id, page_id, display_order, is_subsection)
        VALUES (section_id, page_id, 
                CASE 
                    WHEN page_slug LIKE '00880%' THEN 1  -- Board of Directors
                    WHEN page_slug LIKE '00882%' THEN 2  -- Director: Construction
                    WHEN page_slug LIKE '00883%' THEN 3  -- Director: Contracts
                    WHEN page_slug LIKE '00884%' THEN 4  -- Director: Engineering
                    WHEN page_slug LIKE '00885%' THEN 5  -- Director: HSE
                    WHEN page_slug LIKE '00886%' THEN 6  -- Director: Logistics
                    WHEN page_slug LIKE '00888%' THEN 7  -- Director: Procurement
                    WHEN page_slug LIKE '00890%' THEN 8  -- Director: Projects
                    WHEN page_slug LIKE '00895%' THEN 9  -- Director: Project
                    ELSE 10
                END, 
                true)  -- These are subsections
        ON CONFLICT (section_id, page_id) DO UPDATE SET
            display_order = EXCLUDED.display_order,
            is_subsection = EXCLUDED.is_subsection,
            updated_at = NOW();
    END LOOP;
    
    -- Document Control pages
    SELECT id INTO section_id FROM sections WHERE section_key = 'document-control';
    FOR page_id IN 
        SELECT id FROM pages 
        WHERE organization_id = epcm_org_id 
        AND page_slug LIKE '00900%'
        AND is_active = true
    LOOP
        INSERT INTO section_pages (section_id, page_id, display_order, is_subsection)
        VALUES (section_id, page_id, 1, false)
        ON CONFLICT (section_id, page_id) DO UPDATE SET
            display_order = EXCLUDED.display_order,
            is_subsection = EXCLUDED.is_subsection,
            updated_at = NOW();
    END LOOP;
    
    -- Information Technology pages
    SELECT id INTO section_id FROM sections WHERE section_key = 'information-technology';
    FOR page_id IN 
        SELECT id FROM pages 
        WHERE organization_id = epcm_org_id 
        AND page_slug LIKE '02050%'
        AND is_active = true
    LOOP
        INSERT INTO section_pages (section_id, page_id, display_order, is_subsection)
        VALUES (section_id, page_id, 1, false)
        ON CONFLICT (section_id, page_id) DO UPDATE SET
            display_order = EXCLUDED.display_order,
            is_subsection = EXCLUDED.is_subsection,
            updated_at = NOW();
    END LOOP;
    
    -- Also include email management and all documents pages in relevant sections
    SELECT id INTO section_id FROM sections WHERE section_key = 'administration';
    FOR page_id IN 
        SELECT id FROM pages 
        WHERE organization_id = epcm_org_id 
        AND (page_slug LIKE '%email-management%' OR page_slug LIKE '%all-documents%')
        AND is_active = true
    LOOP
        INSERT INTO section_pages (section_id, page_id, display_order, is_subsection)
        VALUES (section_id, page_id, 2, true)
        ON CONFLICT (section_id, page_id) DO UPDATE SET
            display_order = EXCLUDED.display_order,
            is_subsection = EXCLUDED.is_subsection,
            updated_at = NOW();
    END LOOP;
    
    RAISE NOTICE 'Page mappings created for EPCM sections';
    
END $$;

-- =====================================================
-- Verification Query
-- =====================================================

-- Check the results
SELECT 
    s.section_name,
    som.display_order as section_order,
    COUNT(sp.page_id) as page_count,
    COUNT(CASE WHEN sp.is_subsection = true THEN 1 END) as subsection_count
FROM sections s
JOIN section_organization_mapping som ON s.id = som.section_id
LEFT JOIN section_pages sp ON s.id = sp.section_id
JOIN organizations o ON som.organization_id = o.id
WHERE o.name = 'Organisations - EPCM'
GROUP BY s.id, s.section_name, som.display_order
ORDER BY som.display_order;

-- Show detailed structure
SELECT 
    s.section_name,
    p.page_name,
    p.page_slug,
    sp.display_order as page_order,
    sp.is_subsection,
    som.display_order as section_order
FROM sections s
JOIN section_organization_mapping som ON s.id = som.section_id
JOIN section_pages sp ON s.id = sp.section_id
JOIN pages p ON sp.page_id = p.id
JOIN organizations o ON som.organization_id = o.id
WHERE o.name = 'Organisations - EPCM'
ORDER BY som.display_order, sp.display_order;
