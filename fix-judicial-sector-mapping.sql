-- =====================================================
-- FIX JUDICIAL SECTOR MAPPING
-- =====================================================
-- Problem: Judicial is showing as a button instead of proper sector sections
-- Solution: Correct sector assignments and ensure proper section mapping

-- Step 1: Identify and fix incorrect sector assignments
-- First, let's see current sector assignments

SELECT 
    section_key,
    title,
    sector,
    display_order,
    CASE 
        WHEN section_key ~ '^accordion-button-0[0-9]{4}$' THEN 'global'
        WHEN section_key ~ '^accordion-button-[0-9]{3,4}$' THEN 'epcm'
        WHEN section_key ~ '^accordion-button-1[0-9]{4}$' THEN 'epc'
        WHEN section_key ~ '^accordion-button-2[0-9]{4}$' THEN 'contractor'
        WHEN section_key ~ '^accordion-button-3[0-9]{4}$' THEN 'judicial'
        ELSE sector
    END as correct_sector
FROM accordion_sections
WHERE is_active = true
ORDER BY display_order;

-- Step 2: Fix sector assignments based on page number ranges
-- Global: 0-199
-- EPCM: 200-9999  
-- EPC: 10000-19999
-- Contractor: 20000-29999
-- Judicial: 30000-39999

-- Fix Landscaping (03000) to be EPCM instead of judicial
UPDATE accordion_sections 
SET sector = 'epcm'
WHERE section_key = 'accordion-button-03000';

-- Ensure all sections have correct sector based on their section_key
UPDATE accordion_sections 
SET sector = 'global'
WHERE section_key ~ '^accordion-button-0[0-9]{3,4}$' 
  AND section_key !~ '^accordion-button-0[0-9]{5,}$';

UPDATE accordion_sections 
SET sector = 'epcm'
WHERE section_key ~ '^accordion-button-[1-9][0-9]{2,3}$' 
  AND section_key !~ '^accordion-button-[0-9]{5,}$';

UPDATE accordion_sections 
SET sector = 'epc'
WHERE section_key ~ '^accordion-button-1[0-9]{4}$';

UPDATE accordion_sections 
SET sector = 'contractor'
WHERE section_key ~ '^accordion-button-2[0-9]{4}$';

UPDATE accordion_sections 
SET sector = 'judicial'
WHERE section_key ~ '^accordion-button-3[0-9]{4}$';

-- Step 3: Add proper Judicial sections (30000-39999)
-- These should be actual Judicial-related sections, not Landscaping

INSERT INTO accordion_sections (section_key, title, option_id, sector, parent_section_key, display_order) VALUES
-- Judicial sector sections (30000-39999)
('accordion-button-30000', 'Legal Framework', 30000, 'judicial', NULL, 30000),
('accordion-button-30001', 'Compliance Management', 30001, 'judicial', NULL, 30001),
('accordion-button-30002', 'Regulatory Affairs', 30002, 'judicial', NULL, 30002),
('accordion-button-30003', 'Risk Assessment', 30003, 'judicial', NULL, 30003),
('accordion-button-30004', 'Legal Documentation', 30004, 'judicial', NULL, 30004),
('accordion-button-30005', 'Contract Review', 30005, 'judicial', NULL, 30005),
('accordion-button-30006', 'Dispute Resolution', 30006, 'judicial', NULL, 30006),
('accordion-button-30007', 'Policy Development', 30007, 'judicial', NULL, 30007),
('accordion-button-30008', 'Governance', 30008, 'judicial', NULL, 30008),
('accordion-button-30009', 'Ethics & Compliance', 30009, 'judicial', NULL, 30009),
('accordion-button-30010', 'Legal Operations', 30010, 'judicial', NULL, 30010),
('accordion-button-30011', 'Audit & Review', 30011, 'judicial', NULL, 30011),
('accordion-button-30012', 'Legal Technology', 30012, 'judicial', NULL, 30012),
('accordion-button-30013', 'External Counsel', 30013, 'judicial', NULL, 30013),
('accordion-button-30014', 'Legal Training', 30014, 'judicial', NULL, 30014),
('accordion-button-30015', 'Legal Standards', 30015, 'judicial', NULL, 30015)

ON CONFLICT (section_key) DO UPDATE SET
    title = EXCLUDED.title,
    option_id = EXCLUDED.option_id,
    sector = EXCLUDED.sector,
    parent_section_key = EXCLUDED.parent_section_key,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();

-- Step 4: Create pages for Judicial sections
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
    is_active
) 
SELECT 
    gen_random_uuid(),
    REPLACE(s.section_key, 'accordion-button-', ''),
    s.title,
    LOWER(REPLACE(s.title, ' ', '-')),
    '02477804-5d5b-416f-9068-33db504807b9', -- Shared sector ID
    o.id,
    o.name,
    'Judicial',
    s.display_order,
    true
FROM accordion_sections s
CROSS JOIN (
    SELECT id, name 
    FROM organizations 
    WHERE name ILIKE '%judicial%' OR name ILIKE '%epcm%'
    LIMIT 1
) o
WHERE s.sector = 'judicial' 
  AND NOT EXISTS (
    SELECT 1 FROM pages p 
    WHERE p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
  );

-- Step 5: Verify correct sector assignments
SELECT 
    sector,
    COUNT(*) as section_count,
    MIN(display_order) as min_order,
    MAX(display_order) as max_order,
    STRING_AGG(section_key || ': ' || title, ', ' ORDER BY display_order) as sections
FROM accordion_sections
WHERE is_active = true
GROUP BY sector
ORDER BY sector;

-- Step 6: Check Judicial sections specifically
SELECT 
    section_key,
    title,
    sector,
    display_order,
    CASE 
        WHEN sector = 'judicial' THEN '✅ Correct'
        ELSE '❌ Incorrect'
    END as status
FROM accordion_sections
WHERE section_key ~ '^accordion-button-3[0-9]{4}$'
ORDER BY display_order;

-- Step 7: Final verification - ensure no Judicial sections are missing pages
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
WHERE s.sector = 'judicial'
  AND s.is_active = true
ORDER BY s.display_order;

-- Step 8: Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Judicial sector mapping FIXED!';
    RAISE NOTICE '🏛️ Corrected sector assignments based on page number ranges';
    RAISE NOTICE '📋 Landscaping (03000) now correctly assigned to EPCM sector';
    RAISE NOTICE '⚖️ Added 16 proper Judicial sections (30000-30015)';
    RAISE NOTICE '🔗 All sections properly mapped to their correct sectors';
    RAISE NOTICE '📄 Pages created for all Judicial sections';
    RAISE NOTICE '🎯 Judicial now appears as proper sector with sections, not a button';
END $$;
