-- Fix accordion sector mapping issues - WORKING VERSION
-- This script fixes the UUID issues and uses proper UUID format for parent_page_id

-- Step 1: Check table structure and constraints
SELECT 
    column_name, 
    data_type, 
    character_maximum_length,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'pages' 
ORDER BY ordinal_position;

-- Step 2: Get actual UUIDs for parent pages
SELECT page_id, page_prefix, page_name 
FROM pages 
WHERE page_prefix IN ('00875', '02050', '00872') 
  AND is_active = true;

-- Step 3: Create missing pages with proper UUID references
-- First, let's get the actual UUIDs we need

-- Get UUID for parent page 00875 (Directors)
WITH parent_00875 AS (
    SELECT page_id 
    FROM pages 
    WHERE page_prefix = '00875' 
    AND is_active = true 
    LIMIT 1
),
parent_02050 AS (
    SELECT page_id 
    FROM pages 
    WHERE page_prefix = '02050' 
    AND is_active = true 
    LIMIT 1
),
parent_00872 AS (
    SELECT page_id 
    FROM pages 
    WHERE page_prefix = '00872' 
    AND is_active = true 
    LIMIT 1
)

-- Insert missing pages with proper UUID references
INSERT INTO pages (
    page_id, 
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organization_id, 
    organisation_name, 
    sector_name, 
    display_order, 
    parent_page_id, 
    is_active
) 
SELECT 
    gen_random_uuid(),
    '87502',
    'Sales',
    'sales',
    'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'EPCM',
    'Engineering Procurement Construction Management',
    87202,
    (SELECT page_id FROM parent_00875),
    true
WHERE NOT EXISTS (SELECT 1 FROM pages WHERE page_prefix = '87502');

-- Insert Developer Settings page
INSERT INTO pages (
    page_id, 
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organization_id, 
    organisation_name, 
    sector_name, 
    display_order, 
    parent_page_id, 
    is_active
) 
SELECT 
    gen_random_uuid(),
    '20501',
    'Developer Settings',
    'developer-settings',
    '02477804-5d5b-416f-9068-33db504807b9',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'Shared',
    'Shared',
    20501,
    p.page_id,
    true
FROM pages p
WHERE p.page_prefix = '02050' 
  AND p.is_active = true
  AND NOT EXISTS (SELECT 1 FROM pages WHERE page_prefix = '20501');

-- Insert User Settings page
INSERT INTO pages (
    page_id, 
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organization_id, 
    organisation_name, 
    sector_name, 
    display_order, 
    parent_page_id, 
    is_active
) 
SELECT 
    gen_random_uuid(),
    '20502',
    'User Settings',
    'user-settings',
    '02477804-5d5b-416f-9068-33db504807b9',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'Shared',
    'Shared',
    20502,
    p.page_id,
    true
FROM pages p
WHERE p.page_prefix = '02050' 
  AND p.is_active = true
  AND NOT EXISTS (SELECT 1 FROM pages WHERE page_prefix = '20502');

-- Insert Developer subsection page
INSERT INTO pages (
    page_id, 
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organization_id, 
    organisation_name, 
    sector_name, 
    display_order, 
    parent_page_id, 
    is_active
) 
SELECT 
    gen_random_uuid(),
    '87200',
    'Developer',
    'developer',
    'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'EPCM',
    'Engineering Procurement Construction Management',
    87200,
    p.page_id,
    true
FROM pages p
WHERE p.page_prefix = '00872' 
  AND p.is_active = true
  AND NOT EXISTS (SELECT 1 FROM pages WHERE page_prefix = '87200');

-- Insert Director: Finance page
INSERT INTO pages (
    page_id, 
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organization_id, 
    organisation_name, 
    sector_name, 
    display_order, 
    parent_page_id, 
    is_active
) 
SELECT 
    gen_random_uuid(),
    '88401',
    'Director: Finance',
    'director-finance',
    'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'EPCM',
    'Engineering Procurement Construction Management',
    8841,
    p.page_id,
    true
FROM pages p
WHERE p.page_prefix = '00875' 
  AND p.is_active = true
  AND NOT EXISTS (SELECT 1 FROM pages WHERE page_prefix = '88401');

-- Step 4: Verification - check all sections have pages
SELECT 
    s.section_key,
    s.title,
    s.sector,
    s.display_order,
    COALESCE(p.page_count, 0) as page_count,
    CASE 
        WHEN COALESCE(p.page_count, 0) > 0 THEN '✅ Has pages'
        ELSE '❌ Missing pages'
    END as status
FROM accordion_sections s
LEFT JOIN (
    SELECT page_prefix, COUNT(*) as page_count
    FROM pages 
    WHERE is_active = true
    GROUP BY page_prefix
) p ON p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
WHERE s.is_active = true
ORDER BY s.display_order;

-- Step 5: Final verification - show all pages created
SELECT 
    page_id,
    page_prefix,
    page_name,
    page_slug,
    organisation_name,
    sector_name,
    display_order,
    parent_page_id
FROM pages 
WHERE page_prefix IN ('87502', '20501', '20502', '87200', '88401')
ORDER BY page_prefix;
