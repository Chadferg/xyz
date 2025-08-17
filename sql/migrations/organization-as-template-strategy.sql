-- =====================================================
-- Organization-as-Template Strategy
-- =====================================================
-- This approach treats existing organizational structures (like EPCM) as templates
-- that can be used to create similar structures for new projects/organizations

-- =====================================================
-- 1. Enhanced schema to support organization templates
-- =====================================================

-- Add template capabilities to organizations table
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS is_template BOOLEAN DEFAULT false;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS template_category VARCHAR(100);
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS template_description TEXT;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS parent_template_id UUID REFERENCES organizations(id);

-- Add template tracking to pages
ALTER TABLE pages ADD COLUMN IF NOT EXISTS source_template_org_id UUID REFERENCES organizations(id);
ALTER TABLE pages ADD COLUMN IF NOT EXISTS is_template_derived BOOLEAN DEFAULT false;

-- =====================================================
-- 2. Mark EPCM as a template organization
-- =====================================================

DO $$
DECLARE
    epcm_org_id UUID;
BEGIN
    -- Get EPCM organization
    SELECT id INTO epcm_org_id FROM organizations WHERE name = 'Organisations - EPCM';
    
    IF epcm_org_id IS NOT NULL THEN
        -- Mark EPCM as a template
        UPDATE organizations 
        SET 
            is_template = true,
            template_category = 'EPCM',
            template_description = 'Engineering, Procurement, Construction Management template with full project lifecycle support'
        WHERE id = epcm_org_id;
        
        -- Mark all EPCM pages as template sources
        UPDATE pages 
        SET 
            page_type = CASE 
                WHEN page_slug LIKE '%home%' OR page_slug LIKE '%information-technology%' OR page_slug LIKE '%settings%' 
                THEN 'shared_static'
                ELSE 'organization_specific'
            END,
            source_template_org_id = epcm_org_id,
            is_template_derived = false -- These are the original template pages
        WHERE id IN (
            SELECT p.id 
            FROM pages p 
            JOIN page_organization_mapping pom ON p.id = pom.page_id 
            WHERE pom.organization_id = epcm_org_id
        );
        
        RAISE NOTICE 'EPCM marked as template organization with % pages', 
            (SELECT COUNT(*) FROM pages WHERE source_template_org_id = epcm_org_id);
    END IF;
END $$;

-- =====================================================
-- 3. Function to create organization from EPCM template
-- =====================================================

CREATE OR REPLACE FUNCTION create_organization_from_epcm_template(
    new_org_name TEXT,
    new_org_description TEXT DEFAULT NULL,
    project_specific BOOLEAN DEFAULT false
) RETURNS TABLE(
    organization_id UUID,
    organization_name TEXT,
    pages_created INTEGER,
    sections_created INTEGER
) AS $$
DECLARE
    epcm_template_id UUID;
    new_org_id UUID;
    template_page RECORD;
    template_section RECORD;
    new_page_id UUID;
    new_page_slug TEXT;
    new_page_name TEXT;
    pages_count INTEGER := 0;
    sections_count INTEGER := 0;
BEGIN
    -- Get EPCM template organization
    SELECT id INTO epcm_template_id 
    FROM organizations 
    WHERE name = 'Organisations - EPCM' AND is_template = true;
    
    IF epcm_template_id IS NULL THEN
        RAISE EXCEPTION 'EPCM template organization not found';
    END IF;
    
    -- Create new organization
    INSERT INTO organizations (
        name, 
        description, 
        is_active, 
        is_template, 
        parent_template_id,
        template_category
    ) VALUES (
        new_org_name,
        COALESCE(new_org_description, new_org_name || ' - Created from EPCM template'),
        true,
        false, -- This is not a template, it's derived from one
        epcm_template_id,
        'EPCM-derived'
    ) RETURNING id INTO new_org_id;
    
    -- Copy all EPCM sections to new organization
    FOR template_section IN 
        SELECT som.*, s.section_key, s.section_name
        FROM section_organization_mapping som
        JOIN sections s ON som.section_id = s.id
        WHERE som.organization_id = epcm_template_id
        AND som.is_visible = true
    LOOP
        INSERT INTO section_organization_mapping (
            section_id,
            organization_id,
            project_id,
            phase_id,
            display_order,
            is_visible
        ) VALUES (
            template_section.section_id,
            new_org_id,
            template_section.project_id,
            template_section.phase_id,
            template_section.display_order,
            template_section.is_visible
        );
        sections_count := sections_count + 1;
    END LOOP;
    
    -- Copy all EPCM pages (except shared static ones)
    FOR template_page IN 
        SELECT p.*, pom.custom_page_name, pom.custom_description, pom.display_order, pom.is_visible
        FROM pages p
        JOIN page_organization_mapping pom ON p.id = pom.page_id
        WHERE pom.organization_id = epcm_template_id
        AND p.page_type != 'shared_static' -- Don't copy shared static pages
        AND pom.is_visible = true
    LOOP
        -- Generate new page slug and name for the new organization
        new_page_slug := template_page.page_slug || '-' || LOWER(REPLACE(new_org_name, ' ', '-'));
        new_page_name := REPLACE(
            COALESCE(template_page.custom_page_name, template_page.page_name), 
            'EPCM', 
            new_org_name
        );
        
        -- Create new page based on template
        INSERT INTO pages (
            page_name,
            page_slug,
            page_type,
            is_active,
            template_category,
            source_template_org_id,
            is_template_derived
        ) VALUES (
            new_page_name,
            new_page_slug,
            template_page.page_type,
            template_page.is_active,
            template_page.template_category,
            epcm_template_id,
            true -- This page is derived from template
        ) RETURNING id INTO new_page_id;
        
        -- Link new page to new organization
        INSERT INTO page_organization_mapping (
            page_id,
            organization_id,
            is_visible,
            display_order,
            custom_page_name,
            custom_description,
            is_customized
        ) VALUES (
            new_page_id,
            new_org_id,
            template_page.is_visible,
            template_page.display_order,
            new_page_name,
            REPLACE(
                COALESCE(template_page.custom_description, ''), 
                'EPCM', 
                new_org_name
            ),
            false -- Ready for customization
        );
        
        pages_count := pages_count + 1;
    END LOOP;
    
    -- Add shared static pages to new organization
    INSERT INTO page_organization_mapping (page_id, organization_id, is_visible, display_order, is_customized)
    SELECT 
        p.id,
        new_org_id,
        true,
        CASE 
            WHEN p.page_slug LIKE '%home%' THEN 1
            WHEN p.page_slug LIKE '%information-technology%' THEN 9
            WHEN p.page_slug LIKE '%settings%' THEN 10
            ELSE 5
        END,
        false
    FROM pages p
    WHERE p.page_type = 'shared_static'
    AND p.is_active = true;
    
    -- Copy section-page mappings
    INSERT INTO section_page_organization_mapping (
        section_id,
        page_id,
        organization_id,
        display_order,
        is_subsection,
        is_visible,
        custom_page_name
    )
    SELECT 
        spom.section_id,
        new_pom.page_id, -- Use the new page ID
        new_org_id,
        spom.display_order,
        spom.is_subsection,
        spom.is_visible,
        REPLACE(COALESCE(spom.custom_page_name, ''), 'EPCM', new_org_name)
    FROM section_page_organization_mapping spom
    JOIN pages template_page ON spom.page_id = template_page.id
    JOIN pages new_page ON new_page.source_template_org_id = epcm_template_id 
        AND new_page.page_slug LIKE template_page.page_slug || '-%'
    JOIN page_organization_mapping new_pom ON new_page.id = new_pom.page_id 
        AND new_pom.organization_id = new_org_id
    WHERE spom.organization_id = epcm_template_id;
    
    -- Return results
    organization_id := new_org_id;
    organization_name := new_org_name;
    pages_created := pages_count;
    sections_created := sections_count;
    RETURN NEXT;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 4. Create template management views
-- =====================================================

-- View to see template organizations and their usage
CREATE OR REPLACE VIEW template_organizations AS
SELECT 
    template_org.id as template_id,
    template_org.name as template_name,
    template_org.template_category,
    template_org.template_description,
    COUNT(DISTINCT derived_org.id) as derived_organizations_count,
    COUNT(DISTINCT template_pages.id) as template_pages_count,
    STRING_AGG(DISTINCT derived_org.name, ', ' ORDER BY derived_org.name) as derived_organizations
FROM organizations template_org
LEFT JOIN organizations derived_org ON template_org.id = derived_org.parent_template_id
LEFT JOIN pages template_pages ON template_org.id = template_pages.source_template_org_id
WHERE template_org.is_template = true
GROUP BY template_org.id, template_org.name, template_org.template_category, template_org.template_description
ORDER BY template_org.name;

-- View to see template derivation relationships
CREATE OR REPLACE VIEW organization_template_relationships AS
SELECT 
    derived.name as organization_name,
    derived.id as organization_id,
    template.name as template_name,
    template.id as template_id,
    template.template_category,
    COUNT(DISTINCT p.id) as pages_from_template,
    COUNT(DISTINCT CASE WHEN pom.is_customized = true THEN p.id END) as customized_pages,
    ROUND(
        COUNT(DISTINCT CASE WHEN pom.is_customized = true THEN p.id END) * 100.0 / 
        NULLIF(COUNT(DISTINCT p.id), 0), 
        1
    ) as customization_percentage
FROM organizations derived
JOIN organizations template ON derived.parent_template_id = template.id
LEFT JOIN pages p ON p.source_template_org_id = template.id
LEFT JOIN page_organization_mapping pom ON p.id = pom.page_id AND pom.organization_id = derived.id
WHERE derived.parent_template_id IS NOT NULL
GROUP BY derived.id, derived.name, template.id, template.name, template.template_category
ORDER BY derived.name;

-- =====================================================
-- 5. Create example organizations from EPCM template
-- =====================================================

DO $$
DECLARE
    result_record RECORD;
BEGIN
    -- Create a Mining organization from EPCM template
    FOR result_record IN 
        SELECT * FROM create_organization_from_epcm_template(
            'Simandou Mining Operations',
            'Mining operations organization based on EPCM template'
        )
    LOOP
        RAISE NOTICE 'Created organization: % (ID: %) with % pages and % sections',
            result_record.organization_name,
            result_record.organization_id,
            result_record.pages_created,
            result_record.sections_created;
    END LOOP;
    
    -- Create a Construction organization from EPCM template
    FOR result_record IN 
        SELECT * FROM create_organization_from_epcm_template(
            'Infrastructure Construction',
            'Infrastructure construction organization based on EPCM template'
        )
    LOOP
        RAISE NOTICE 'Created organization: % (ID: %) with % pages and % sections',
            result_record.organization_name,
            result_record.organization_id,
            result_record.pages_created,
            result_record.sections_created;
    END LOOP;
END $$;

-- =====================================================
-- 6. Enhanced accordion_structure view for template support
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
    template_org.name as template_organization_name,
    proj.project_name,
    phase.phase_name
FROM sections s
LEFT JOIN section_organization_mapping som ON s.id = som.section_id
LEFT JOIN section_page_organization_mapping spom ON s.id = spom.section_id AND som.organization_id = spom.organization_id
LEFT JOIN pages p ON spom.page_id = p.id
LEFT JOIN page_organization_mapping pom ON p.id = pom.page_id AND som.organization_id = pom.organization_id
LEFT JOIN organizations org ON som.organization_id = org.id
LEFT JOIN organizations template_org ON org.parent_template_id = template_org.id
LEFT JOIN projects proj ON som.project_id = proj.id
LEFT JOIN phases phase ON som.phase_id = phase.id
WHERE s.is_active = true 
  AND (som.is_visible = true OR som.is_visible IS NULL)
  AND (spom.is_visible = true OR spom.is_visible IS NULL)
  AND (pom.is_visible = true OR pom.is_visible IS NULL)
  AND (p.is_active = true OR p.is_active IS NULL);

-- =====================================================
-- Comments and Documentation
-- =====================================================

COMMENT ON COLUMN organizations.is_template IS 'Marks organization as a template that can be used to create similar organizations';
COMMENT ON COLUMN organizations.parent_template_id IS 'References the template organization this was created from';
COMMENT ON COLUMN pages.source_template_org_id IS 'References the template organization this page was derived from';
COMMENT ON COLUMN pages.is_template_derived IS 'Indicates if this page was created from a template';

COMMENT ON FUNCTION create_organization_from_epcm_template IS 'Creates a new organization with all pages and sections based on EPCM template';
COMMENT ON VIEW template_organizations IS 'Shows template organizations and their usage statistics';
COMMENT ON VIEW organization_template_relationships IS 'Shows relationships between organizations and their templates';

-- =====================================================
-- Verification Queries
-- =====================================================

-- Show template organizations and their derivatives
SELECT * FROM template_organizations;

-- Show template relationships and customization progress
SELECT * FROM organization_template_relationships;

-- Show pages by template source
SELECT 
    template_org.name as template_source,
    COUNT(CASE WHEN p.is_template_derived = false THEN 1 END) as original_template_pages,
    COUNT(CASE WHEN p.is_template_derived = true THEN 1 END) as derived_pages,
    COUNT(*) as total_pages
FROM pages p
LEFT JOIN organizations template_org ON p.source_template_org_id = template_org.id
GROUP BY template_org.id, template_org.name
ORDER BY template_org.name NULLS LAST;
