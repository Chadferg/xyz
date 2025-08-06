-- =====================================================
-- Populate Multi-Organization Page Examples
-- =====================================================

-- This script demonstrates how to set up pages that can be shared across multiple organizations
-- with organization-specific customizations

DO $$
DECLARE
    -- Organization IDs
    epcm_org_id UUID;
    mining_org_id UUID;
    construction_org_id UUID;
    
    -- Section IDs
    home_section_id UUID;
    admin_section_id UUID;
    construction_section_id UUID;
    contracts_section_id UUID;
    it_section_id UUID;
    
    -- Page IDs
    home_page_id UUID;
    admin_page_id UUID;
    construction_page_id UUID;
    contracts_pre_page_id UUID;
    contracts_post_page_id UUID;
    it_page_id UUID;
    settings_page_id UUID;
    
    -- Project IDs
    siop_project_id UUID;
    infra_project_id UUID;
    
BEGIN
    RAISE NOTICE 'Starting multi-organization page setup...';
    
    -- Get organization IDs
    SELECT id INTO epcm_org_id FROM organizations WHERE name = 'Organisations - EPCM';
    SELECT id INTO mining_org_id FROM organizations WHERE name LIKE '%Mining%' LIMIT 1;
    SELECT id INTO construction_org_id FROM organizations WHERE name LIKE '%Construction%' LIMIT 1;
    
    -- Create additional organizations if they don't exist
    IF mining_org_id IS NULL THEN
        INSERT INTO organizations (name, description, is_active)
        VALUES ('Mining Operations', 'Mining and extraction operations', true)
        RETURNING id INTO mining_org_id;
        RAISE NOTICE 'Created Mining Operations organization: %', mining_org_id;
    END IF;
    
    IF construction_org_id IS NULL THEN
        INSERT INTO organizations (name, description, is_active)
        VALUES ('Construction Management', 'Construction project management', true)
        RETURNING id INTO construction_org_id;
        RAISE NOTICE 'Created Construction Management organization: %', construction_org_id;
    END IF;
    
    -- Get section IDs
    SELECT id INTO home_section_id FROM sections WHERE section_key = 'home';
    SELECT id INTO admin_section_id FROM sections WHERE section_key = 'administration';
    SELECT id INTO construction_section_id FROM sections WHERE section_key = 'construction';
    SELECT id INTO contracts_section_id FROM sections WHERE section_key = 'contracts';
    SELECT id INTO it_section_id FROM sections WHERE section_key = 'information-technology';
    
    -- Get or create sample pages
    SELECT id INTO home_page_id FROM pages WHERE page_slug LIKE '%home%' LIMIT 1;
    SELECT id INTO admin_page_id FROM pages WHERE page_slug LIKE '%administration%' LIMIT 1;
    SELECT id INTO construction_page_id FROM pages WHERE page_slug LIKE '%construction%' LIMIT 1;
    SELECT id INTO contracts_pre_page_id FROM pages WHERE page_slug LIKE '%contracts-pre-award%' LIMIT 1;
    SELECT id INTO contracts_post_page_id FROM pages WHERE page_slug LIKE '%contracts-post-award%' LIMIT 1;
    SELECT id INTO it_page_id FROM pages WHERE page_slug LIKE '%information-technology%' LIMIT 1;
    SELECT id INTO settings_page_id FROM pages WHERE page_slug LIKE '%settings%' LIMIT 1;
    
    -- Create sample pages if they don't exist
    IF home_page_id IS NULL THEN
        INSERT INTO pages (page_name, page_slug, is_active)
        VALUES ('Home Dashboard', '00100-home-dashboard', true)
        RETURNING id INTO home_page_id;
    END IF;
    
    IF admin_page_id IS NULL THEN
        INSERT INTO pages (page_name, page_slug, is_active)
        VALUES ('Administration', '00102-administration', true)
        RETURNING id INTO admin_page_id;
    END IF;
    
    IF construction_page_id IS NULL THEN
        INSERT INTO pages (page_name, page_slug, is_active)
        VALUES ('Construction Management', '00300-construction', true)
        RETURNING id INTO construction_page_id;
    END IF;
    
    IF it_page_id IS NULL THEN
        INSERT INTO pages (page_name, page_slug, is_active)
        VALUES ('Information Technology', '02050-information-technology', true)
        RETURNING id INTO it_page_id;
    END IF;
    
    IF settings_page_id IS NULL THEN
        INSERT INTO pages (page_name, page_slug, is_active)
        VALUES ('Settings', '00165-settings', true)
        RETURNING id INTO settings_page_id;
    END IF;
    
    -- Get project IDs
    SELECT id INTO siop_project_id FROM projects WHERE project_code = 'SIOP';
    SELECT id INTO infra_project_id FROM projects WHERE project_code = 'INFRA';
    
    RAISE NOTICE 'Setting up multi-organization page mappings...';
    
    -- =====================================================
    -- SCENARIO 1: Universal Pages (Available to All Organizations)
    -- =====================================================
    
    -- Home page - available to all organizations with default settings
    INSERT INTO page_organization_mapping (page_id, organization_id, is_visible, display_order)
    VALUES 
        (home_page_id, epcm_org_id, true, 1),
        (home_page_id, mining_org_id, true, 1),
        (home_page_id, construction_org_id, true, 1)
    ON CONFLICT (page_id, organization_id, project_id, phase_id) DO UPDATE SET
        is_visible = EXCLUDED.is_visible,
        display_order = EXCLUDED.display_order,
        updated_at = NOW();
    
    -- Settings page - available to all organizations
    INSERT INTO page_organization_mapping (page_id, organization_id, is_visible, display_order)
    VALUES 
        (settings_page_id, epcm_org_id, true, 10),
        (settings_page_id, mining_org_id, true, 10),
        (settings_page_id, construction_org_id, true, 10)
    ON CONFLICT (page_id, organization_id, project_id, phase_id) DO UPDATE SET
        is_visible = EXCLUDED.is_visible,
        display_order = EXCLUDED.display_order,
        updated_at = NOW();
    
    -- =====================================================
    -- SCENARIO 2: Organization-Specific Customizations
    -- =====================================================
    
    -- Administration page with organization-specific names
    INSERT INTO page_organization_mapping (page_id, organization_id, is_visible, display_order, custom_page_name, custom_description)
    VALUES 
        (admin_page_id, epcm_org_id, true, 2, 'EPCM Administration', 'EPCM-specific administrative functions'),
        (admin_page_id, mining_org_id, true, 2, 'Mining Operations Admin', 'Mining operations administrative functions'),
        (admin_page_id, construction_org_id, true, 2, 'Construction Admin', 'Construction project administrative functions')
    ON CONFLICT (page_id, organization_id, project_id, phase_id) DO UPDATE SET
        is_visible = EXCLUDED.is_visible,
        display_order = EXCLUDED.display_order,
        custom_page_name = EXCLUDED.custom_page_name,
        custom_description = EXCLUDED.custom_description,
        updated_at = NOW();
    
    -- IT page with different visibility and customization
    INSERT INTO page_organization_mapping (page_id, organization_id, is_visible, display_order, custom_page_name)
    VALUES 
        (it_page_id, epcm_org_id, true, 9, 'IT Systems & Development'),
        (it_page_id, mining_org_id, true, 8, 'Mining IT Infrastructure'),
        (it_page_id, construction_org_id, false, 9, NULL) -- Hidden for construction org
    ON CONFLICT (page_id, organization_id, project_id, phase_id) DO UPDATE SET
        is_visible = EXCLUDED.is_visible,
        display_order = EXCLUDED.display_order,
        custom_page_name = EXCLUDED.custom_page_name,
        updated_at = NOW();
    
    -- =====================================================
    -- SCENARIO 3: Selective Availability
    -- =====================================================
    
    -- Construction page - only available to EPCM and Construction orgs
    INSERT INTO page_organization_mapping (page_id, organization_id, is_visible, display_order, custom_page_name)
    VALUES 
        (construction_page_id, epcm_org_id, true, 4, 'Construction Management'),
        (construction_page_id, construction_org_id, true, 3, 'Project Construction')
        -- Note: Not available to mining_org_id
    ON CONFLICT (page_id, organization_id, project_id, phase_id) DO UPDATE SET
        is_visible = EXCLUDED.is_visible,
        display_order = EXCLUDED.display_order,
        custom_page_name = EXCLUDED.custom_page_name,
        updated_at = NOW();
    
    -- =====================================================
    -- SCENARIO 4: Project-Specific Pages
    -- =====================================================
    
    -- Contract pages available to EPCM for specific projects
    IF contracts_pre_page_id IS NOT NULL THEN
        INSERT INTO page_organization_mapping (page_id, organization_id, project_id, is_visible, display_order, custom_page_name)
        VALUES 
            (contracts_pre_page_id, epcm_org_id, siop_project_id, true, 1, 'SIOP Pre-Award Contracts'),
            (contracts_pre_page_id, epcm_org_id, infra_project_id, true, 1, 'Infrastructure Pre-Award Contracts')
        ON CONFLICT (page_id, organization_id, project_id, phase_id) DO UPDATE SET
            is_visible = EXCLUDED.is_visible,
            display_order = EXCLUDED.display_order,
            custom_page_name = EXCLUDED.custom_page_name,
            updated_at = NOW();
    END IF;
    
    -- =====================================================
    -- SECTION MAPPINGS: Map sections to organizations
    -- =====================================================
    
    -- Map sections to all organizations
    INSERT INTO section_organization_mapping (section_id, organization_id, display_order, is_visible)
    VALUES 
        -- EPCM gets all sections
        (home_section_id, epcm_org_id, 1, true),
        (admin_section_id, epcm_org_id, 2, true),
        (construction_section_id, epcm_org_id, 4, true),
        (contracts_section_id, epcm_org_id, 5, true),
        (it_section_id, epcm_org_id, 9, true),
        
        -- Mining gets subset of sections
        (home_section_id, mining_org_id, 1, true),
        (admin_section_id, mining_org_id, 2, true),
        (it_section_id, mining_org_id, 8, true),
        
        -- Construction gets relevant sections
        (home_section_id, construction_org_id, 1, true),
        (admin_section_id, construction_org_id, 2, true),
        (construction_section_id, construction_org_id, 3, true)
    ON CONFLICT (section_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    -- =====================================================
    -- SECTION-PAGE MAPPINGS: Map pages to sections for each organization
    -- =====================================================
    
    -- Home section mappings
    INSERT INTO section_page_organization_mapping (section_id, page_id, organization_id, display_order, is_subsection, is_visible)
    VALUES 
        (home_section_id, home_page_id, epcm_org_id, 1, false, true),
        (home_section_id, home_page_id, mining_org_id, 1, false, true),
        (home_section_id, home_page_id, construction_org_id, 1, false, true)
    ON CONFLICT (section_id, page_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_subsection = EXCLUDED.is_subsection,
        is_visible = EXCLUDED.is_visible,
        updated_at = NOW();
    
    -- Administration section mappings
    INSERT INTO section_page_organization_mapping (section_id, page_id, organization_id, display_order, is_subsection, is_visible, custom_page_name)
    VALUES 
        (admin_section_id, admin_page_id, epcm_org_id, 1, false, true, 'EPCM Administration'),
        (admin_section_id, settings_page_id, epcm_org_id, 2, true, true, 'System Settings'),
        
        (admin_section_id, admin_page_id, mining_org_id, 1, false, true, 'Mining Operations Admin'),
        (admin_section_id, settings_page_id, mining_org_id, 2, true, true, 'Mining Settings'),
        
        (admin_section_id, admin_page_id, construction_org_id, 1, false, true, 'Construction Admin'),
        (admin_section_id, settings_page_id, construction_org_id, 2, true, true, 'Project Settings')
    ON CONFLICT (section_id, page_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_subsection = EXCLUDED.is_subsection,
        is_visible = EXCLUDED.is_visible,
        custom_page_name = EXCLUDED.custom_page_name,
        updated_at = NOW();
    
    -- Construction section mappings (only for relevant organizations)
    INSERT INTO section_page_organization_mapping (section_id, page_id, organization_id, display_order, is_subsection, is_visible, custom_page_name)
    VALUES 
        (construction_section_id, construction_page_id, epcm_org_id, 1, false, true, 'Construction Management'),
        (construction_section_id, construction_page_id, construction_org_id, 1, false, true, 'Project Construction')
    ON CONFLICT (section_id, page_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_subsection = EXCLUDED.is_subsection,
        is_visible = EXCLUDED.is_visible,
        custom_page_name = EXCLUDED.custom_page_name,
        updated_at = NOW();
    
    -- IT section mappings (with different visibility)
    INSERT INTO section_page_organization_mapping (section_id, page_id, organization_id, display_order, is_subsection, is_visible, custom_page_name)
    VALUES 
        (it_section_id, it_page_id, epcm_org_id, 1, false, true, 'IT Systems & Development'),
        (it_section_id, settings_page_id, epcm_org_id, 2, true, true, 'Developer Settings'),
        
        (it_section_id, it_page_id, mining_org_id, 1, false, true, 'Mining IT Infrastructure'),
        (it_section_id, settings_page_id, mining_org_id, 2, true, true, 'IT Settings')
        -- Note: Construction org doesn't get IT section
    ON CONFLICT (section_id, page_id, organization_id, project_id, phase_id) DO UPDATE SET
        display_order = EXCLUDED.display_order,
        is_subsection = EXCLUDED.is_subsection,
        is_visible = EXCLUDED.is_visible,
        custom_page_name = EXCLUDED.custom_page_name,
        updated_at = NOW();
    
    RAISE NOTICE 'Multi-organization page setup completed successfully!';
    
    -- =====================================================
    -- SUMMARY REPORT
    -- =====================================================
    
    RAISE NOTICE '=== SETUP SUMMARY ===';
    RAISE NOTICE 'Organizations configured: EPCM, Mining Operations, Construction Management';
    RAISE NOTICE 'Universal pages: Home, Settings';
    RAISE NOTICE 'Customized pages: Administration, IT';
    RAISE NOTICE 'Selective pages: Construction (EPCM + Construction only)';
    RAISE NOTICE 'Project-specific pages: Contracts (EPCM projects only)';
    
END $$;

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Show page availability across organizations
SELECT 
    p.page_name,
    p.page_slug,
    STRING_AGG(
        CASE 
            WHEN pom.custom_page_name IS NOT NULL 
            THEN org.name || ' (' || pom.custom_page_name || ')'
            ELSE org.name
        END, 
        ', ' ORDER BY org.name
    ) as available_organizations,
    COUNT(DISTINCT pom.organization_id) as org_count
FROM pages p
JOIN page_organization_mapping pom ON p.id = pom.page_id
JOIN organizations org ON pom.organization_id = org.id
WHERE pom.is_visible = true
GROUP BY p.id, p.page_name, p.page_slug
ORDER BY org_count DESC, p.page_name;

-- Show section structure for each organization
SELECT 
    org.name as organization,
    s.section_name,
    COUNT(spom.page_id) as page_count,
    STRING_AGG(
        CASE 
            WHEN spom.custom_page_name IS NOT NULL 
            THEN spom.custom_page_name
            ELSE p.page_name
        END,
        ', ' ORDER BY spom.display_order
    ) as pages
FROM organizations org
JOIN section_organization_mapping som ON org.id = som.organization_id
JOIN sections s ON som.section_id = s.id
LEFT JOIN section_page_organization_mapping spom ON s.id = spom.section_id AND org.id = spom.organization_id
LEFT JOIN pages p ON spom.page_id = p.id
WHERE som.is_visible = true
  AND (spom.is_visible = true OR spom.is_visible IS NULL)
GROUP BY org.id, org.name, s.id, s.section_name, som.display_order
ORDER BY org.name, som.display_order;

-- Show customization examples
SELECT 
    org.name as organization,
    p.page_name as original_name,
    pom.custom_page_name as customized_name,
    pom.custom_description as customized_description,
    CASE WHEN pom.is_visible THEN 'Visible' ELSE 'Hidden' END as visibility
FROM page_organization_mapping pom
JOIN pages p ON pom.page_id = p.id
JOIN organizations org ON pom.organization_id = org.id
WHERE pom.custom_page_name IS NOT NULL 
   OR pom.custom_description IS NOT NULL 
   OR pom.is_visible = false
ORDER BY org.name, p.page_name;
