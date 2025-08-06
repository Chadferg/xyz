-- IMPLEMENT IT SECTION HIERARCHY ENHANCEMENT
-- This script creates the enhanced Information Technology section structure
-- Following the pattern documented in 0950_ACCORDION_MASTER_DOCUMENTATION.md

BEGIN;

-- 1. First, ensure we have the main IT section properly configured
-- Update the main IT section to be level 0 (main button)
UPDATE accordion_sections 
SET hierarchy_level = 0,
    description = 'Information Technology main section',
    icon_class = '💻'
WHERE section_key = 'accordion-button-02050';

-- 2. Create new sub-button sections for IT
-- Developer settings sub-button
INSERT INTO accordion_sections (
    section_key, 
    title, 
    option_id, 
    display_order, 
    is_active, 
    sector, 
    hierarchy_level, 
    is_virtual, 
    description, 
    icon_class
) VALUES (
    'accordion-button-02051',
    'Developer settings',
    gen_random_uuid(),
    2051,
    true,
    'global',
    1,
    false,
    'Developer tools and settings',
    '🔧'
) ON CONFLICT (section_key) DO UPDATE SET
    title = EXCLUDED.title,
    hierarchy_level = EXCLUDED.hierarchy_level,
    is_virtual = EXCLUDED.is_virtual,
    description = EXCLUDED.description,
    icon_class = EXCLUDED.icon_class,
    updated_at = NOW();

-- User settings sub-button
INSERT INTO accordion_sections (
    section_key, 
    title, 
    option_id, 
    display_order, 
    is_active, 
    sector, 
    hierarchy_level, 
    is_virtual, 
    description, 
    icon_class
) VALUES (
    'accordion-button-02052',
    'User settings',
    gen_random_uuid(),
    2052,
    true,
    'global',
    1,
    false,
    'User management and account settings',
    '👤'
) ON CONFLICT (section_key) DO UPDATE SET
    title = EXCLUDED.title,
    hierarchy_level = EXCLUDED.hierarchy_level,
    is_virtual = EXCLUDED.is_virtual,
    description = EXCLUDED.description,
    icon_class = EXCLUDED.icon_class,
    updated_at = NOW();

-- 3. Create hierarchy relationships for IT sections
-- Clear existing relationships for IT sections to avoid conflicts
DELETE FROM section_hierarchy 
WHERE parent_section_key = 'accordion-button-02050' 
   OR child_section_key IN ('accordion-button-02051', 'accordion-button-02052');

-- Insert proper hierarchy relationships
INSERT INTO section_hierarchy (parent_section_key, child_section_key, display_order, is_virtual)
VALUES 
    ('accordion-button-02050', 'accordion-button-02051', 1, false),
    ('accordion-button-02050', 'accordion-button-02052', 2, false)
ON CONFLICT DO NOTHING;

-- 4. Create the actual pages for the new sub-buttons
-- First, get the main IT page ID to use as parent
DO $$
DECLARE
    main_it_page_id UUID;
    dev_settings_page_id UUID;
    user_settings_page_id UUID;
BEGIN
    -- Get the main IT page ID
    SELECT page_id INTO main_it_page_id
    FROM pages 
    WHERE page_prefix = '02050' AND parent_page_id IS NULL
    LIMIT 1;
    
    IF main_it_page_id IS NOT NULL THEN
        -- Create Developer settings page as child of main IT
        INSERT INTO pages (
            page_id,
            page_prefix,
            page_name,
            page_slug,
            sector_id,
            organization_id,
            parent_page_id,
            display_order,
            is_active,
            hierarchy_level,
            is_virtual
        ) VALUES (
            gen_random_uuid(),
            '02051',
            'Developer settings',
            'developer-settings',
            'global-sector-id', -- This will be updated with proper sector
            'default-org', -- This will be updated with proper organization
            main_it_page_id,
            1,
            true,
            1,
            false
        ) ON CONFLICT (page_prefix, parent_page_id) DO UPDATE SET
            page_name = EXCLUDED.page_name,
            page_slug = EXCLUDED.page_slug,
            is_active = EXCLUDED.is_active,
            hierarchy_level = EXCLUDED.hierarchy_level,
            updated_at = NOW()
        RETURNING page_id INTO dev_settings_page_id;
        
        -- Create User settings page as child of main IT
        INSERT INTO pages (
            page_id,
            page_prefix,
            page_name,
            page_slug,
            sector_id,
            organization_id,
            parent_page_id,
            display_order,
            is_active,
            hierarchy_level,
            is_virtual
        ) VALUES (
            gen_random_uuid(),
            '02052',
            'User settings',
            'user-settings',
            'global-sector-id', -- This will be updated with proper sector
            'default-org', -- This will be updated with proper organization
            main_it_page_id,
            2,
            true,
            1,
            false
        ) ON CONFLICT (page_prefix, parent_page_id) DO UPDATE SET
            page_name = EXCLUDED.page_name,
            page_slug = EXCLUDED.page_slug,
            is_active = EXCLUDED.is_active,
            hierarchy_level = EXCLUDED.hierarchy_level,
            updated_at = NOW()
        RETURNING page_id INTO user_settings_page_id;
        
        -- 5. Create the specific links under Developer settings
        IF dev_settings_page_id IS NOT NULL THEN
            -- Chatbot management (0170)
            INSERT INTO pages (
                page_id,
                page_prefix,
                page_name,
                page_slug,
                sector_id,
                organization_id,
                parent_page_id,
                display_order,
                is_active,
                hierarchy_level
            ) VALUES (
                gen_random_uuid(),
                '0170',
                'Chatbot management',
                'chatbot-management',
                'global-sector-id',
                'default-org',
                dev_settings_page_id,
                1,
                true,
                2
            ) ON CONFLICT (page_prefix, parent_page_id) DO UPDATE SET
                page_name = EXCLUDED.page_name,
                page_slug = EXCLUDED.page_slug,
                is_active = EXCLUDED.is_active,
                updated_at = NOW();
            
            -- Contributor hub (00180)
            INSERT INTO pages (
                page_id,
                page_prefix,
                page_name,
                page_slug,
                sector_id,
                organization_id,
                parent_page_id,
                display_order,
                is_active,
                hierarchy_level
            ) VALUES (
                gen_random_uuid(),
                '00180',
                'Contributor hub',
                'contributor-hub',
                'global-sector-id',
                'default-org',
                dev_settings_page_id,
                2,
                true,
                2
            ) ON CONFLICT (page_prefix, parent_page_id) DO UPDATE SET
                page_name = EXCLUDED.page_name,
                page_slug = EXCLUDED.page_slug,
                is_active = EXCLUDED.is_active,
                updated_at = NOW();
            
            -- UI settings (00163)
            INSERT INTO pages (
                page_id,
                page_prefix,
                page_name,
                page_slug,
                sector_id,
                organization_id,
                parent_page_id,
                display_order,
                is_active,
                hierarchy_level
            ) VALUES (
                gen_random_uuid(),
                '00163',
                'UI settings',
                'ui-settings',
                'global-sector-id',
                'default-org',
                dev_settings_page_id,
                3,
                true,
                2
            ) ON CONFLICT (page_prefix, parent_page_id) DO UPDATE SET
                page_name = EXCLUDED.page_name,
                page_slug = EXCLUDED.page_slug,
                is_active = EXCLUDED.is_active,
                updated_at = NOW();
            
            -- Modal Management (00170) - Note: different prefix than Chatbot management
            INSERT INTO pages (
                page_id,
                page_prefix,
                page_name,
                page_slug,
                sector_id,
                organization_id,
                parent_page_id,
                display_order,
                is_active,
                hierarchy_level
            ) VALUES (
                gen_random_uuid(),
                '00170-dev',
                'Modal Management',
                'modal-management',
                'global-sector-id',
                'default-org',
                dev_settings_page_id,
                4,
                true,
                2
            ) ON CONFLICT (page_prefix, parent_page_id) DO UPDATE SET
                page_name = EXCLUDED.page_name,
                page_slug = EXCLUDED.page_slug,
                is_active = EXCLUDED.is_active,
                updated_at = NOW();
        END IF;
        
        -- 6. Create the specific links under User settings
        IF user_settings_page_id IS NOT NULL THEN
            -- Password reset
            INSERT INTO pages (
                page_id,
                page_prefix,
                page_name,
                page_slug,
                sector_id,
                organization_id,
                parent_page_id,
                display_order,
                is_active,
                hierarchy_level
            ) VALUES (
                gen_random_uuid(),
                '02052-pw',
                'Password reset',
                'password-reset',
                'global-sector-id',
                'default-org',
                user_settings_page_id,
                1,
                true,
                2
            ) ON CONFLICT (page_prefix, parent_page_id) DO UPDATE SET
                page_name = EXCLUDED.page_name,
                page_slug = EXCLUDED.page_slug,
                is_active = EXCLUDED.is_active,
                updated_at = NOW();
            
            -- Pages
            INSERT INTO pages (
                page_id,
                page_prefix,
                page_name,
                page_slug,
                sector_id,
                organization_id,
                parent_page_id,
                display_order,
                is_active,
                hierarchy_level
            ) VALUES (
                gen_random_uuid(),
                '02052-pages',
                'Pages',
                'pages',
                'global-sector-id',
                'default-org',
                user_settings_page_id,
                2,
                true,
                2
            ) ON CONFLICT (page_prefix, parent_page_id) DO UPDATE SET
                page_name = EXCLUDED.page_name,
                page_slug = EXCLUDED.page_slug,
                is_active = EXCLUDED.is_active,
                updated_at = NOW();
            
            -- UserManagement
            INSERT INTO pages (
                page_id,
                page_prefix,
                page_name,
                page_slug,
                sector_id,
                organization_id,
                parent_page_id,
                display_order,
                is_active,
                hierarchy_level
            ) VALUES (
                gen_random_uuid(),
                '02052-um',
                'UserManagement',
                'user-management',
                'global-sector-id',
                'default-org',
                user_settings_page_id,
                3,
                true,
                2
            ) ON CONFLICT (page_prefix, parent_page_id) DO UPDATE SET
                page_name = EXCLUDED.page_name,
                page_slug = EXCLUDED.page_slug,
                is_active = EXCLUDED.is_active,
                updated_at = NOW();
            
            -- User signup
            INSERT INTO pages (
                page_id,
                page_prefix,
                page_name,
                page_slug,
                sector_id,
                organization_id,
                parent_page_id,
                display_order,
                is_active,
                hierarchy_level
            ) VALUES (
                gen_random_uuid(),
                '02052-us',
                'User signup',
                'user-signup',
                'global-sector-id',
                'default-org',
                user_settings_page_id,
                4,
                true,
                2
            ) ON CONFLICT (page_prefix, parent_page_id) DO UPDATE SET
                page_name = EXCLUDED.page_name,
                page_slug = EXCLUDED.page_slug,
                is_active = EXCLUDED.is_active,
                updated_at = NOW();
        END IF;
    END IF;
END $$;

-- 7. Ensure proper sector and organization mappings for the new sections
-- Map new IT sub-sections to appropriate organizations
INSERT INTO section_organization_mapping (section_key, organization_id, is_visible)
SELECT 
    s.section_key,
    o.id,
    true
FROM accordion_sections s
CROSS JOIN organizations o
WHERE s.section_key IN ('accordion-button-02051', 'accordion-button-02052')
  AND o.name IN ('Organisations - EPCM', 'Organisations - Contractors', 'Organisations - Judicial')
ON CONFLICT (section_key, organization_id) DO NOTHING;

-- 8. Update pages with proper sector and organization IDs
-- This is a simplified approach - in practice, you'd want to use the actual sector and organization IDs
UPDATE pages 
SET sector_id = 'global-sector-id'
WHERE page_prefix IN ('02051', '02052', '0170', '00180', '00163', '00170-dev', 
                      '02052-pw', '02052-pages', '02052-um', '02052-us')
  AND sector_id = 'global-sector-id';

-- 9. Add standard links (All Documents, Email Management) to sub-buttons if needed
-- Based on user feedback, we're not adding standard links to sub-buttons
-- Standard links will only appear at the main section level

-- 10. Verification queries
-- Show the new IT section structure
SELECT 'IT Section Hierarchy Enhancement Complete' as status;

SELECT section_key, title, hierarchy_level, is_virtual, display_order 
FROM accordion_sections 
WHERE section_key LIKE '%0205%'
ORDER BY display_order;

SELECT page_prefix, page_name, hierarchy_level, parent_page_id, display_order
FROM pages 
WHERE page_prefix LIKE '%0205%'
ORDER BY page_prefix, display_order;

-- Show hierarchy relationships
SELECT 
    parent.section_key as parent_section,
    parent.title as parent_title,
    child.section_key as child_section,
    child.title as child_title,
    sh.display_order,
    sh.is_virtual
FROM section_hierarchy sh
JOIN accordion_sections parent ON sh.parent_section_key = parent.section_key
JOIN accordion_sections child ON sh.child_section_key = child.section_key
WHERE parent.section_key = 'accordion-button-02050'
ORDER BY sh.display_order;

COMMIT;
