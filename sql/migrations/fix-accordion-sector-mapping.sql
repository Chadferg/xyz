-- Fix accordion sector mapping issues
-- This script addresses the sector name mismatch between accordion_sections and pages

-- Step 1: Create sector mapping table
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
    ('global', 'Shared');

-- Step 3: Update accordion_sections to use consistent sector naming
-- (This is a reference table - we'll use the mapping in queries instead)

-- Step 4: Create missing pages for sections that don't have them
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
    '00875-sales-subsection',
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
);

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
    '02050-dev-settings',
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
);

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
    '02050-user-settings',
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
);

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
    '00872-developer',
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
);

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
    '00884-1',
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
);

-- Step 5: Update accordion_sections to ensure all sections have proper sector mapping
-- Verify all sections have correct sector associations
UPDATE accordion_sections 
SET sector = CASE 
    WHEN sector = 'epcm' THEN 'epcm'
    WHEN sector = 'epc' THEN 'epc'
    WHEN sector = 'contractor' THEN 'contractor'
    WHEN sector = 'judicial' THEN 'judicial'
    WHEN sector = 'global' THEN 'global'
    ELSE sector
END;

-- Step 6: Ensure all sections have organization mappings
-- These should already exist based on the provided mapping data

-- Step 7: Create a view for proper sector filtering
CREATE OR REPLACE VIEW accordion_sections_with_pages AS
SELECT 
    s.*,
    p.page_count,
    CASE 
        WHEN s.sector = 'epcm' THEN 'Engineering Procurement Construction Management'
        WHEN s.sector = 'epc' THEN 'Engineering Procurement Construction Management'
        WHEN s.sector = 'contractor' THEN 'Contractor'
        WHEN s.sector = 'judicial' THEN 'Judicial'
        WHEN s.sector = 'global' THEN 'Shared'
        ELSE s.sector
    END as mapped_sector_name
FROM accordion_sections s
LEFT JOIN (
    SELECT page_prefix, COUNT(*) as page_count
    FROM pages 
    WHERE is_active = true
    GROUP BY page_prefix
) p ON p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '');

-- Verification query
SELECT 
    s.section_key,
    s.title,
    s.sector,
    p.page_count,
    CASE 
        WHEN p.page_count > 0 THEN '✅ Has pages'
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
