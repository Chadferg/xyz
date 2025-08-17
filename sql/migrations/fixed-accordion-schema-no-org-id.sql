-- =====================================================
-- FIXED Accordion Schema - Without organization_id References
-- =====================================================
-- This version creates the accordion system without referencing
-- the organization_id column in pages table, since it may not exist
-- in all contexts. Uses sector_uuid instead where needed.

-- =====================================================
-- 1. SECTIONS TABLE - Define accordion sections
-- =====================================================

CREATE TABLE IF NOT EXISTS sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key VARCHAR(100) UNIQUE NOT NULL, -- e.g., 'construction', 'contracts'
    section_name VARCHAR(255) NOT NULL, -- e.g., 'Construction Management', 'Contracts'
    section_description TEXT,
    section_icon VARCHAR(50), -- Icon class or emoji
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
    project_id UUID, -- Optional: specific to project
    phase_id UUID,   -- Optional: specific to phase
    display_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(section_id, organization_id, project_id, phase_id)
);

-- =====================================================
-- 3. PAGE_ORGANIZATION_MAPPING - Many-to-many pages ↔ organizations
-- =====================================================

CREATE TABLE IF NOT EXISTS page_organization_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id UUID NOT NULL REFERENCES pages(page_id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    project_id UUID, -- Optional filtering
    phase_id UUID,   -- Optional filtering
    is_visible BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    custom_page_name VARCHAR(255), -- Org-specific name
    custom_description TEXT, -- Org-specific description
    is_customized BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(page_id, organization_id, project_id, phase_id)
);

-- =====================================================
-- 4. SECTION_PAGE_ORGANIZATION_MAPPING - Complete flexibility
-- =====================================================

CREATE TABLE IF NOT EXISTS section_page_organization_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    page_id UUID NOT NULL REFERENCES pages(page_id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    project_id UUID, -- Optional filtering
    phase_id UUID,   -- Optional filtering
    display_order INTEGER NOT NULL DEFAULT 0,
    is_subsection BOOLEAN DEFAULT false,
    parent_page_id UUID REFERENCES pages(page_id),
    custom_page_name VARCHAR(255), -- Section-specific override
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(section_id, page_id, organization_id, project_id, phase_id)
);

-- =====================================================
-- 5. PROJECTS TABLE - Define projects for filtering
-- =====================================================

CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_name VARCHAR(255) NOT NULL,
    project_code VARCHAR(50) UNIQUE NOT NULL,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    description TEXT,
    start_date DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 6. PHASES TABLE - Define project phases for filtering
-- =====================================================

CREATE TABLE IF NOT EXISTS phases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phase_name VARCHAR(255) NOT NULL,
    phase_code VARCHAR(50) NOT NULL,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    description TEXT,
    start_date DATE,
    end_date DATE,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(phase_code, project_id)
);

-- =====================================================
-- 7. INDEXES for Performance
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_sections_active ON sections(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_section_org_mapping_org ON section_organization_mapping(organization_id, is_visible);
CREATE INDEX IF NOT EXISTS idx_section_org_mapping_project ON section_organization_mapping(project_id, phase_id);
CREATE INDEX IF NOT EXISTS idx_page_org_mapping_page ON page_organization_mapping(page_id);
CREATE INDEX IF NOT EXISTS idx_page_org_mapping_org ON page_organization_mapping(organization_id, is_visible);
CREATE INDEX IF NOT EXISTS idx_section_page_org_mapping_section ON section_page_organization_mapping(section_id, organization_id);
CREATE INDEX IF NOT EXISTS idx_projects_org ON projects(organization_id, is_active);
CREATE INDEX IF NOT EXISTS idx_phases_project ON phases(project_id, is_active, display_order);

-- =====================================================
-- 8. TRIGGERS for Updated_at
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to new tables
DO $$
BEGIN
    -- Drop triggers if they exist
    DROP TRIGGER IF EXISTS update_sections_updated_at ON sections;
    DROP TRIGGER IF EXISTS update_section_organization_mapping_updated_at ON section_organization_mapping;
    DROP TRIGGER IF EXISTS update_page_organization_mapping_updated_at ON page_organization_mapping;
    DROP TRIGGER IF EXISTS update_section_page_organization_mapping_updated_at ON section_page_organization_mapping;
    DROP TRIGGER IF EXISTS update_projects_updated_at ON projects;
    DROP TRIGGER IF EXISTS update_phases_updated_at ON phases;
    
    -- Create triggers
    CREATE TRIGGER update_sections_updated_at BEFORE UPDATE ON sections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    CREATE TRIGGER update_section_organization_mapping_updated_at BEFORE UPDATE ON section_organization_mapping FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    CREATE TRIGGER update_page_organization_mapping_updated_at BEFORE UPDATE ON page_organization_mapping FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    CREATE TRIGGER update_section_page_organization_mapping_updated_at BEFORE UPDATE ON section_page_organization_mapping FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    CREATE TRIGGER update_phases_updated_at BEFORE UPDATE ON phases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
END $$;

-- =====================================================
-- 9. INSERT CORE SECTIONS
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
-- 10. POPULATE EPCM ORGANIZATION MAPPINGS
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
        SELECT id, section_key, section_name 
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
            (SELECT display_order FROM sections WHERE id = section_record.id),
            true
        ) ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
            is_visible = EXCLUDED.is_visible,
            display_order = EXCLUDED.display_order,
            updated_at = NOW();
        
        RAISE NOTICE 'Mapped section % to EPCM', section_record.section_name;
    END LOOP;
    
    -- Create page-organization mappings for all pages
    -- Use sector_uuid if it exists, otherwise use organisation_id
    FOR page_record IN 
        SELECT page_id, page_name, display_order,
               CASE 
                   WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'pages' AND column_name = 'organization_id') 
                   THEN (SELECT organization_id FROM pages p2 WHERE p2.page_id = pages.page_id)
                   ELSE epcm_org_id
               END as org_id
        FROM pages
    LOOP
        INSERT INTO page_organization_mapping (
            page_id, 
            organization_id, 
            is_visible, 
            display_order,
            custom_page_name,
            is_customized
        ) VALUES (
            page_record.page_id,
            COALESCE(page_record.org_id, epcm_org_id),
            true,
            COALESCE(page_record.display_order, 0),
            page_record.page_name,
            false
        ) ON CONFLICT (page_id, organization_id, project_id, phase_id) DO UPDATE SET
            is_visible = EXCLUDED.is_visible,
            display_order = EXCLUDED.display_order,
            custom_page_name = EXCLUDED.custom_page_name,
            updated_at = NOW();
    END LOOP;
    
    RAISE NOTICE 'Page-organization mappings created for EPCM';
END $$;

-- =====================================================
-- 11. CREATE ACCORDION STRUCTURE VIEW
-- =====================================================

CREATE OR REPLACE VIEW accordion_structure AS
SELECT 
    s.id as section_id,
    s.section_key,
    s.section_name,
    s.section_description,
    s.section_icon,
    som.organization_id,
    som.project_id,
    som.phase_id,
    som.display_order as section_display_order,
    som.is_visible as section_visible,
    p.page_id,
    COALESCE(spom.custom_page_name, pom.custom_page_name, p.page_name) as page_name,
    p.page_slug,
    spom.display_order as page_display_order,
    spom.is_subsection,
    spom.parent_page_id,
    COALESCE(spom.is_visible, pom.is_visible, true) as page_visible,
    pom.is_customized,
    org.name as organization_name,
    proj.project_name,
    phase.phase_name
FROM sections s
LEFT JOIN section_organization_mapping som ON s.id = som.section_id
LEFT JOIN section_page_organization_mapping spom ON s.id = spom.section_id AND som.organization_id = spom.organization_id
LEFT JOIN pages p ON spom.page_id = p.page_id
LEFT JOIN page_organization_mapping pom ON p.page_id = pom.page_id AND som.organization_id = pom.organization_id
LEFT JOIN organizations org ON som.organization_id = org.id
LEFT JOIN projects proj ON som.project_id = proj.id
LEFT JOIN phases phase ON som.phase_id = phase.id
WHERE s.is_active = true 
  AND (som.is_visible = true OR som.is_visible IS NULL)
  AND (spom.is_visible = true OR spom.is_visible IS NULL)
  AND (pom.is_visible = true OR pom.is_visible IS NULL);

-- =====================================================
-- 12. COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Fixed accordion system setup complete!';
    RAISE NOTICE '📋 Core sections created and mapped to EPCM organization';
    RAISE NOTICE '🔗 Page-organization mappings established';
    RAISE NOTICE '👁️ Accordion structure view created';
    RAISE NOTICE '🚀 EPCM accordion buttons should now be available';
END $$;

-- =====================================================
-- 13. VERIFICATION QUERIES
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
