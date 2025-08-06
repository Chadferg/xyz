-- =====================================================
-- Create EPCM Accordion from Section Mappings Configuration
-- =====================================================
-- This script creates the accordion system based on the exact sectionMappings
-- configuration provided, showing only EPCM-allowed sections for EPCM organization.

-- =====================================================
-- 1. ACCORDION_SECTIONS TABLE - Based on sectionMappings
-- =====================================================

CREATE TABLE IF NOT EXISTS accordion_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key VARCHAR(100) UNIQUE NOT NULL, -- e.g., 'accordion-button-00100'
    title VARCHAR(255) NOT NULL, -- e.g., 'Home'
    option_id INTEGER NOT NULL, -- From sectionMappings
    sector VARCHAR(50) NOT NULL, -- e.g., 'global', 'epcm', 'epc'
    parent_section_key VARCHAR(100), -- For subsections
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. SECTION_ORGANIZATION_MAPPING - Which sections appear for which organizations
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
-- 3. INDEXES for Performance
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_accordion_sections_active ON accordion_sections(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_accordion_sections_sector ON accordion_sections(sector);
CREATE INDEX IF NOT EXISTS idx_section_org_mapping_org ON section_organization_mapping(organization_id, is_visible);

-- =====================================================
-- 4. INSERT EPCM ACCORDION SECTIONS - Based on sectionMappings
-- =====================================================

INSERT INTO accordion_sections (section_key, title, option_id, sector, parent_section_key, display_order) VALUES
-- Global sections (available to EPCM)
('accordion-button-00100', 'Home', 1, 'global', NULL, 1),
('accordion-button-00102', 'Administration', 2, 'global', NULL, 2),

-- EPCM-specific sections
('accordion-button-00200', 'Commercial', 3, 'epcm', NULL, 3),
('accordion-button-00300', 'Construction mgmt', 4, 'epcm', NULL, 4),

-- Contracts section with subsections
('accordion-button-00400', 'Contracts', 5, 'epcm', NULL, 5),
('accordion-button-00425', 'Pre-award', 501, 'epcm', 'accordion-button-00400', 501),
('accordion-button-00435', 'Post-award', 502, 'epcm', 'accordion-button-00400', 502),

-- Design section with engineering subsections
('accordion-button-00800', 'Design', 6, 'epcm', NULL, 6),
('accordion-button-00825', 'Architectural', 601, 'epcm', 'accordion-button-00800', 601),
('accordion-button-00835', 'Chemical engineering', 602, 'epcm', 'accordion-button-00800', 602),
('accordion-button-00850', 'Civil engineering', 603, 'epcm', 'accordion-button-00800', 603),
('accordion-button-00860', 'Electrical engineering', 604, 'epcm', 'accordion-button-00800', 604),
('accordion-button-00870', 'Mechanical engineering', 605, 'epcm', 'accordion-button-00800', 605),

-- Developer section with subsections
('accordion-button-00872', 'Developer', 872, 'epcm', NULL, 7),
('accordion-button-00872-developer', 'Developer', 87200, 'epcm', 'accordion-button-00872', 87200),
('accordion-button-00875-sales-subsection', 'Sales', 87202, 'epcm', 'accordion-button-00872', 87202),

-- Directors section with subsections
('accordion-button-00875', 'Directors', 7, 'epcm', NULL, 8),
('accordion-button-00880', 'Board of Directors', 701, 'epcm', 'accordion-button-00875', 701),
('accordion-button-00882', 'Director: Construction', 702, 'epcm', 'accordion-button-00875', 702),
('accordion-button-00883', 'Director: Contracts', 703, 'epcm', 'accordion-button-00875', 703),
('accordion-button-00884', 'Director: Engineering', 704, 'epcm', 'accordion-button-00875', 704),
('accordion-button-00884-1', 'Director: Finance', 705, 'epcm', 'accordion-button-00875', 705),
('accordion-button-00885', 'Director: HSE', 706, 'epcm', 'accordion-button-00875', 706),
('accordion-button-00886', 'Director: Logistics', 707, 'epcm', 'accordion-button-00875', 707),
('accordion-button-00888', 'Director: Procurement', 708, 'epcm', 'accordion-button-00875', 708),
('accordion-button-00890', 'Director: Projects', 709, 'epcm', 'accordion-button-00875', 709),
('accordion-button-00895', 'Director: Project', 710, 'epcm', 'accordion-button-00875', 710),

-- Document control section
('accordion-button-00900', 'Document control', 8, 'epcm', NULL, 9)

ON CONFLICT (section_key) DO UPDATE SET
    title = EXCLUDED.title,
    option_id = EXCLUDED.option_id,
    sector = EXCLUDED.sector,
    parent_section_key = EXCLUDED.parent_section_key,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();

-- =====================================================
-- 5. MAP EPCM SECTIONS TO EPCM ORGANIZATION
-- =====================================================

DO $$
DECLARE
    epcm_org_id UUID;
    section_record RECORD;
    epcm_org_name TEXT;
    sections_mapped INTEGER := 0;
BEGIN
    RAISE NOTICE 'Mapping EPCM accordion sections to EPCM organization...';
    
    -- Find EPCM organization
    SELECT id, name INTO epcm_org_id, epcm_org_name
    FROM organizations 
    WHERE name ILIKE '%epcm%' 
    LIMIT 1;
    
    IF epcm_org_id IS NULL THEN
        RAISE EXCEPTION 'EPCM organization not found. Please ensure "Organisations - EPCM" exists.';
    END IF;
    
    RAISE NOTICE 'Using EPCM organization: % (ID: %)', epcm_org_name, epcm_org_id;
    
    -- Map all EPCM-allowed sections to EPCM organization
    FOR section_record IN 
        SELECT section_key, title, sector
        FROM accordion_sections 
        WHERE is_active = true
        AND (sector = 'epcm' OR sector = 'global') -- EPCM gets global + epcm sections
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
        RAISE NOTICE 'Mapped section: % (%) - Sector: %', 
            section_record.title, 
            section_record.section_key, 
            section_record.sector;
    END LOOP;
    
    RAISE NOTICE 'Successfully mapped % sections to EPCM organization', sections_mapped;
END $$;

-- =====================================================
-- 6. CREATE EPCM ACCORDION VIEW
-- =====================================================

CREATE OR REPLACE VIEW epcm_accordion_structure AS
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
    END as section_type
FROM accordion_sections s
JOIN section_organization_mapping som ON s.section_key = som.section_key
JOIN organizations org ON som.organization_id = org.id
WHERE s.is_active = true 
  AND som.is_visible = true
  AND org.name ILIKE '%epcm%'
ORDER BY 
    CASE WHEN s.parent_section_key IS NULL THEN s.display_order ELSE 999999 END,
    s.parent_section_key NULLS FIRST,
    s.display_order;

-- =====================================================
-- 7. COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ EPCM accordion structure created from sectionMappings!';
    RAISE NOTICE '📋 Sections match exactly what was defined in the configuration';
    RAISE NOTICE '🎯 Only EPCM-allowed sections (global + epcm sectors) are mapped';
    RAISE NOTICE '🔗 Hierarchical structure with main sections and subsections preserved';
    RAISE NOTICE '👁️ View "epcm_accordion_structure" available for UI queries';
    RAISE NOTICE '🚀 EPCM accordion buttons should now appear exactly as configured';
END $$;

-- =====================================================
-- 8. VERIFICATION QUERIES
-- =====================================================

-- Show EPCM accordion structure
SELECT 
    section_key,
    title,
    sector,
    section_type,
    CASE 
        WHEN parent_section_key IS NOT NULL 
        THEN '  └─ ' || title 
        ELSE title 
    END as display_title
FROM epcm_accordion_structure
ORDER BY display_order;

-- Count sections by sector for EPCM
SELECT 
    sector,
    COUNT(*) as section_count
FROM epcm_accordion_structure
GROUP BY sector
ORDER BY sector;

-- Show main sections vs subsections
SELECT 
    section_type,
    COUNT(*) as count
FROM epcm_accordion_structure
GROUP BY section_type;
