-- =====================================================
-- Corrected Dynamic Accordion System - Based on Actual Schema
-- =====================================================

-- Based on schema analysis:
-- organizations table has: id, name, sector_id, is_active, is_template, created_at, updated_at
-- pages table has: page_id, page_prefix, page_name, page_slug, sector_id, organization_id (actual org UUID), organisation_name, sector_name, created_at, updated_at, display_order, parent_page_id, organisation_id (sector UUID - DEPRECATED), sector_uuid (NEW clear sector reference)
-- 
-- NOTE: Run safe-sector-column-addition.sql first to add the sector_uuid column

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
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE, -- Uses existing organizations.id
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
    page_id UUID NOT NULL REFERENCES pages(page_id) ON DELETE CASCADE, -- Uses existing pages.page_id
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
    page_id UUID NOT NULL REFERENCES pages(page_id) ON DELETE CASCADE, -- Uses existing pages.page_id
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    project_id UUID, -- Optional filtering
    phase_id UUID,   -- Optional filtering
    display_order INTEGER NOT NULL DEFAULT 0,
    is_subsection BOOLEAN DEFAULT false,
    parent_page_id UUID REFERENCES pages(page_id), -- Uses existing pages.page_id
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
-- 7. Add template columns to existing organizations table
-- =====================================================

-- Add template-related columns to existing organizations table
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS template_category VARCHAR(100);
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS template_description TEXT;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS parent_template_id UUID REFERENCES organizations(id);

-- Add template tracking to existing pages table
ALTER TABLE pages ADD COLUMN IF NOT EXISTS page_type VARCHAR(50) DEFAULT 'organization_specific';
ALTER TABLE pages ADD COLUMN IF NOT EXISTS source_template_org_id UUID REFERENCES organizations(id);
ALTER TABLE pages ADD COLUMN IF NOT EXISTS is_template_derived BOOLEAN DEFAULT false;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS template_category VARCHAR(100);

-- =====================================================
-- 8. INDEXES for Performance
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
-- 9. TRIGGERS for Updated_at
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
CREATE TRIGGER update_sections_updated_at BEFORE UPDATE ON sections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_section_organization_mapping_updated_at BEFORE UPDATE ON section_organization_mapping FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_page_organization_mapping_updated_at BEFORE UPDATE ON page_organization_mapping FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_section_page_organization_mapping_updated_at BEFORE UPDATE ON section_page_organization_mapping FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_phases_updated_at BEFORE UPDATE ON phases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 10. INSERT CORE SECTIONS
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
-- 11. CONFIGURE EXISTING ORGANIZATIONS AS TEMPLATES
-- =====================================================

DO $$
DECLARE
    org_record RECORD;
    template_category TEXT;
    template_description TEXT;
BEGIN
    RAISE NOTICE 'Configuring existing organizations as templates...';
    
    -- Loop through all existing organizations and configure as templates
    FOR org_record IN 
        SELECT id, name 
        FROM organizations 
        WHERE is_active = true
        ORDER BY name
    LOOP
        -- Determine template category based on organization name
        CASE 
            WHEN org_record.name ILIKE '%legal%' OR org_record.name ILIKE '%judicial%' THEN
                template_category := 'LEGAL';
                template_description := 'Legal services template with contract management, compliance, and legal documentation';
                
            WHEN org_record.name ILIKE '%construction%' OR org_record.name ILIKE '%contractors%' THEN
                template_category := 'CONSTRUCTION';
                template_description := 'Construction management template with project planning, resource management, and site operations';
                
            WHEN org_record.name ILIKE '%epc%' AND NOT org_record.name ILIKE '%epcm%' THEN
                template_category := 'EPC';
                template_description := 'Engineering, Procurement, Construction template for turnkey project delivery';
                
            WHEN org_record.name ILIKE '%epcm%' THEN
                template_category := 'EPCM';
                template_description := 'Engineering, Procurement, Construction Management template with full project lifecycle support';
                
            ELSE
                template_category := 'GENERAL';
                template_description := 'General organizational template for standard business operations';
        END CASE;
        
        -- Mark organization as template
        UPDATE organizations 
        SET 
            is_template = true,
            template_category = template_category,
            template_description = template_description
        WHERE id = org_record.id;
        
        -- Mark pages belonging to this organization as template sources
        UPDATE pages 
        SET 
            page_type = CASE 
                WHEN page_slug LIKE '%home%' OR page_slug LIKE '%information-technology%' OR page_slug LIKE '%settings%' 
                THEN 'shared_static'
                ELSE 'organization_specific'
            END,
            source_template_org_id = org_record.id,
            is_template_derived = false, -- These are the original template pages
            template_category = template_category
        WHERE organization_id = org_record.id;
        
        RAISE NOTICE 'Configured % as % template', org_record.name, template_category;
    END LOOP;
    
    RAISE NOTICE 'All existing organizations configured as templates';
END $$;

-- =====================================================
-- 12. POPULATE EXISTING PAGE-ORGANIZATION MAPPINGS
-- =====================================================

DO $$
DECLARE
    page_record RECORD;
BEGIN
    RAISE NOTICE 'Creating page-organization mappings from existing data...';
    
    -- Create mappings for all existing pages
    FOR page_record IN 
        SELECT page_id, organization_id, display_order, page_name, page_slug
        FROM pages 
        WHERE organization_id IS NOT NULL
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
            page_record.organization_id,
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
    
    RAISE NOTICE 'Page-organization mappings created';
END $$;

-- =====================================================
-- 13. CREATE ACCORDION STRUCTURE VIEW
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
    p.page_type,
    p.template_category,
    p.is_template_derived,
    p.source_template_org_id,
    spom.display_order as page_display_order,
    spom.is_subsection,
    spom.parent_page_id,
    spom.is_visible as page_visible,
    pom.is_customized,
    org.name as organization_name,
    org.is_template,
    org.parent_template_id,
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
  AND (pom.is_visible = true OR pom.is_visible IS NULL)
  AND (p.page_id IS NULL OR p.page_id IS NOT NULL); -- Include sections even without pages

-- =====================================================
-- 14. COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE 'Dynamic accordion system setup complete!';
    RAISE NOTICE 'Run verification queries to check the setup.';
END $$;

-- =====================================================
-- 15. VERIFICATION QUERIES (Run these separately to verify setup)
-- =====================================================

-- Show configured templates
-- SELECT 
--     name as organization_name,
--     template_category,
--     is_template,
--     (SELECT COUNT(*) FROM pages WHERE organization_id = organizations.id) as page_count
-- FROM organizations 
-- WHERE is_template = true
-- ORDER BY template_category, name;

-- Show EPCM organization setup
-- SELECT 
--     name as organization_name,
--     template_category,
--     (SELECT COUNT(*) FROM pages WHERE organization_id = organizations.id) as page_count,
--     (SELECT COUNT(*) FROM page_organization_mapping WHERE organization_id = organizations.id) as mapping_count
-- FROM organizations 
-- WHERE name LIKE '%EPCM%';
