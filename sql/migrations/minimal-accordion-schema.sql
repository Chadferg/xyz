-- =====================================================
-- MINIMAL Accordion Schema - No Pages organization_id References
-- =====================================================
-- This version creates the accordion system without any references
-- to organization_id in the pages table. Uses only existing columns.

-- =====================================================
-- 1. SECTIONS TABLE - Define accordion sections
-- =====================================================

CREATE TABLE IF NOT EXISTS sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key VARCHAR(100) UNIQUE NOT NULL,
    section_name VARCHAR(255) NOT NULL,
    section_description TEXT,
    section_icon VARCHAR(50),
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
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(section_id, organization_id)
);

-- =====================================================
-- 3. PAGE_ORGANIZATION_MAPPING - Many-to-many pages ↔ organizations
-- =====================================================

CREATE TABLE IF NOT EXISTS page_organization_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id UUID NOT NULL REFERENCES pages(page_id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    is_visible BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    custom_page_name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(page_id, organization_id)
);

-- =====================================================
-- 4. INDEXES for Performance
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_sections_active ON sections(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_section_org_mapping_org ON section_organization_mapping(organization_id, is_visible);
CREATE INDEX IF NOT EXISTS idx_page_org_mapping_page ON page_organization_mapping(page_id);
CREATE INDEX IF NOT EXISTS idx_page_org_mapping_org ON page_organization_mapping(organization_id, is_visible);

-- =====================================================
-- 5. INSERT CORE SECTIONS
-- =====================================================

INSERT INTO sections (section_key, section_name, section_description, section_icon, display_order) VALUES
('home', 'Home', 'Main dashboard and overview', '🏠', 1),
('administration', 'Administration', 'Administrative functions and settings', '⚙️', 2),
('commercial', 'Commercial', 'Commercial activities and contracts', '💼', 3),
('construction', 'Construction Management', 'Construction planning and execution', '🏗️', 4),
('contracts', 'Contracts', 'Contract management and documentation', '📋', 5),
('design', 'Design', 'Engineering design and technical documentation', '📐', 6),
('directors', 'Directors', 'Executive and director-level functions', '👔', 7),
('document-control', 'Document Control', 'Document management and version control', '📁', 8),
('information-technology', 'Information Technology', 'IT systems and technical settings', '💻', 9)
ON CONFLICT (section_key) DO UPDATE SET
    section_name = EXCLUDED.section_name,
    section_description = EXCLUDED.section_description,
    section_icon = EXCLUDED.section_icon,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();

-- =====================================================
-- 6. POPULATE EPCM ORGANIZATION MAPPINGS
-- =====================================================

DO $$
DECLARE
    epcm_org_id UUID;
    section_record RECORD;
    page_record RECORD;
    epcm_org_name TEXT;
BEGIN
    RAISE NOTICE 'Setting up EPCM organization mappings...';
    
    -- Find EPCM organization
    SELECT id, name INTO epcm_org_id, epcm_org_name
    FROM organizations 
    WHERE name ILIKE '%epcm%' 
    LIMIT 1;
    
    IF epcm_org_id IS NULL THEN
        -- If no EPCM, use first organization
        SELECT id, name INTO epcm_org_id, epcm_org_name
        FROM organizations 
        ORDER BY created_at ASC
        LIMIT 1;
    END IF;
    
    IF epcm_org_id IS NULL THEN
        RAISE EXCEPTION 'No organizations found in database';
    END IF;
    
    RAISE NOTICE 'Using organization: % (ID: %)', epcm_org_name, epcm_org_id;
    
    -- Map all sections to EPCM organization
    FOR section_record IN 
        SELECT id, section_key, section_name, display_order
        FROM sections 
        WHERE is_active = true
    LOOP
        INSERT INTO section_organization_mapping (
            section_id, 
            organization_id, 
            display_order, 
            is_visible
        ) VALUES (
            section_record.id,
            epcm_org_id,
            section_record.display_order,
            true
        ) ON CONFLICT (section_id, organization_id) DO UPDATE SET
            is_visible = EXCLUDED.is_visible,
            display_order = EXCLUDED.display_order,
            updated_at = NOW();
        
        RAISE NOTICE 'Mapped section % to EPCM', section_record.section_name;
    END LOOP;
    
    -- Create page-organization mappings for all pages
    -- Use only existing columns from pages table
    FOR page_record IN 
        SELECT page_id, page_name, display_order
        FROM pages
    LOOP
        INSERT INTO page_organization_mapping (
            page_id, 
            organization_id, 
            is_visible, 
            display_order,
            custom_page_name
        ) VALUES (
            page_record.page_id,
            epcm_org_id,
            true,
            COALESCE(page_record.display_order, 0),
            page_record.page_name
        ) ON CONFLICT (page_id, organization_id) DO UPDATE SET
            is_visible = EXCLUDED.is_visible,
            display_order = EXCLUDED.display_order,
            custom_page_name = EXCLUDED.custom_page_name,
            updated_at = NOW();
    END LOOP;
    
    RAISE NOTICE 'Page-organization mappings created for EPCM';
END $$;

-- =====================================================
-- 7. CREATE SIMPLE ACCORDION VIEW
-- =====================================================

CREATE OR REPLACE VIEW accordion_structure AS
SELECT 
    s.id as section_id,
    s.section_key,
    s.section_name,
    s.section_description,
    s.section_icon,
    som.organization_id,
    som.display_order as section_display_order,
    som.is_visible as section_visible,
    p.page_id,
    COALESCE(pom.custom_page_name, p.page_name) as page_name,
    p.page_slug,
    pom.display_order as page_display_order,
    pom.is_visible as page_visible,
    org.name as organization_name
FROM sections s
LEFT JOIN section_organization_mapping som ON s.id = som.section_id
LEFT JOIN page_organization_mapping pom ON som.organization_id = pom.organization_id
LEFT JOIN pages p ON pom.page_id = p.page_id
LEFT JOIN organizations org ON som.organization_id = org.id
WHERE s.is_active = true 
  AND (som.is_visible = true OR som.is_visible IS NULL)
  AND (pom.is_visible = true OR pom.is_visible IS NULL)
ORDER BY som.display_order, pom.display_order;

-- =====================================================
-- 8. COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Minimal accordion system setup complete!';
    RAISE NOTICE '📋 Core sections created and mapped to EPCM organization';
    RAISE NOTICE '🔗 Page-organization mappings established';
    RAISE NOTICE '👁️ Accordion structure view created';
    RAISE NOTICE '🚀 EPCM accordion buttons should now be available';
END $$;

-- =====================================================
-- 9. VERIFICATION QUERIES
-- =====================================================

-- Show sections mapped to organizations
SELECT 
    s.section_name,
    org.name as organization_name,
    som.is_visible,
    som.display_order
FROM sections s
JOIN section_organization_mapping som ON s.id = som.section_id
JOIN organizations org ON som.organization_id = org.id
ORDER BY som.display_order;

-- Show page counts per organization
SELECT 
    org.name as organization_name,
    COUNT(pom.page_id) as page_count
FROM organizations org
LEFT JOIN page_organization_mapping pom ON org.id = pom.organization_id
GROUP BY org.id, org.name
ORDER BY page_count DESC;

-- Show accordion structure sample
SELECT 
    section_name,
    organization_name,
    COUNT(page_id) as pages_in_section
FROM accordion_structure
GROUP BY section_id, section_name, organization_name, section_display_order
ORDER BY section_display_order;
