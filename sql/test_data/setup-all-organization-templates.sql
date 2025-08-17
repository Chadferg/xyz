-- =====================================================
-- Setup All Organization Templates
-- =====================================================
-- This script identifies existing organizations (Legal, Construction, EPC, EPCM)
-- and configures them as templates for creating similar organizations

-- =====================================================
-- 1. Identify and configure all existing organization templates
-- =====================================================

DO $$
DECLARE
    org_record RECORD;
    template_category TEXT;
    template_description TEXT;
    pages_count INTEGER;
BEGIN
    RAISE NOTICE 'Setting up all existing organizations as templates...';
    
    -- Loop through all existing organizations and configure as templates
    FOR org_record IN 
        SELECT id, name, description 
        FROM organizations 
        WHERE is_active = true
        ORDER BY name
    LOOP
        -- Determine template category and description based on organization name
        CASE 
            WHEN org_record.name ILIKE '%legal%' THEN
                template_category := 'LEGAL';
                template_description := 'Legal services template with contract management, compliance, and legal documentation';
                
            WHEN org_record.name ILIKE '%construction%' THEN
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
        
        -- Mark all pages belonging to this organization as template sources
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
        WHERE id IN (
            SELECT p.id 
            FROM pages p 
            JOIN page_organization_mapping pom ON p.id = pom.page_id 
            WHERE pom.organization_id = org_record.id
        );
        
        -- Count pages for this template
        SELECT COUNT(*) INTO pages_count
        FROM pages 
        WHERE source_template_org_id = org_record.id;
        
        RAISE NOTICE 'Configured % as % template with % pages', 
            org_record.name, template_category, pages_count;
    END LOOP;
    
    RAISE NOTICE 'All existing organizations configured as templates';
END $$;

-- =====================================================
-- 2. Create flexible template creation function
-- =====================================================

CREATE OR REPLACE FUNCTION create_organization_from_template(
    template_org_name TEXT,
    new_org_name TEXT,
    new_org_description TEXT DEFAULT NULL,
    project_specific BOOLEAN DEFAULT false
) RETURNS TABLE(
    organization_id UUID,
    organization_name TEXT,
    template_used TEXT,
    template_category TEXT,
    pages_created INTEGER,
    sections_created INTEGER
) AS $$
DECLARE
    template_org_id UUID;
    new_org_id UUID;
    template_page RECORD;
    template_section RECORD;
    new_page_id UUID;
    new_page_slug TEXT;
    new_page_name TEXT;
    pages_count INTEGER := 0;
    sections_count INTEGER := 0;
    template_cat TEXT;
BEGIN
    -- Get template organization
    SELECT id, template_category INTO template_org_id, template_cat
    FROM organizations 
    WHERE name = template_org_name AND is_template = true;
    
    IF template_org_id IS NULL THEN
        RAISE EXCEPTION 'Template organization "%" not found', template_org_name;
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
        COALESCE(new_org_description, new_org_name || ' - Created from ' || template_org_name || ' template'),
        true,
        false, -- This is not a template, it's derived from one
        template_org_id,
        template_cat || '-derived'
    ) RETURNING id INTO new_org_id;
    
    -- Copy all template sections to new organization
    FOR template_section IN 
        SELECT som.*, s.section_key, s.section_name
        FROM section_organization_mapping som
        JOIN sections s ON som.section_id = s.id
        WHERE som.organization_id = template_org_id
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
    
    -- Copy all template pages (except shared static ones)
    FOR template_page IN 
        SELECT p.*, pom.custom_page_name, pom.custom_description, pom.display_order, pom.is_visible
        FROM pages p
        JOIN page_organization_mapping pom ON p.id = pom.page_id
        WHERE pom.organization_id = template_org_id
        AND p.page_type != 'shared_static' -- Don't copy shared static pages
        AND pom.is_visible = true
    LOOP
        -- Generate new page slug and name for the new organization
        new_page_slug := template_page.page_slug || '-' || LOWER(REPLACE(new_org_name, ' ', '-'));
        new_page_name := REPLACE(
            COALESCE(template_page.custom_page_name, template_page.page_name), 
            SPLIT_PART(template_org_name, ' - ', 1), -- Remove "Organisations - " prefix if present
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
            template_org_id,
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
                SPLIT_PART(template_org_name, ' - ', 1),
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
        REPLACE(
            COALESCE(spom.custom_page_name, ''), 
            SPLIT_PART(template_org_name, ' - ', 1), 
            new_org_name
        )
    FROM section_page_organization_mapping spom
    JOIN pages template_page ON spom.page_id = template_page.id
    JOIN pages new_page ON new_page.source_template_org_id = template_org_id 
        AND new_page.page_slug LIKE template_page.page_slug || '-%'
    JOIN page_organization_mapping new_pom ON new_page.id = new_pom.page_id 
        AND new_pom.organization_id = new_org_id
    WHERE spom.organization_id = template_org_id;
    
    -- Return results
    organization_id := new_org_id;
    organization_name := new_org_name;
    template_used := template_org_name;
    template_category := template_cat;
    pages_created := pages_count;
    sections_created := sections_count;
    RETURN NEXT;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 3. Enhanced template management views
-- =====================================================

-- View to see all template organizations and their characteristics
CREATE OR REPLACE VIEW all_template_organizations AS
SELECT 
    template_org.id as template_id,
    template_org.name as template_name,
    template_org.template_category,
    template_org.template_description,
    COUNT(DISTINCT derived_org.id) as derived_organizations_count,
    COUNT(DISTINCT template_pages.id) as template_pages_count,
    COUNT(DISTINCT som.section_id) as template_sections_count,
    STRING_AGG(DISTINCT derived_org.name, ', ' ORDER BY derived_org.name) as derived_organizations,
    template_org.created_at as template_created
FROM organizations template_org
LEFT JOIN organizations derived_org ON template_org.id = derived_org.parent_template_id
LEFT JOIN pages template_pages ON template_org.id = template_pages.source_template_org_id
LEFT JOIN section_organization_mapping som ON template_org.id = som.organization_id
WHERE template_org.is_template = true
GROUP BY template_org.id, template_org.name, template_org.template_category, template_org.template_description, template_org.created_at
ORDER BY template_org.template_category, template_org.name;

-- View to compare template capabilities
CREATE OR REPLACE VIEW template_comparison AS
SELECT 
    template_category,
    COUNT(*) as template_count,
    AVG(template_pages_count) as avg_pages_per_template,
    AVG(template_sections_count) as avg_sections_per_template,
    SUM(derived_organizations_count) as total_derived_organizations,
    STRING_AGG(template_name, ', ' ORDER BY template_name) as templates_in_category
FROM all_template_organizations
GROUP BY template_category
ORDER BY template_category;

-- =====================================================
-- 4. Create example organizations from each template type
-- =====================================================

DO $$
DECLARE
    template_record RECORD;
    result_record RECORD;
    example_org_name TEXT;
BEGIN
    RAISE NOTICE 'Creating example organizations from each template type...';
    
    -- Create example organizations from each template
    FOR template_record IN 
        SELECT name, template_category 
        FROM organizations 
        WHERE is_template = true 
        ORDER BY template_category, name
    LOOP
        -- Generate example organization name based on template category
        CASE template_record.template_category
            WHEN 'LEGAL' THEN
                example_org_name := 'Corporate Legal Services';
            WHEN 'CONSTRUCTION' THEN
                example_org_name := 'Regional Construction Division';
            WHEN 'EPC' THEN
                example_org_name := 'Turnkey Projects Division';
            WHEN 'EPCM' THEN
                example_org_name := 'Project Management Services';
            ELSE
                example_org_name := 'Business Operations Division';
        END CASE;
        
        -- Create organization from template
        FOR result_record IN 
            SELECT * FROM create_organization_from_template(
                template_record.name,
                example_org_name || ' (' || template_record.template_category || ')',
                'Example organization created from ' || template_record.name || ' template'
            )
        LOOP
            RAISE NOTICE 'Created % from % template: % pages, % sections',
                result_record.organization_name,
                result_record.template_used,
                result_record.pages_created,
                result_record.sections_created;
        END LOOP;
    END LOOP;
    
    RAISE NOTICE 'Example organizations created from all templates';
END $$;

-- =====================================================
-- 5. Template usage and recommendation system
-- =====================================================

-- Function to recommend template based on requirements
CREATE OR REPLACE FUNCTION recommend_template(
    requirements TEXT[] -- Array of requirements like ['legal', 'contracts', 'compliance']
) RETURNS TABLE(
    template_name TEXT,
    template_category TEXT,
    match_score INTEGER,
    recommendation_reason TEXT
) AS $$
DECLARE
    template_rec RECORD;
    score INTEGER;
    reason TEXT;
BEGIN
    FOR template_rec IN 
        SELECT name, template_category, template_description
        FROM organizations 
        WHERE is_template = true
    LOOP
        score := 0;
        reason := '';
        
        -- Score based on requirements matching
        IF 'legal' = ANY(requirements) AND template_rec.template_category = 'LEGAL' THEN
            score := score + 10;
            reason := reason || 'Legal services match; ';
        END IF;
        
        IF 'construction' = ANY(requirements) AND template_rec.template_category IN ('CONSTRUCTION', 'EPC', 'EPCM') THEN
            score := score + 8;
            reason := reason || 'Construction capabilities; ';
        END IF;
        
        IF 'engineering' = ANY(requirements) AND template_rec.template_category IN ('EPC', 'EPCM') THEN
            score := score + 8;
            reason := reason || 'Engineering expertise; ';
        END IF;
        
        IF 'procurement' = ANY(requirements) AND template_rec.template_category IN ('EPC', 'EPCM') THEN
            score := score + 6;
            reason := reason || 'Procurement processes; ';
        END IF;
        
        IF 'management' = ANY(requirements) AND template_rec.template_category = 'EPCM' THEN
            score := score + 5;
            reason := reason || 'Management focus; ';
        END IF;
        
        -- Return recommendations with score > 0
        IF score > 0 THEN
            template_name := template_rec.name;
            template_category := template_rec.template_category;
            match_score := score;
            recommendation_reason := TRIM(TRAILING '; ' FROM reason);
            RETURN NEXT;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- Comments and Documentation
-- =====================================================

COMMENT ON FUNCTION create_organization_from_template IS 'Creates new organization from any template organization with flexible naming';
COMMENT ON FUNCTION recommend_template IS 'Recommends appropriate template based on organizational requirements';
COMMENT ON VIEW all_template_organizations IS 'Complete overview of all template organizations and their usage';
COMMENT ON VIEW template_comparison IS 'Comparison of template categories and their capabilities';

-- =====================================================
-- Verification and Summary Queries
-- =====================================================

-- Show all configured templates
SELECT 
    template_category,
    template_name,
    template_pages_count,
    template_sections_count,
    derived_organizations_count
FROM all_template_organizations
ORDER BY template_category, template_name;

-- Show template comparison
SELECT * FROM template_comparison;

-- Show example template recommendation
SELECT * FROM recommend_template(ARRAY['legal', 'contracts', 'compliance']);
SELECT * FROM recommend_template(ARRAY['construction', 'engineering', 'management']);

-- Show all template relationships
SELECT 
    derived.name as organization,
    template.name as template_source,
    template.template_category,
    COUNT(DISTINCT p.id) as inherited_pages
FROM organizations derived
JOIN organizations template ON derived.parent_template_id = template.id
LEFT JOIN pages p ON p.source_template_org_id = template.id
WHERE derived.parent_template_id IS NOT NULL
GROUP BY derived.id, derived.name, template.id, template.name, template.template_category
ORDER BY template.template_category, derived.name;
