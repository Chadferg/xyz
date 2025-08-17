-- Fix accordion sector mapping issues - FIXED VERSION
-- This script addresses the sector name mismatch and creates missing pages with proper UUIDs

-- Step 1: Create sector mapping table (if not exists)
CREATE TABLE IF NOT EXISTS sector_mapping (
    accordion_sector VARCHAR(50) PRIMARY KEY,
    page_sector_name VARCHAR(100) NOT NULL
);

-- Step 2: Insert sector mappings
INSERT INTO sector_mapping (accordion_sector, page_sector_name) VALUES
    ('epcm', 'Engineering Procurement Construction Management'),
    ('epc', 'Engineering Procurement Construction Management'),
    ('contractor', 'Contractor'),
    ('judicial', 'Judicial'),
    ('global', 'Shared')
ON CONFLICT (accordion_sector) DO NOTHING;

-- Step 3: Create missing pages for sections that don't have them
-- Using proper UUIDs for page_id fields

-- For Sales subsection (00875-sales-subsection)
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
    '00875-sales-subsection',
    'Sales',
    'sales',
    'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'Organisations - EPCM',
    'Engineering Procurement Construction Management',
    87202,
    NULL,
    true
) ON CONFLICT DO NOTHING;

-- For Developer settings (02050-dev-settings)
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
    '02050-dev-settings',
    'Developer Settings',
    'developer-settings',
    '02477804-5d5b-416f-9068-33db504807b9',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'Organisations - Shared',
    'Shared',
    20501,
    '02050',
    true
) ON CONFLICT DO NOTHING;

-- For User settings (02050-user-settings)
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
    '02050-user-settings',
    'User Settings',
    'user-settings',
    '02477804-5d5b-416f-9068-33db504807b9',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'Organisations - Shared',
    'Shared',
    20502,
    '02050',
    true
) ON CONFLICT DO NOTHING;

-- For Developer subsection (00872-developer)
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
    '00872-developer',
    'Developer',
    'developer',
    'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'Organisations - EPCM',
    'Engineering Procurement Construction Management',
    87200,
    '00872',
    true
) ON CONFLICT DO NOTHING;

-- For Director: Finance (00884-1)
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
    '00884-1',
    'Director: Finance',
    'director-finance',
    'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    '90cd635a-380f-4586-a3b7-a09103b6df94',
    'Organisations - EPCM',
    'Engineering Procurement Construction Management',
    8841,
    '00875',
    true
) ON CONFLICT DO NOTHING;

-- Step 4: Verification query to check the fix
SELECT 
    s.section_key,
    s.title,
    s.sector,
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

-- Step 5: Check which sections still need pages
SELECT 
    s.section_key,
    s.title,
    s.sector,
    s.display_order
FROM accordion_sections s
WHERE s.is_active = true
  AND NOT EXISTS (
    SELECT 1 FROM pages p 
    WHERE p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
      AND p.is_active = true
  )
ORDER BY s.display_order;
