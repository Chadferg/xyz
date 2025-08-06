-- =====================================================
-- Dynamic Accordion System - Works with Existing Structure
-- Uses existing section_organization_mapping table structure
-- =====================================================

-- 1. SECTIONS TABLE - Define accordion sections (maps to section_key in existing table)
CREATE TABLE IF NOT EXISTS sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key VARCHAR(100) UNIQUE NOT NULL, -- This matches section_key in section_organization_mapping
    section_name VARCHAR(255) NOT NULL,
    section_description TEXT,
    section_icon VARCHAR(50),
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. SECTION_PAGES - Which pages belong to which sections
-- Using section_key to match existing structure
CREATE TABLE IF NOT EXISTS section_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key VARCHAR(100) NOT NULL, -- Matches section_key in sections table
    page_id UUID NOT NULL REFERENCES pages(page_id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL DEFAULT 0,
    is_subsection BOOLEAN DEFAULT false,
    parent_page_id UUID REFERENCES pages(page_id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(section_key, page_id)
);

-- =====================================================
-- INDEXES for Performance
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_sections_active ON sections(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_sections_key ON sections(section_key);
CREATE INDEX IF NOT EXISTS idx_section_pages_key ON section_pages(section_key, display_order);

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
CREATE TRIGGER update_section_pages_updated_at BEFORE UPDATE ON section_pages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SAMPLE DATA INSERTION
-- =====================================================

-- Insert core sections (using section_key that matches existing data pattern)
INSERT INTO sections (section_key, section_name, section_description, section_icon, display_order) VALUES
('accordion-button-00100', 'Home', 'Main dashboard and overview', '🏠', 1),
('accordion-button-00102', 'Administration', 'Administrative functions and settings', '⚙️', 2),
('accordion-button-00200', 'Commercial', 'Commercial activities and contracts', '💼', 3),
('accordion-button-00300', 'Construction', 'Construction planning and execution', '🏗️', 4),
('accordion-button-00400', 'Contracts', 'Contract management and documentation', '📋', 5),
('accordion-button-00800', 'Design', 'Engineering design and technical documentation', '📐', 6),
('accordion-button-00880', 'Directors', 'Executive and director-level functions', '👔', 7),
('accordion-button-00900', 'Document Control', 'Document management and version control', '📁', 8),
('accordion-button-02050', 'Information Technology', 'IT systems and technical settings', '💻', 9)
ON CONFLICT (section_key) DO UPDATE SET
    section_name = EXCLUDED.section_name,
    section_description = EXCLUDED.section_description,
    section_icon = EXCLUDED.section_icon,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();

-- =====================================================
-- VIEW for Easy Querying
-- =====================================================

-- View to get complete accordion structure using existing table structure
CREATE OR REPLACE VIEW accordion_structure AS
SELECT 
    s.id as section_id,
    s.section_key,
    s.section_name,
    s.section_description,
    s.section_icon,
    som.organization_id,
    NULL::UUID as project_id,  -- Placeholder for future use
    NULL::UUID as phase_id,    -- Placeholder for future use
    s.display_order as section_display_order,
    som.is_visible,
    p.page_id as page_id,
    p.page_name,
    p.page_slug,
    sp.display_order as page_display_order,
    sp.is_subsection,
    sp.parent_page_id,
    org.name as organization_name,
    NULL::VARCHAR as project_name,  -- Placeholder for future use
    NULL::VARCHAR as phase_name     -- Placeholder for future use
FROM sections s
LEFT JOIN section_organization_mapping som ON s.section_key = som.section_key
LEFT JOIN section_pages sp ON s.section_key = sp.section_key
LEFT JOIN pages p ON sp.page_id = p.page_id
LEFT JOIN organizations org ON som.organization_id = org.id
WHERE s.is_active = true 
  AND (som.is_visible = true OR som.is_visible IS NULL);

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON TABLE sections IS 'Defines accordion sections with metadata, linked by section_key';
COMMENT ON TABLE section_pages IS 'Maps pages to sections using section_key';
COMMENT ON VIEW accordion_structure IS 'Complete view of accordion structure using existing section_organization_mapping';

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE 'Accordion schema created successfully with existing structure!';
    RAISE NOTICE 'Tables created: sections, section_pages';
    RAISE NOTICE 'Using existing: section_organization_mapping';
    RAISE NOTICE 'View created: accordion_structure';
    RAISE NOTICE 'Sample data inserted for core sections';
    RAISE NOTICE 'Schema works with existing section_organization_mapping structure';
    RAISE NOTICE '';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. The accordion will now load dynamic data from Supabase';
    RAISE NOTICE '2. Organization filtering already works via existing section_organization_mapping';
    RAISE NOTICE '3. Add section-to-page mappings via section_pages table';
    RAISE NOTICE '4. Section keys match existing pattern: accordion-button-XXXXX';
END $$;
