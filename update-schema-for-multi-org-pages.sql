-- =====================================================
-- Update Schema for Multi-Organization Page Support
-- =====================================================

-- 1. Remove organization_id from pages table (if it exists)
-- This allows pages to be organization-agnostic
ALTER TABLE pages DROP COLUMN IF EXISTS organization_id;

-- 2. Create PAGE_ORGANIZATION_MAPPING table for many-to-many relationship
CREATE TABLE IF NOT EXISTS page_organization_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    phase_id UUID REFERENCES phases(id) ON DELETE CASCADE,
    is_visible BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    custom_page_name VARCHAR(255), -- Allow organization-specific page names
    custom_description TEXT, -- Allow organization-specific descriptions
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(page_id, organization_id, project_id, phase_id)
);

-- 3. Update SECTION_PAGES to remove direct organization dependency
-- Pages are now linked to sections through the mapping tables
ALTER TABLE section_pages DROP COLUMN IF EXISTS organization_id;
ALTER TABLE section_pages DROP COLUMN IF EXISTS project_id;
ALTER TABLE section_pages DROP COLUMN IF EXISTS phase_id;

-- 4. Create SECTION_PAGE_ORGANIZATION_MAPPING for complete flexibility
-- This allows the same page to appear in different sections for different organizations
CREATE TABLE IF NOT EXISTS section_page_organization_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    page_id UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    phase_id UUID REFERENCES phases(id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL DEFAULT 0,
    is_subsection BOOLEAN DEFAULT false,
    parent_page_id UUID REFERENCES pages(id),
    custom_page_name VARCHAR(255), -- Organization-specific page name override
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(section_id, page_id, organization_id, project_id, phase_id)
);

-- 5. Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_page_org_mapping_page ON page_organization_mapping(page_id);
CREATE INDEX IF NOT EXISTS idx_page_org_mapping_org ON page_organization_mapping(organization_id, is_visible);
CREATE INDEX IF NOT EXISTS idx_page_org_mapping_project ON page_organization_mapping(project_id, phase_id);
CREATE INDEX IF NOT EXISTS idx_section_page_org_mapping_section ON section_page_organization_mapping(section_id, organization_id);
CREATE INDEX IF NOT EXISTS idx_section_page_org_mapping_page ON section_page_organization_mapping(page_id, organization_id);

-- 6. Add triggers for updated_at
CREATE TRIGGER update_page_organization_mapping_updated_at 
    BEFORE UPDATE ON page_organization_mapping 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_section_page_organization_mapping_updated_at 
    BEFORE UPDATE ON section_page_organization_mapping 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 7. Update the accordion_structure view to use new schema
DROP VIEW IF EXISTS accordion_structure;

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
    p.id as page_id,
    COALESCE(spom.custom_page_name, pom.custom_page_name, p.page_name) as page_name,
    p.page_slug,
    spom.display_order as page_display_order,
    spom.is_subsection,
    spom.parent_page_id,
    spom.is_visible as page_visible,
    org.name as organization_name,
    proj.project_name,
    phase.phase_name
FROM sections s
LEFT JOIN section_organization_mapping som ON s.id = som.section_id
LEFT JOIN section_page_organization_mapping spom ON s.id = spom.section_id AND som.organization_id = spom.organization_id
LEFT JOIN pages p ON spom.page_id = p.id
LEFT JOIN page_organization_mapping pom ON p.id = pom.page_id AND som.organization_id = pom.organization_id
LEFT JOIN organizations org ON som.organization_id = org.id
LEFT JOIN projects proj ON som.project_id = proj.id
LEFT JOIN phases phase ON som.phase_id = phase.id
WHERE s.is_active = true 
  AND (som.is_visible = true OR som.is_visible IS NULL)
  AND (spom.is_visible = true OR spom.is_visible IS NULL)
  AND (pom.is_visible = true OR pom.is_visible IS NULL)
  AND (p.is_active = true OR p.is_active IS NULL);

-- 8. Create helper view for page availability across organizations
CREATE OR REPLACE VIEW page_organization_availability AS
SELECT 
    p.id as page_id,
    p.page_name,
    p.page_slug,
    p.is_active,
    pom.organization_id,
    org.name as organization_name,
    pom.project_id,
    proj.project_name,
    pom.phase_id,
    phase.phase_name,
    pom.is_visible,
    pom.custom_page_name,
    pom.display_order,
    COUNT(*) OVER (PARTITION BY p.id) as total_organizations
FROM pages p
LEFT JOIN page_organization_mapping pom ON p.id = pom.page_id
LEFT JOIN organizations org ON pom.organization_id = org.id
LEFT JOIN projects proj ON pom.project_id = proj.id
LEFT JOIN phases phase ON pom.phase_id = phase.id
WHERE p.is_active = true
  AND (pom.is_visible = true OR pom.is_visible IS NULL);

-- =====================================================
-- Migration Script: Move existing data to new structure
-- =====================================================

-- Migrate existing pages with organization_id to page_organization_mapping
-- (This will only run if the old column exists and has data)
DO $$
DECLARE
    page_record RECORD;
BEGIN
    -- Check if organization_id column exists in pages table
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'pages' AND column_name = 'organization_id'
    ) THEN
        RAISE NOTICE 'Migrating existing page-organization relationships...';
        
        -- Insert existing relationships into page_organization_mapping
        INSERT INTO page_organization_mapping (page_id, organization_id, is_visible, display_order)
        SELECT 
            id as page_id,
            organization_id,
            true as is_visible,
            COALESCE(display_order, 0) as display_order
        FROM pages 
        WHERE organization_id IS NOT NULL
        ON CONFLICT (page_id, organization_id, project_id, phase_id) DO NOTHING;
        
        RAISE NOTICE 'Migration completed. Existing page-organization relationships preserved.';
    ELSE
        RAISE NOTICE 'No organization_id column found in pages table. No migration needed.';
    END IF;
END $$;

-- =====================================================
-- Sample Data: Demonstrate multi-organization pages
-- =====================================================

-- Example: Make some pages available to multiple organizations
-- Let's say "Home" and "Information Technology" pages should be available to all organizations

DO $$
DECLARE
    home_page_id UUID;
    it_page_id UUID;
    org_record RECORD;
BEGIN
    -- Find a home page
    SELECT id INTO home_page_id FROM pages WHERE page_slug LIKE '%home%' LIMIT 1;
    
    -- Find an IT page  
    SELECT id INTO it_page_id FROM pages WHERE page_slug LIKE '%information-technology%' LIMIT 1;
    
    IF home_page_id IS NOT NULL THEN
        -- Make home page available to all organizations
        FOR org_record IN SELECT id, name FROM organizations WHERE is_active = true LOOP
            INSERT INTO page_organization_mapping (page_id, organization_id, is_visible, display_order)
            VALUES (home_page_id, org_record.id, true, 1)
            ON CONFLICT (page_id, organization_id, project_id, phase_id) DO UPDATE SET
                is_visible = EXCLUDED.is_visible,
                display_order = EXCLUDED.display_order,
                updated_at = NOW();
        END LOOP;
        RAISE NOTICE 'Home page made available to all organizations';
    END IF;
    
    IF it_page_id IS NOT NULL THEN
        -- Make IT page available to all organizations
        FOR org_record IN SELECT id, name FROM organizations WHERE is_active = true LOOP
            INSERT INTO page_organization_mapping (page_id, organization_id, is_visible, display_order)
            VALUES (it_page_id, org_record.id, true, 9)
            ON CONFLICT (page_id, organization_id, project_id, phase_id) DO UPDATE SET
                is_visible = EXCLUDED.is_visible,
                display_order = EXCLUDED.display_order,
                updated_at = NOW();
        END LOOP;
        RAISE NOTICE 'IT page made available to all organizations';
    END IF;
END $$;

-- =====================================================
-- Comments
-- =====================================================

COMMENT ON TABLE page_organization_mapping IS 'Many-to-many mapping between pages and organizations, allowing pages to be shared across organizations';
COMMENT ON TABLE section_page_organization_mapping IS 'Maps pages to sections for specific organizations, allowing the same page to appear in different sections for different organizations';
COMMENT ON VIEW page_organization_availability IS 'Shows which pages are available to which organizations with customization options';

-- =====================================================
-- Verification Queries
-- =====================================================

-- Show pages that are available to multiple organizations
SELECT 
    page_name,
    page_slug,
    total_organizations,
    STRING_AGG(organization_name, ', ') as available_organizations
FROM page_organization_availability
WHERE total_organizations > 1
GROUP BY page_id, page_name, page_slug, total_organizations
ORDER BY total_organizations DESC;

-- Show organization-specific customizations
SELECT 
    organization_name,
    page_name,
    custom_page_name,
    CASE 
        WHEN custom_page_name IS NOT NULL THEN 'Customized'
        ELSE 'Default'
    END as customization_status
FROM page_organization_availability
WHERE organization_name IS NOT NULL
ORDER BY organization_name, page_name;
