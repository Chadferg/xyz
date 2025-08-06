-- =====================================================
-- Dynamic Accordion System - Fixed Database Schema
-- Corrected to match existing table structures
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
-- Fixed: organizations.id exists, using correct reference
CREATE TABLE IF NOT EXISTS section_organization_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    project_id UUID, -- Optional: specific to project (no FK constraint for now)
    phase_id UUID,   -- Optional: specific to phase (no FK constraint for now)
    display_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(section_id, organization_id, project_id, phase_id)
);

-- 3. SECTION_PAGES - Which pages belong to which sections
-- Fixed: pages.page_id is the primary key, not pages.id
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

-- 4. PROJECTS TABLE - Define projects for filtering (optional, no FK constraints)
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

-- 5. PHASES TABLE - Define project phases for filtering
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

-- 6. USER_CONTEXT - Store user's current selection context
CREATE TABLE IF NOT EXISTS user_context (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- Reference to auth.users or your user table
    organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    phase_id UUID REFERENCES phases(id) ON DELETE SET NULL,
    last_accessed TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- =====================================================
-- INDEXES for Performance
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_sections_active ON sections(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_section_org_mapping_org ON section_organization_mapping(organization_id, is_visible);
CREATE INDEX IF NOT EXISTS idx_section_org_mapping_project ON section_organization_mapping(project_id, phase_id);
CREATE INDEX IF NOT EXISTS idx_section_pages_section ON section_pages(section_id, display_order);
CREATE INDEX IF NOT EXISTS idx_projects_org ON projects(organization_id, is_active);
CREATE INDEX IF NOT EXISTS idx_phases_project ON phases(project_id, is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_user_context_user ON user_context(user_id);

-- =====================================================
-- TRIGGERS for Updated_at
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to all tables
CREATE TRIGGER update_sections_updated_at BEFORE UPDATE ON sections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_section_organization_mapping_updated_at BEFORE UPDATE ON section_organization_mapping FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_section_pages_updated_at BEFORE UPDATE ON section_pages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_phases_updated_at BEFORE UPDATE ON phases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_context_updated_at BEFORE UPDATE ON user_context FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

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

-- Insert sample projects for EPCM organization
INSERT INTO projects (project_name, project_code, organization_id, description) 
SELECT 
    'Simandou Iron Ore Project', 
    'SIOP', 
    o.id, 
    'Main iron ore extraction and processing project'
FROM organizations o 
WHERE o.name = 'Organisations - EPCM'
ON CONFLICT (project_code) DO NOTHING;

INSERT INTO projects (project_name, project_code, organization_id, description) 
SELECT 
    'Infrastructure Development', 
    'INFRA', 
    o.id, 
    'Supporting infrastructure and facilities'
FROM organizations o 
WHERE o.name = 'Organisations - EPCM'
ON CONFLICT (project_code) DO NOTHING;

-- Insert sample phases
INSERT INTO phases (phase_name, phase_code, project_id, organization_id, description, display_order)
SELECT 
    'Pre-Construction', 
    'PRE-CONST', 
    p.id, 
    p.organization_id, 
    'Planning and preparation phase', 
    1
FROM projects p 
WHERE p.project_code = 'SIOP'
ON CONFLICT (phase_code, project_id) DO NOTHING;

INSERT INTO phases (phase_name, phase_code, project_id, organization_id, description, display_order)
SELECT 
    'Construction', 
    'CONST', 
    p.id, 
    p.organization_id, 
    'Active construction phase', 
    2
FROM projects p 
WHERE p.project_code = 'SIOP'
ON CONFLICT (phase_code, project_id) DO NOTHING;

INSERT INTO phases (phase_name, phase_code, project_id, organization_id, description, display_order)
SELECT 
    'Commissioning', 
    'COMM', 
    p.id, 
    p.organization_id, 
    'Testing and commissioning phase', 
    3
FROM projects p 
WHERE p.project_code = 'SIOP'
ON CONFLICT (phase_code, project_id) DO NOTHING;

INSERT INTO phases (phase_name, phase_code, project_id, organization_id, description, display_order)
SELECT 
    'Operations', 
    'OPS', 
    p.id, 
    p.organization_id, 
    'Operational phase', 
    4
FROM projects p 
WHERE p.project_code = 'SIOP'
ON CONFLICT (phase_code, project_id) DO NOTHING;

-- =====================================================
-- VIEWS for Easy Querying
-- =====================================================

-- View to get complete accordion structure for an organization
-- Fixed: Using page_id instead of p.id, and correct column names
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
    proj.project_name,
    phase.phase_name
FROM sections s
LEFT JOIN section_organization_mapping som ON s.id = som.section_id
LEFT JOIN section_pages sp ON s.id = sp.section_id
LEFT JOIN pages p ON sp.page_id = p.page_id
LEFT JOIN organizations org ON som.organization_id = org.id
LEFT JOIN projects proj ON som.project_id = proj.id
LEFT JOIN phases phase ON som.phase_id = phase.id
WHERE s.is_active = true 
  AND (som.is_visible = true OR som.is_visible IS NULL);

-- View to get user's current context
CREATE OR REPLACE VIEW user_current_context AS
SELECT 
    uc.user_id,
    uc.organization_id,
    uc.project_id,
    uc.phase_id,
    org.name as organization_name,
    proj.project_name,
    phase.phase_name,
    uc.last_accessed
FROM user_context uc
LEFT JOIN organizations org ON uc.organization_id = org.id
LEFT JOIN projects proj ON uc.project_id = proj.id
LEFT JOIN phases phase ON uc.phase_id = phase.id;

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON TABLE sections IS 'Defines accordion sections with metadata';
COMMENT ON TABLE section_organization_mapping IS 'Maps which sections appear for which organizations/projects/phases';
COMMENT ON TABLE section_pages IS 'Maps pages to sections with display order';
COMMENT ON TABLE projects IS 'Project definitions for filtering';
COMMENT ON TABLE phases IS 'Project phases for granular filtering';
COMMENT ON TABLE user_context IS 'Stores user selection context for personalization';

COMMENT ON VIEW accordion_structure IS 'Complete view of accordion structure with all relationships';
COMMENT ON VIEW user_current_context IS 'User context with readable names';
