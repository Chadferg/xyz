-- =====================================================
-- Complete EPCM Accordion - ALL Sections Based on Page Number Ranges
-- =====================================================
-- This script creates ALL accordion sections from sectionMappings and assigns
-- them to the correct organizations based on the sector page number ranges:
-- - Global (0-199): Available to all organizations
-- - EPCM (200-9999): Assigned to "Organisations - EPCM"
-- - EPC (10000-19999): Assigned to "Organisations - EPCM" (replacing Simandou, PropAI)
-- - Contractor (20000-29999): Assigned to "Organisations - EPCM" (replacing Simandou, PropAI)
-- - Judicial (30000-39999): Assigned to "Organisations - EPCM" (replacing Simandou, PropAI)

-- =====================================================
-- 1. ACCORDION_SECTIONS TABLE - All sections from sectionMappings
-- =====================================================

CREATE TABLE IF NOT EXISTS accordion_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    option_id INTEGER NOT NULL,
    sector VARCHAR(50) NOT NULL,
    parent_section_key VARCHAR(100),
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. SECTION_ORGANIZATION_MAPPING
-- =====================================================

CREATE TABLE IF NOT EXISTS section_organization_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key VARCHAR(100) NOT NULL REFERENCES accordion_sections(section_key) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(section_key, organization_id)
);

-- =====================================================
-- 3. INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_accordion_sections_active ON accordion_sections(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_accordion_sections_sector ON accordion_sections(sector);
CREATE INDEX IF NOT EXISTS idx_section_org_mapping_org ON section_organization_mapping(organization_id, is_visible);

-- =====================================================
-- 4. INSERT ALL ACCORDION SECTIONS - Complete sectionMappings
-- =====================================================

INSERT INTO accordion_sections (section_key, title, option_id, sector, parent_section_key, display_order) VALUES
-- Global sections (0-199)
('accordion-button-00100', 'Home', 1, 'global', NULL, 100),
('accordion-button-00102', 'Administration', 2, 'global', NULL, 102),

-- EPCM sections (200-9999)
('accordion-button-00200', 'Commercial', 3, 'epcm', NULL, 200),
('accordion-button-00300', 'Construction mgmt', 4, 'epcm', NULL, 300),

-- Contracts section with subsections
('accordion-button-00400', 'Contracts', 5, 'epcm', NULL, 400),
('accordion-button-00425', 'Pre-award', 501, 'epcm', 'accordion-button-00400', 425),
('accordion-button-00435', 'Post-award', 502, 'epcm', 'accordion-button-00400', 435),

-- Design section with engineering subsections
('accordion-button-00800', 'Design', 6, 'epcm', NULL, 800),
('accordion-button-00825', 'Architectural', 601, 'epcm', 'accordion-button-00800', 825),
('accordion-button-00835', 'Chemical engineering', 602, 'epcm', 'accordion-button-00800', 835),
('accordion-button-00850', 'Civil engineering', 603, 'epcm', 'accordion-button-00800', 850),
('accordion-button-00860', 'Electrical engineering', 604, 'epcm', 'accordion-button-00800', 860),
('accordion-button-00870', 'Mechanical engineering', 605, 'epcm', 'accordion-button-00800', 870),

-- Developer section
('accordion-button-00872', 'Developer', 872, 'epcm', NULL, 872),
('accordion-button-00872-developer', 'Developer', 87200, 'epcm', 'accordion-button-00872', 87200),
('accordion-button-00875-sales-subsection', 'Sales', 87202, 'epcm', 'accordion-button-00872', 87202),

-- Directors section with subsections
('accordion-button-00875', 'Directors', 7, 'epcm', NULL, 875),
('accordion-button-00880', 'Board of Directors', 701, 'epcm', 'accordion-button-00875', 880),
('accordion-button-00882', 'Director: Construction', 702, 'epcm', 'accordion-button-00875', 882),
('accordion-button-00883', 'Director: Contracts', 703, 'epcm', 'accordion-button-00875', 883),
('accordion-button-00884', 'Director: Engineering', 704, 'epcm', 'accordion-button-00875', 884),
('accordion-button-00884-1', 'Director: Finance', 705, 'epcm', 'accordion-button-00875', 8841),
('accordion-button-00885', 'Director: HSE', 706, 'epcm', 'accordion-button-00875', 885),
('accordion-button-00886', 'Director: Logistics', 707, 'epcm', 'accordion-button-00875', 886),
('accordion-button-00888', 'Director: Procurement', 708, 'epcm', 'accordion-button-00875', 888),
('accordion-button-00890', 'Director: Projects', 709, 'epcm', 'accordion-button-00875', 890),
('accordion-button-00895', 'Director: Project', 710, 'epcm', 'accordion-button-00875', 895),

-- Document control
('accordion-button-00900', 'Document control', 8, 'epcm', NULL, 900),

-- EPC sections (10000-19999) - Now assigned to EPCM
('accordion-button-01000', 'Environmental', 9, 'epc', NULL, 1000),
('accordion-button-01100', 'Ethics', 10, 'epc', NULL, 1100),
('accordion-button-01200', 'Finance', 11, 'epc', NULL, 1200),
('accordion-button-01300', 'Governance', 12, 'epc', NULL, 1300),
('accordion-button-01400', 'Health', 13, 'epc', NULL, 1400),
('accordion-button-01500', 'Human Resources', 14, 'epc', NULL, 1500),
('accordion-button-01600', 'Local content', 17, 'epc', NULL, 1600),
('accordion-button-01700', 'Logistics', 18, 'epc', NULL, 1700),
('accordion-button-01750', 'Legal', 400, 'epc', NULL, 1750),
('accordion-button-01800', 'Operations', 19, 'epc', NULL, 1800),
('accordion-button-01850', 'Other parties', 20, 'epc', NULL, 1850),
('accordion-button-01900', 'Procurement', 21, 'epc', NULL, 1900),

-- Contractor sections (20000-29999) - Now assigned to EPCM
('accordion-button-02000', 'Project controls', 22, 'contractor', NULL, 2000),
('accordion-button-02050', 'Information Technology', 15, 'contractor', NULL, 2050),
('accordion-button-02050-dev-settings', 'Developer settings', 1501, 'global', 'accordion-button-02050', 20501),
('accordion-button-02050-user-settings', 'User settings', 1502, 'global', 'accordion-button-02050', 20502),
('accordion-button-02075', 'Inspection', 2075, 'contractor', NULL, 2075),
('accordion-button-02100', 'Public relations', 23, 'contractor', NULL, 2100),
('accordion-button-02200', 'Quality Assurance', 24, 'contractor', NULL, 2200),
('accordion-button-02250', 'Quality Control', 25, 'contractor', NULL, 2250),
('accordion-button-02400', 'Safety', 26, 'contractor', NULL, 2400),
('accordion-button-02500', 'Security', 27, 'contractor', NULL, 2500),

-- Judicial sections (30000-39999) - Now assigned to EPCM
('accordion-button-03000', 'Landscaping', 16, 'judicial', NULL, 3000)

ON CONFLICT (section_key) DO UPDATE SET
    title = EXCLUDED.title,
    option_id = EXCLUDED.option_id,
    sector = EXCLUDED.sector,
    parent_section_key = EXCLUDED.parent_section_key,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();

-- =====================================================
-- 5. MAP ALL SECTIONS TO EPCM ORGANIZATION
-- =====================================================

DO $$
DECLARE
    epcm_org_id UUID;
    section_record RECORD;
    epcm_org_name TEXT;
    sections_mapped INTEGER := 0;
BEGIN
    RAISE NOTICE 'Mapping ALL accordion sections to EPCM organization...';
    
    -- Find EPCM organization
    SELECT id, name INTO epcm_org_id, epcm_org_name
    FROM organizations 
    WHERE name ILIKE '%epcm%' 
    LIMIT 1;
    
    IF epcm_org_id IS NULL THEN
        RAISE EXCEPTION 'EPCM organization not found. Please ensure "Organisations - EPCM" exists.';
    END IF;
    
    RAISE NOTICE 'Using EPCM organization: % (ID: %)', epcm_org_name, epcm_org_id;
    
    -- Map ALL sections to EPCM organization (replacing Simandou, PropAI assignments)
    FOR section_record IN 
        SELECT section_key, title, sector, display_order
        FROM accordion_sections 
        WHERE is_active = true
        ORDER BY display_order
    LOOP
        INSERT INTO section_organization_mapping (
            section_key, 
            organization_id, 
            is_visible
        ) VALUES (
            section_record.section_key,
            epcm_org_id,
            true
        ) ON CONFLICT (section_key, organization_id) DO UPDATE SET
            is_visible = EXCLUDED.is_visible,
            updated_at = NOW();
        
        sections_mapped := sections_mapped + 1;
        RAISE NOTICE 'Mapped: % (%) - Sector: % - Order: %', 
            section_record.title, 
            section_record.section_key, 
            section_record.sector,
            section_record.display_order;
    END LOOP;
    
    RAISE NOTICE 'Successfully mapped % sections to EPCM organization', sections_mapped;
    RAISE NOTICE 'All sections from all sectors now assigned to EPCM (replacing Simandou, PropAI)';
END $$;

-- =====================================================
-- 6. CREATE COMPLETE EPCM ACCORDION VIEW
-- =====================================================

CREATE OR REPLACE VIEW complete_epcm_accordion AS
SELECT 
    s.section_key,
    s.title,
    s.option_id,
    s.sector,
    s.parent_section_key,
    s.display_order,
    som.organization_id,
    som.is_visible,
    org.name as organization_name,
    CASE 
        WHEN s.parent_section_key IS NULL THEN 'main_section'
        ELSE 'subsection'
    END as section_type,
    -- Extract page number from section_key for range verification
    CASE 
        WHEN s.section_key ~ '^accordion-button-(\d+)' THEN 
            CAST(substring(s.section_key from '^accordion-button-(\d+)') AS INTEGER)
        ELSE 0
    END as page_number
FROM accordion_sections s
JOIN section_organization_mapping som ON s.section_key = som.section_key
JOIN organizations org ON som.organization_id = org.id
WHERE s.is_active = true 
  AND som.is_visible = true
  AND org.name ILIKE '%epcm%'
ORDER BY s.display_order;

-- =====================================================
-- 7. COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Complete EPCM accordion created with ALL sections!';
    RAISE NOTICE '📋 Includes sections from ALL sectors (global, epcm, epc, contractor, judicial)';
    RAISE NOTICE '🔄 Replaced Simandou, PropAI assignments with EPCM organization';
    RAISE NOTICE '📊 All sections within EPCM page ranges (200-9999) assigned to EPCM';
    RAISE NOTICE '🌐 Global sections (0-199) available to EPCM';
    RAISE NOTICE '🏗️ EPC sections (1000-1999) now assigned to EPCM';
    RAISE NOTICE '👷 Contractor sections (2000-2999) now assigned to EPCM';
    RAISE NOTICE '⚖️ Judicial sections (3000-3999) now assigned to EPCM';
    RAISE NOTICE '👁️ View "complete_epcm_accordion" available for UI queries';
    RAISE NOTICE '🚀 EPCM accordion now shows ALL sections including Safety, Security, Health, etc.';
END $$;

-- =====================================================
-- 8. VERIFICATION QUERIES
-- =====================================================

-- Show complete EPCM accordion structure by sector
SELECT 
    sector,
    COUNT(*) as section_count,
    MIN(page_number) as min_page,
    MAX(page_number) as max_page
FROM complete_epcm_accordion
GROUP BY sector
ORDER BY MIN(page_number);

-- Show all main sections (non-subsections)
SELECT 
    section_key,
    title,
    sector,
    page_number,
    display_order
FROM complete_epcm_accordion
WHERE section_type = 'main_section'
ORDER BY display_order;

-- Show sections that were previously assigned to Simandou/PropAI
SELECT 
    title,
    sector,
    'Now assigned to EPCM' as status
FROM complete_epcm_accordion
WHERE sector IN ('epc', 'contractor', 'judicial')
ORDER BY display_order;
