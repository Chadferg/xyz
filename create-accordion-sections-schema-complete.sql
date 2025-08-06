-- =====================================================
-- Dynamic Accordion System - Complete Schema
-- Works with existing table structures including projects and project_phases
-- =====================================================

-- 1. SECTIONS TABLE - Define accordion sections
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

-- 2. SECTION_ORGANIZATION_MAPPING - Which sections appear for which organizations
-- Now supports both project and phase filtering using existing tables
CREATE TABLE IF NOT EXISTS section_organization_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL, -- Optional: specific to project
    phase_id UUID REFERENCES project_phases(id) ON DELETE SET NULL, -- Optional: specific to phase
    display_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(section_id, organization_id, project_id, phase_id)
);

-- 3. SECTION_PAGES - Which pages belong to which sections
-- Using correct page_id reference from your pages table
CREATE TABLE IF NOT EXISTS section_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    page_id UUID NOT NULL REFERENCES pages(page_id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL DEFAULT 0,
    is_subsection BOOLEAN DEFAULT false, -- true for nested items
    parent_page_id UUID REFERENCES pages(page_id), -- for hierarchical structure
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(section_id, page_id)
);

-- =====================================================
-- INDEXES for Performance
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_sections_active ON sections(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_section_org_mapping_org ON section_organization_mapping(organization_id, is_visible);
CREATE INDEX IF NOT EXISTS idx_section_org_mapping_project ON section_organization_mapping(project_id);
CREATE INDEX IF NOT EXISTS idx_section_org_mapping_phase ON section_organization_mapping(phase_id);
CREATE INDEX IF NOT EXISTS idx_section_pages_section ON section_pages(section_id, display_order);

-- =====================================================
-- TRIGGERS for Updated_at
-- =====================================================

-- Function to update updated_at timestamp (may already exist)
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
CREATE TRIGGER update_section_pages_updated_at BEFORE UPDATE ON section_pages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SAMPLE DATA INSERTION
-- =====================================================

-- Insert core sections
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

-- Map sections to EPCM organization (if it exists)
INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
SELECT 
    s.id,
    o.id,
    s.display_order,
    true
FROM sections s
CROSS JOIN organizations o
WHERE o.name = 'Organisations - EPCM'
ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
    display_order = EXCLUDED.display_order,
    is_visible = EXCLUDED.is_visible,
    updated_at = NOW();

-- Insert sample project phases if they don't exist
INSERT INTO project_phases (name, description, phase_code, sort_order, is_active) VALUES
('Pre-Construction', 'Planning and preparation phase', 'PRE-CONST', 1, true),
('Construction', 'Active construction phase', 'CONST', 2, true),
('Commissioning', 'Testing and commissioning phase', 'COMM', 3, true),
('Operations', 'Operational phase', 'OPS', 4, true)
ON CONFLICT (phase_code) DO NOTHING;

-- Insert sample projects if they don't exist
INSERT INTO projects (name, project_type) VALUES
('Simandou Iron Ore Project', 'Mining'),
('Infrastructure Development', 'Infrastructure')
ON CONFLICT DO NOTHING;

-- =====================================================
-- COMPLETE VIEW for Easy Querying
-- =====================================================

-- View to get complete accordion structure for an organization
-- Now includes full project and project_phases support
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
    som.is_visible,
    p.page_id as page_id,
    p.page_name,
    p.page_slug,
    sp.display_order as page_display_order,
    sp.is_subsection,
    sp.parent_page_id,
    org.name as organization_name,
    proj.name as project_name,
    ph.name as phase_name
FROM sections s
LEFT JOIN section_organization_mapping som ON s.id = som.section_id
LEFT JOIN section_pages sp ON s.id = sp.section_id
LEFT JOIN pages p ON sp.page_id = p.page_id
LEFT JOIN organizations org ON som.organization_id = org.id
LEFT JOIN projects proj ON som.project_id = proj.id
LEFT JOIN project_phases ph ON som.phase_id = ph.id
WHERE s.is_active = true 
  AND (som.is_visible = true OR som.is_visible IS NULL)
  AND (ph.is_active = true OR ph.is_active IS NULL OR ph.id IS NULL);

-- =====================================================
-- HELPER VIEWS
-- =====================================================

-- View to get available projects for an organization
CREATE OR REPLACE VIEW organization_projects AS
SELECT DISTINCT
    som.organization_id,
    proj.id as project_id,
    proj.name as project_name,
    proj.project_type
FROM section_organization_mapping som
LEFT JOIN projects proj ON som.project_id = proj.id
WHERE proj.id IS NOT NULL;

-- View to get available phases for filtering
CREATE OR REPLACE VIEW available_phases AS
SELECT DISTINCT
    som.organization_id,
    som.project_id,
    ph.id as phase_id,
    ph.name as phase_name,
    ph.phase_code,
    ph.sort_order
FROM section_organization_mapping som
LEFT JOIN project_phases ph ON som.phase_id = ph.id
WHERE ph.id IS NOT NULL AND ph.is_active = true
ORDER BY ph.sort_order;

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON TABLE sections IS 'Defines accordion sections with metadata';
COMMENT ON TABLE section_organization_mapping IS 'Maps which sections appear for which organizations, projects, and phases';
COMMENT ON TABLE section_pages IS 'Maps pages to sections with display order';
COMMENT ON VIEW accordion_structure IS 'Complete view of accordion structure with all relationships including projects and phases';
COMMENT ON VIEW organization_projects IS 'Available projects for each organization';
COMMENT ON VIEW available_phases IS 'Available phases for filtering accordion sections';

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE 'Complete accordion schema created successfully!';
    RAISE NOTICE 'Tables created: sections, section_organization_mapping, section_pages';
    RAISE NOTICE 'Views created: accordion_structure, organization_projects, available_phases';
    RAISE NOTICE 'Sample data inserted for core sections, projects, and project phases';
    RAISE NOTICE 'Full project and phase filtering is now supported!';
    RAISE NOTICE '';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. The accordion will now load dynamic data from Supabase';
    RAISE NOTICE '2. You can filter sections by organization, project, and phase';
    RAISE NOTICE '3. Add more section-to-page mappings via section_pages table';
    RAISE NOTICE '4. Configure organization-specific sections via section_organization_mapping';
END $$;
