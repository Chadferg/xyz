-- =====================================================
-- Refined Organization Page Strategy
-- =====================================================
-- This approach distinguishes between:
-- 1. SHARED STATIC PAGES: Infrastructure pages (Home, IT, Settings) - truly shared
-- 2. ORGANIZATION-SPECIFIC PAGES: Business pages with unique buttons/modals per org

-- =====================================================
-- 1. Add page_type to classify pages
-- =====================================================

-- Add page_type enum to distinguish page categories
DO $$ BEGIN
    CREATE TYPE page_type_enum AS ENUM ('shared_static', 'organization_specific', 'template');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Add page_type column to pages table
ALTER TABLE pages ADD COLUMN IF NOT EXISTS page_type page_type_enum DEFAULT 'organization_specific';
ALTER TABLE pages ADD COLUMN IF NOT EXISTS is_template BOOLEAN DEFAULT false;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS template_category VARCHAR(100);

-- =====================================================
-- 2. Create PAGE_TEMPLATES table for organization-specific pages
-- =====================================================

CREATE TABLE IF NOT EXISTS page_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_name VARCHAR(255) NOT NULL,
    template_category VARCHAR(100) NOT NULL, -- 'construction', 'contracts', 'administration', etc.
    base_page_slug VARCHAR(255) NOT NULL,
    page_name_template VARCHAR(255) NOT NULL, -- e.g., '{org_name} Construction Management'
    description_template TEXT,
    default_sections TEXT[], -- JSON array of default sections this page should appear in
    required_modals TEXT[], -- JSON array of modal types this page typically needs
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(template_name, template_category)
);

-- =====================================================
-- 3. Update page_organization_mapping for the refined approach
-- =====================================================

-- Add template tracking
ALTER TABLE page_organization_mapping ADD COLUMN IF NOT EXISTS template_id UUID REFERENCES page_templates(id);
ALTER TABLE page_organization_mapping ADD COLUMN IF NOT EXISTS is_customized BOOLEAN DEFAULT false;

-- =====================================================
-- 4. Create SHARED_STATIC_PAGES view
-- =====================================================

CREATE OR REPLACE VIEW shared_static_pages AS
SELECT 
    p.*,
    pom.organization_id,
    pom.custom_page_name,
    pom.custom_description,
    pom.is_visible,
    pom.display_order,
    org.name as organization_name
FROM pages p
JOIN page_organization_mapping pom ON p.id = pom.page_id
JOIN organizations org ON pom.organization_id = org.id
WHERE p.page_type = 'shared_static'
  AND p.is_active = true
  AND pom.is_visible = true;

-- =====================================================
-- 5. Classify existing pages
-- =====================================================

DO $$
BEGIN
    -- Mark infrastructure pages as shared_static
    UPDATE pages SET page_type = 'shared_static' 
    WHERE page_slug LIKE '%home%' 
       OR page_slug LIKE '%information-technology%'
       OR page_slug LIKE '%settings%'
       OR page_slug LIKE '%02050%'; -- IT pages
    
    -- Mark business pages as organization_specific
    UPDATE pages SET page_type = 'organization_specific'
    WHERE page_slug LIKE '%construction%'
       OR page_slug LIKE '%contracts%'
       OR page_slug LIKE '%administration%'
       OR page_slug LIKE '%commercial%'
       OR page_slug LIKE '%design%'
       OR page_slug LIKE '%director%'
       OR page_slug LIKE '%document-control%';
    
    RAISE NOTICE 'Pages classified by type';
END $$;

-- =====================================================
-- 6. Create page templates for common organization-specific pages
-- =====================================================

INSERT INTO page_templates (template_name, template_category, base_page_slug, page_name_template, description_template, default_sections, required_modals) VALUES
('Construction Management', 'construction', '00300-construction', '{org_name} Construction', 'Construction management and planning for {org_name}', '["construction"]', '["project-modal", "task-modal", "resource-modal"]'),
('Contracts Pre-Award', 'contracts', '00425-contracts-pre-award', '{org_name} Pre-Award Contracts', 'Pre-award contract management for {org_name}', '["contracts"]', '["contract-modal", "vendor-modal", "bid-modal"]'),
('Contracts Post-Award', 'contracts', '00435-contracts-post-award', '{org_name} Post-Award Contracts', 'Post-award contract management for {org_name}', '["contracts"]', '["contract-modal", "payment-modal", "variation-modal"]'),
('Administration', 'administration', '00102-administration', '{org_name} Administration', 'Administrative functions for {org_name}', '["administration"]', '["user-modal", "permission-modal", "audit-modal"]'),
('Commercial Management', 'commercial', '00200-commercial', '{org_name} Commercial', 'Commercial activities and management for {org_name}', '["commercial"]', '["deal-modal", "pricing-modal", "forecast-modal"]'),
('Document Control', 'document-control', '00900-document-control', '{org_name} Document Control', 'Document management and control for {org_name}', '["document-control"]', '["document-modal", "version-modal", "approval-modal"]')
ON CONFLICT (template_name, template_category) DO UPDATE SET
    page_name_template = EXCLUDED.page_name_template,
    description_template = EXCLUDED.description_template,
    default_sections = EXCLUDED.default_sections,
    required_modals = EXCLUDED.required_modals,
    updated_at = NOW();

-- =====================================================
-- 7. Function to create organization-specific pages from templates
-- =====================================================

CREATE OR REPLACE FUNCTION create_organization_pages_from_templates(
    target_organization_id UUID,
    organization_name TEXT
) RETURNS TABLE(
    page_id UUID,
    page_name TEXT,
    page_slug TEXT,
    template_used TEXT
) AS $$
DECLARE
    template_record RECORD;
    new_page_id UUID;
    custom_page_name TEXT;
    custom_description TEXT;
    custom_page_slug TEXT;
BEGIN
    -- Loop through all active templates
    FOR template_record IN 
        SELECT * FROM page_templates WHERE is_active = true
    LOOP
        -- Generate custom names by replacing {org_name} placeholder
        custom_page_name := REPLACE(template_record.page_name_template, '{org_name}', organization_name);
        custom_description := REPLACE(template_record.description_template, '{org_name}', organization_name);
        
        -- Generate unique page slug for this organization
        custom_page_slug := template_record.base_page_slug || '-' || LOWER(REPLACE(organization_name, ' ', '-'));
        
        -- Create the page
        INSERT INTO pages (page_name, page_slug, page_type, is_active, template_category)
        VALUES (custom_page_name, custom_page_slug, 'organization_specific', true, template_record.template_category)
        RETURNING id INTO new_page_id;
        
        -- Link page to organization
        INSERT INTO page_organization_mapping (
            page_id, 
            organization_id, 
            template_id, 
            is_visible, 
            display_order, 
            custom_page_name, 
            custom_description,
            is_customized
        ) VALUES (
            new_page_id,
            target_organization_id,
            template_record.id,
            true,
            1,
            custom_page_name,
            custom_description,
            false -- Not yet customized
        );
        
        -- Return the created page info
        page_id := new_page_id;
        page_name := custom_page_name;
        page_slug := custom_page_slug;
        template_used := template_record.template_name;
        RETURN NEXT;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 8. Setup shared static pages for all organizations
-- =====================================================

DO $$
DECLARE
    org_record RECORD;
    static_page_record RECORD;
BEGIN
    -- Get all shared static pages
    FOR static_page_record IN 
        SELECT * FROM pages WHERE page_type = 'shared_static' AND is_active = true
    LOOP
        -- Make available to all organizations
        FOR org_record IN 
            SELECT * FROM organizations WHERE is_active = true
        LOOP
            INSERT INTO page_organization_mapping (
                page_id, 
                organization_id, 
                is_visible, 
                display_order,
                is_customized
            ) VALUES (
                static_page_record.id,
                org_record.id,
                true,
                CASE 
                    WHEN static_page_record.page_slug LIKE '%home%' THEN 1
                    WHEN static_page_record.page_slug LIKE '%information-technology%' THEN 9
                    WHEN static_page_record.page_slug LIKE '%settings%' THEN 10
                    ELSE 5
                END,
                false
            ) ON CONFLICT (page_id, organization_id, project_id, phase_id) DO UPDATE SET
                is_visible = EXCLUDED.is_visible,
                display_order = EXCLUDED.display_order,
                updated_at = NOW();
        END LOOP;
    END LOOP;
    
    RAISE NOTICE 'Shared static pages configured for all organizations';
END $$;

-- =====================================================
-- 9. Create organization-specific pages for EPCM
-- =====================================================

DO $$
DECLARE
    epcm_org_id UUID;
    created_pages RECORD;
BEGIN
    -- Get EPCM organization
    SELECT id INTO epcm_org_id FROM organizations WHERE name = 'Organisations - EPCM';
    
    IF epcm_org_id IS NOT NULL THEN
        RAISE NOTICE 'Creating EPCM-specific pages from templates...';
        
        -- Create pages from templates
        FOR created_pages IN 
            SELECT * FROM create_organization_pages_from_templates(epcm_org_id, 'EPCM')
        LOOP
            RAISE NOTICE 'Created page: % (%) from template: %', 
                created_pages.page_name, 
                created_pages.page_slug, 
                created_pages.template_used;
        END LOOP;
    END IF;
END $$;

-- =====================================================
-- 10. Updated accordion_structure view for refined approach
-- =====================================================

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
    p.page_type,
    p.template_category,
    spom.display_order as page_display_order,
    spom.is_subsection,
    spom.parent_page_id,
    spom.is_visible as page_visible,
    pom.is_customized,
    pom.template_id,
    pt.template_name,
    org.name as organization_name,
    proj.project_name,
    phase.phase_name
FROM sections s
LEFT JOIN section_organization_mapping som ON s.id = som.section_id
LEFT JOIN section_page_organization_mapping spom ON s.id = spom.section_id AND som.organization_id = spom.organization_id
LEFT JOIN pages p ON spom.page_id = p.id
LEFT JOIN page_organization_mapping pom ON p.id = pom.page_id AND som.organization_id = pom.organization_id
LEFT JOIN page_templates pt ON pom.template_id = pt.id
LEFT JOIN organizations org ON som.organization_id = org.id
LEFT JOIN projects proj ON som.project_id = proj.id
LEFT JOIN phases phase ON som.phase_id = phase.id
WHERE s.is_active = true 
  AND (som.is_visible = true OR som.is_visible IS NULL)
  AND (spom.is_visible = true OR spom.is_visible IS NULL)
  AND (pom.is_visible = true OR pom.is_visible IS NULL)
  AND (p.is_active = true OR p.is_active IS NULL);

-- =====================================================
-- 11. Create management views
-- =====================================================

-- View to see page sharing strategy
CREATE OR REPLACE VIEW page_sharing_strategy AS
SELECT 
    p.page_name,
    p.page_slug,
    p.page_type,
    p.template_category,
    COUNT(DISTINCT pom.organization_id) as organization_count,
    STRING_AGG(DISTINCT org.name, ', ' ORDER BY org.name) as organizations,
    CASE 
        WHEN p.page_type = 'shared_static' THEN 'Fully Shared - Same content across orgs'
        WHEN p.page_type = 'organization_specific' THEN 'Org-Specific - Unique buttons/modals per org'
        WHEN p.page_type = 'template' THEN 'Template - Used to create org-specific pages'
        ELSE 'Unknown'
    END as sharing_strategy
FROM pages p
LEFT JOIN page_organization_mapping pom ON p.id = pom.page_id
LEFT JOIN organizations org ON pom.organization_id = org.id
WHERE p.is_active = true
GROUP BY p.id, p.page_name, p.page_slug, p.page_type, p.template_category
ORDER BY p.page_type, organization_count DESC;

-- View to see customization status
CREATE OR REPLACE VIEW organization_customization_status AS
SELECT 
    org.name as organization,
    p.page_name,
    p.page_type,
    pom.custom_page_name,
    pom.is_customized,
    pt.template_name,
    CASE 
        WHEN p.page_type = 'shared_static' THEN 'Static - No customization needed'
        WHEN p.page_type = 'organization_specific' AND pom.is_customized = false THEN 'Ready for customization'
        WHEN p.page_type = 'organization_specific' AND pom.is_customized = true THEN 'Customized'
        ELSE 'Unknown'
    END as customization_status
FROM organizations org
JOIN page_organization_mapping pom ON org.id = pom.organization_id
JOIN pages p ON pom.page_id = p.id
LEFT JOIN page_templates pt ON pom.template_id = pt.id
WHERE org.is_active = true AND p.is_active = true
ORDER BY org.name, p.page_type, p.page_name;

-- =====================================================
-- Comments and Documentation
-- =====================================================

COMMENT ON TYPE page_type_enum IS 'Classifies pages: shared_static (infrastructure), organization_specific (business logic), template (for creating org pages)';
COMMENT ON TABLE page_templates IS 'Templates for creating organization-specific pages with placeholders for customization';
COMMENT ON FUNCTION create_organization_pages_from_templates IS 'Creates organization-specific pages from templates with proper naming and linking';
COMMENT ON VIEW page_sharing_strategy IS 'Shows how pages are shared across organizations and their intended usage';
COMMENT ON VIEW organization_customization_status IS 'Shows customization status of pages for each organization';

-- =====================================================
-- Verification Queries
-- =====================================================

-- Show the refined page strategy
SELECT * FROM page_sharing_strategy;

-- Show customization opportunities
SELECT * FROM organization_customization_status 
WHERE customization_status = 'Ready for customization';

-- Show shared static pages (should be same across all orgs)
SELECT 
    page_name,
    organization_count,
    organizations 
FROM page_sharing_strategy 
WHERE page_type = 'shared_static';
