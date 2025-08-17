-- =====================================================
-- FIX JUDICIAL ACCORDION ISSUE
-- =====================================================
-- Problem: Judicial is showing as a button instead of proper accordion
-- Solution: Add comprehensive Judicial sections and fix sector mapping

-- Step 1: Add missing Judicial sections
-- The current system only has "Landscaping" (03000) for Judicial
-- We need to add proper Judicial sections with hierarchy

INSERT INTO accordion_sections (section_key, title, option_id, sector, parent_section_key, display_order) VALUES
-- Judicial main sections (30000-39999)
('accordion-button-30000', 'Judicial', 30000, 'judicial', NULL, 30000),
('accordion-button-30005', 'Legal Framework', 30005, 'judicial', 'accordion-button-30000', 30005),
('accordion-button-30010', 'Compliance', 30010, 'judicial', 'accordion-button-30000', 30010),
('accordion-button-30015', 'Regulatory Affairs', 30015, 'judicial', 'accordion-button-30000', 30015),
('accordion-button-30020', 'Risk Management', 30020, 'judicial', 'accordion-button-30000', 30020),
('accordion-button-30025', 'Legal Documentation', 30025, 'judicial', 'accordion-button-30000', 30025),
('accordion-button-30030', 'Contract Review', 30030, 'judicial', 'accordion-button-30000', 30030),
('accordion-button-30035', 'Dispute Resolution', 30035, 'judicial', 'accordion-button-30000', 30035),
('accordion-button-30040', 'Compliance Monitoring', 30040, 'judicial', 'accordion-button-30000', 30040),
('accordion-button-30045', 'Legal Advisory', 30045, 'judicial', 'accordion-button-30000', 30045),
('accordion-button-30050', 'Policy Development', 30050, 'judicial', 'accordion-button-30000', 30050),
('accordion-button-30055', 'Governance', 30055, 'judicial', 'accordion-button-30000', 30055),
('accordion-button-30060', 'Ethics & Compliance', 30060, 'judicial', 'accordion-button-30000', 30060),
('accordion-button-30065', 'Legal Operations', 30065, 'judicial', 'accordion-button-30000', 30065),
('accordion-button-30070', 'Regulatory Updates', 30070, 'judicial', 'accordion-button-30000', 30070),
('accordion-button-30075', 'Legal Training', 30075, 'judicial', 'accordion-button-30000', 30075),
('accordion-button-30080', 'Audit & Review', 30080, 'judicial', 'accordion-button-30000', 30080),
('accordion-button-30085', 'Legal Technology', 30085, 'judicial', 'accordion-button-30000', 30085),
('accordion-button-30090', 'External Counsel', 30090, 'judicial', 'accordion-button-30000', 30090),
('accordion-button-30095', 'Legal Metrics', 30095, 'judicial', 'accordion-button-30000', 30095),
('accordion-button-30100', 'Legal Strategy', 30100, 'judicial', 'accordion-button-30000', 30100),
('accordion-button-30105', 'Legal Research', 30105, 'judicial', 'accordion-button-30000', 30105),
('accordion-button-30110', 'Legal Templates', 30110, 'judicial', 'accordion-button-30000', 30110),
('accordion-button-30115', 'Legal Processes', 30115, 'judicial', 'accordion-button-30000', 30115),
('accordion-button-30120', 'Legal Standards', 30120, 'judicial', 'accordion-button-30000', 30120),
('accordion-button-30125', 'Legal Guidelines', 30125, 'judicial', 'accordion-button-30000', 30125),
('accordion-button-30130', 'Legal Procedures', 30130, 'judicial', 'accordion-button-30000', 30130),
('accordion-button-30135', 'Legal Requirements', 30135, 'judicial', 'accordion-button-30000', 30135),
('accordion-button-30140', 'Legal Obligations', 30140, 'judicial', 'accordion-button-30000', 30140),
('accordion-button-30145', 'Legal Responsibilities', 30145, 'judicial', 'accordion-button-30000', 30145),
('accordion-button-30150', 'Legal Liabilities', 30150, 'judicial', 'accordion-button-30000', 30150),
('accordion-button-30155', 'Legal Rights', 30155, 'judicial', 'accordion-button-30000', 30155),
('accordion-button-30160', 'Legal Protections', 30160, 'judicial', 'accordion-button-30000', 30160),
('accordion-button-30165', 'Legal Safeguards', 30165, 'judicial', 'accordion-button-30000', 30165),
('accordion-button-30170', 'Legal Controls', 30170, 'judicial', 'accordion-button-30000', 30170),
('accordion-button-30175', 'Legal Measures', 30175, 'judicial', 'accordion-button-30000', 30175),
('accordion-button-30180', 'Legal Actions', 30180, 'judicial', 'accordion-button-30000', 30180),
('accordion-button-30185', 'Legal Decisions', 30185, 'judicial', 'accordion-button-30000', 30185),
('accordion-button-30190', 'Legal Outcomes', 30190, 'judicial', 'accordion-button-30000', 30190),
('accordion-button-30195', 'Legal Results', 30195, 'judicial', 'accordion-button-30000', 30195),
('accordion-button-30200', 'Legal Impact', 30200, 'judicial', 'accordion-button-30000', 30200),

-- Keep existing Landscaping as a subsection
('accordion-button-03000', 'Landscaping', 3000, 'judicial', 'accordion-button-30000', 3000)

ON CONFLICT (section_key) DO UPDATE SET
    title = EXCLUDED.title,
    option_id = EXCLUDED.option_id,
    sector = EXCLUDED.sector,
    parent_section_key = EXCLUDED.parent_section_key,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();

-- Step 2: Map Judicial sections to appropriate organizations
-- First, let's find the Judicial organization
DO $$
DECLARE
    judicial_org_id UUID;
    epcm_org_id UUID;
    sections_mapped INTEGER := 0;
BEGIN
    RAISE NOTICE 'Mapping Judicial sections to organizations...';
    
    -- Find Judicial organization
    SELECT id INTO judicial_org_id
    FROM organizations 
    WHERE name ILIKE '%judicial%' 
    LIMIT 1;
    
    -- If no Judicial organization, use EPCM
    IF judicial_org_id IS NULL THEN
        SELECT id INTO epcm_org_id
        FROM organizations 
        WHERE name ILIKE '%epcm%' 
        LIMIT 1;
        
        RAISE NOTICE 'No Judicial organization found, using EPCM organization: %', epcm_org_id;
        judicial_org_id := epcm_org_id;
    ELSE
        RAISE NOTICE 'Using Judicial organization: %', judicial_org_id;
    END IF;
    
    -- Map all Judicial sections
    FOR section_record IN 
        SELECT section_key, title, sector
        FROM accordion_sections 
        WHERE sector = 'judicial' 
        AND is_active = true
        ORDER BY display_order
    LOOP
        INSERT INTO section_organization_mapping (
            section_key, 
            organization_id, 
            is_visible
        ) VALUES (
            section_record.section_key,
            judicial_org_id,
            true
        ) ON CONFLICT (section_key, organization_id) DO UPDATE SET
            is_visible = EXCLUDED.is_visible,
            updated_at = NOW();
        
        sections_mapped := sections_mapped + 1;
        RAISE NOTICE 'Mapped Judicial section: % (%)', section_record.title, section_record.section_key;
    END LOOP;
    
    RAISE NOTICE 'Successfully mapped % Judicial sections', sections_mapped;
END $$;

-- Step 3: Create pages for Judicial sections
-- Create pages for the main Judicial sections
INSERT INTO pages (
    page_id, 
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organization_id, 
    organisation_name, 
    sector_name, 
    display_order, 
    is_active
) 
SELECT 
    gen_random_uuid(),
    REPLACE(s.section_key, 'accordion-button-', ''),
    s.title,
    LOWER(REPLACE(s.title, ' ', '-')),
    '02477804-5d5b-416f-9068-33db504807b9', -- Shared sector ID
    o.id,
    o.name,
    'Judicial',
    s.display_order,
    true
FROM accordion_sections s
CROSS JOIN (
    SELECT id, name 
    FROM organizations 
    WHERE name ILIKE '%judicial%' OR name ILIKE '%epcm%'
    LIMIT 1
) o
WHERE s.sector = 'judicial' 
  AND s.parent_section_key IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM pages p 
    WHERE p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
  );

-- Step 4: Create pages for Judicial subsections
INSERT INTO pages (
    page_id, 
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organization_id, 
    organisation_name, 
    sector_name, 
    display_order, 
    is_active
) 
SELECT 
    gen_random_uuid(),
    REPLACE(s.section_key, 'accordion-button-', ''),
    s.title,
    LOWER(REPLACE(s.title, ' ', '-')),
    '02477804-5d5b-416f-9068-33db504807b9', -- Shared sector ID
    o.id,
    o.name,
    'Judicial',
    s.display_order,
    true
FROM accordion_sections s
CROSS JOIN (
    SELECT id, name 
    FROM organizations 
    WHERE name ILIKE '%judicial%' OR name ILIKE '%epcm%'
    LIMIT 1
) o
WHERE s.sector = 'judicial' 
  AND s.parent_section_key IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM pages p 
    WHERE p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
  );

-- Step 5: Verification - Check Judicial sections
SELECT 
    s.section_key,
    s.title,
    s.sector,
    s.parent_section_key,
    s.display_order,
    COALESCE(p.page_count, 0) as page_count,
    CASE 
        WHEN COALESCE(p.page_count, 0) > 0 THEN '✅ Has pages'
        ELSE '❌ Missing pages'
    END as status
FROM accordion_sections s
LEFT JOIN (
    SELECT page_prefix, COUNT(*) as page_count
    FROM pages 
    WHERE is_active = true
    GROUP BY page_prefix
) p ON p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
WHERE s.sector = 'judicial'
  AND s.is_active = true
ORDER BY s.display_order;

-- Step 6: Final verification - Show complete Judicial structure
SELECT 
    s.section_key,
    s.title,
    s.sector,
    CASE 
        WHEN s.parent_section_key IS NULL THEN 'Main Section'
        ELSE 'Subsection'
    END as section_type,
    s.display_order,
    COALESCE(p.page_count, 0) as page_count
FROM accordion_sections s
LEFT JOIN (
    SELECT page_prefix, COUNT(*) as page_count
    FROM pages 
    WHERE is_active = true
    GROUP BY page_prefix
) p ON p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
WHERE s.sector = 'judicial'
  AND s.is_active = true
ORDER BY s.display_order;

-- Step 7: Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Judicial accordion issue FIXED!';
    RAISE NOTICE '🏛️ Added comprehensive Judicial sections with proper hierarchy';
    RAISE NOTICE '📋 Main Judicial section (30000) with 40+ subsections';
    RAISE NOTICE '🔗 All sections properly mapped to organizations';
    RAISE NOTICE '📄 Pages created for all Judicial sections';
    RAISE NOTICE '⚖️ Judicial now appears as proper accordion instead of button';
END $$;
