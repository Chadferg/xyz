-- Fix accordion sector mapping issues - FINAL VERSION
-- This script addresses the sector name mismatch and creates missing pages with proper data types

-- Step 1: Check current table structure
SELECT column_name, data_type, character_maximum_length 
FROM information_schema.columns 
WHERE table_name = 'pages' 
  AND column_name IN ('page_id', 'page_prefix', 'page_name', 'page_slug');

-- Step 2: Create missing pages with correct data types
-- Using proper UUIDs and respecting column constraints

-- For Sales subsection (00875-sales-subsection) - using shorter prefix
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
) VALUES (
    gen_random_uuid(),
    '87502',  -- Shorter prefix to fit varchar(6)
    'Sales',
    'sales',
    'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'EPCM',
    'Engineering Procurement Construction Management',
    87202,
    NULL,
    true
) ON CONFLICT DO NOTHING;

-- For Developer settings (02050-dev-settings) - using shorter prefix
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
) VALUES (
    gen_random_uuid(),
    '20501',  -- Shorter prefix
    'Developer Settings',
    'developer-settings',
    '02477804-5d5b-416f-9068-33db504807b9',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'Shared',
    'Shared',
    20501,
    '02050',
    true
) ON CONFLICT DO NOTHING;

-- For User settings (02050-user-settings) - using shorter prefix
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
) VALUES (
    gen_random_uuid(),
    '20502',  -- Shorter prefix
    'User Settings',
    'user-settings',
    '02477804-5d5b-416f-9068-33db504807b9',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'Shared',
    'Shared',
    20502,
    '02050',
    true
) ON CONFLICT DO NOTHING;

-- For Developer subsection (00872-developer) - using shorter prefix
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
) VALUES (
    gen_random_uuid(),
    '87200',  -- Shorter prefix
    'Developer',
    'developer',
    'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'EPCM',
    'Engineering Procurement Construction Management',
    87200,
    '00872',
    true
) ON CONFLICT DO NOTHING;

-- For Director: Finance (00884-1) - using shorter prefix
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
) VALUES (
    gen_random_uuid(),
    '88401',  -- Shorter prefix
    'Director: Finance',
    'director-finance',
    'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'EPCM',
    'Engineering Procurement Construction Management',
    8841,
    '00875',
    true
) ON CONFLICT DO NOTHING;

-- Step 3: Alternative approach - update existing pages to match section prefixes
-- Instead of creating new pages, let's check if we can map existing pages

-- Step 4: Verification query to check current state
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

-- Step 5: Check table constraints
SELECT 
    column_name, 
    data_type, 
    character_maximum_length,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'pages' 
ORDER BY ordinal_position;

-- Step 6: Check existing page prefixes to understand the format
SELECT DISTINCT page_prefix, COUNT(*) 
FROM pages 
WHERE is_active = true 
GROUP BY page_prefix 
ORDER BY page_prefix;

-- Step 7: Create a mapping view to help with debugging
CREATE OR REPLACE VIEW accordion_section_page_mapping AS
SELECT 
    s.section_key,
    s.title,
    s.sector,
    s.display_order,
    p.page_id,
    p.page_prefix,
    p.page_name,
    p.page_slug,
    CASE 
        WHEN p.page_id IS NOT NULL THEN '✅ Mapped'
        ELSE '❌ Unmapped'
    END as mapping_status
FROM accordion_sections s
LEFT JOIN pages p ON p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
WHERE s.is_active = true
ORDER BY s.display_order;

-- Step 8: Query to show the final mapping
SELECT * FROM accordion_section_page_mapping;
