-- Fix Contracts Hierarchy Data Structure
-- This script creates the proper page hierarchy for the contracts section

-- First, let's get the page_ids we need to reference
DO $$
DECLARE
    contracts_main_id UUID;
    contracts_pre_id UUID;
    contracts_post_id UUID;
    all_docs_id UUID;
    email_mgmt_id UUID;
BEGIN
    -- Get existing page IDs
    SELECT page_id INTO contracts_main_id FROM pages WHERE page_prefix = '00400';
    SELECT page_id INTO contracts_pre_id FROM pages WHERE page_prefix = '00425';
    SELECT page_id INTO contracts_post_id FROM pages WHERE page_prefix = '00435';
    SELECT page_id INTO all_docs_id FROM pages WHERE page_prefix = '00200';
    SELECT page_id INTO email_mgmt_id FROM pages WHERE page_prefix = '03010';

    -- Create child entries for 00200 All Documents under each contracts section
    -- Under main Contracts (00400)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_description,
        parent_page_id,
        is_active,
        organization_id,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        '00200',
        'All Documents',
        'Document management and storage system - accessible from Contracts',
        contracts_main_id,
        true,
        (SELECT organization_id FROM pages WHERE page_id = contracts_main_id),
        NOW(),
        NOW()
    ) ON CONFLICT DO NOTHING;

    -- Under Contracts Pre-award (00425)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_description,
        parent_page_id,
        is_active,
        organization_id,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        '00200',
        'All Documents',
        'Document management and storage system - accessible from Contracts Pre-award',
        contracts_pre_id,
        true,
        (SELECT organization_id FROM pages WHERE page_id = contracts_pre_id),
        NOW(),
        NOW()
    ) ON CONFLICT DO NOTHING;

    -- Under Contracts Post-award (00435)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_description,
        parent_page_id,
        is_active,
        organization_id,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        '00200',
        'All Documents',
        'Document management and storage system - accessible from Contracts Post-award',
        contracts_post_id,
        true,
        (SELECT organization_id FROM pages WHERE page_id = contracts_post_id),
        NOW(),
        NOW()
    ) ON CONFLICT DO NOTHING;

    -- Create child entries for 03010 Email Management under each contracts section
    -- Under main Contracts (00400)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_description,
        parent_page_id,
        is_active,
        organization_id,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        '03010',
        'Email Management',
        'Email management system - accessible from Contracts',
        contracts_main_id,
        true,
        (SELECT organization_id FROM pages WHERE page_id = contracts_main_id),
        NOW(),
        NOW()
    ) ON CONFLICT DO NOTHING;

    -- Under Contracts Pre-award (00425)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_description,
        parent_page_id,
        is_active,
        organization_id,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        '03010',
        'Email Management',
        'Email management system - accessible from Contracts Pre-award',
        contracts_pre_id,
        true,
        (SELECT organization_id FROM pages WHERE page_id = contracts_pre_id),
        NOW(),
        NOW()
    ) ON CONFLICT DO NOTHING;

    -- Under Contracts Post-award (00435)
    INSERT INTO pages (
        page_id,
        page_prefix,
        page_name,
        page_description,
        parent_page_id,
        is_active,
        organization_id,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        '03010',
        'Email Management',
        'Email management system - accessible from Contracts Post-award',
        contracts_post_id,
        true,
        (SELECT organization_id FROM pages WHERE page_id = contracts_post_id),
        NOW(),
        NOW()
    ) ON CONFLICT DO NOTHING;

    RAISE NOTICE 'Contracts hierarchy data structure has been updated successfully!';
END $$;

-- Verify the new structure
SELECT 
    p.page_prefix,
    p.page_name,
    COALESCE(parent.page_prefix, 'none') as parent_prefix,
    COALESCE(parent.page_name, 'none') as parent_name
FROM pages p
LEFT JOIN pages parent ON p.parent_page_id = parent.page_id
WHERE p.page_prefix IN ('00400', '00425', '00435', '00200', '03010')
ORDER BY 
    CASE 
        WHEN p.parent_page_id IS NULL THEN 0 
        ELSE 1 
    END,
    parent.page_prefix,
    p.page_prefix;
