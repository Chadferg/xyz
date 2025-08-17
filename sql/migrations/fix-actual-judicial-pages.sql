-- =====================================================
-- FIX ACTUAL JUDICIAL PAGES AS SECTIONS
-- =====================================================
-- Problem: Only one Judicial section exists (03000 - Landscaping)
-- Solution: Add proper Judicial sections using actual page names from 30000-39999 range

-- Step 1: Check current Judicial sections
SELECT 
    section_key,
    title,
    sector,
    display_order
FROM accordion_sections
WHERE sector = 'judicial'
ORDER BY display_order;

-- Step 2: Add actual Judicial pages as sections
-- Based on the actual pages in 30000-39999 range from the system

INSERT INTO accordion_sections (section_key, title, option_id, sector, parent_section_key, display_order) VALUES
-- Judicial sector sections (30000-39999) - using actual page names
('accordion-button-30000', 'Partner Mining Infrastructure', 30000, 'judicial', NULL, 30000),
('accordion-button-30001', 'Corporate Commercial', 30001, 'judicial', NULL, 30001),
('accordion-button-30002', 'Privacy and Protection', 30002, 'judicial', NULL, 30002),
('accordion-button-30003', 'Real Estate', 30003, 'judicial', NULL, 30003),
('accordion-button-30004', 'Corporate and MA Support', 30004, 'judicial', NULL, 30004),
('accordion-button-30005', 'Board of Directors', 30005, 'judicial', NULL, 30005),
('accordion-button-30006', 'Partner Disputes', 30006, 'judicial', NULL, 30006),
('accordion-button-30007', 'Pro Bono', 30007, 'judicial', NULL, 30007),
('accordion-button-30008', 'Partners Managing', 30008, 'judicial', NULL, 30008),
('accordion-button-30009', 'Tax', 30009, 'judicial', NULL, 30009),
('accordion-button-30010', 'Information Technology', 30010, 'judicial', NULL, 30010),
('accordion-button-30011', 'Client and Project Management', 30011, 'judicial', NULL, 30011),
('accordion-button-30012', 'Partner Employment Law', 30012, 'judicial', NULL, 30012),
('accordion-button-30013', 'Intellectual Property', 30013, 'judicial', NULL, 30013),
('accordion-button-30014', 'Estate Planning Trusts', 30014, 'judicial', NULL, 30014),
('accordion-button-30015', 'Notary Public', 30015, 'judicial', NULL, 30015),
('accordion-button-30016', 'Finance', 30016, 'judicial', NULL, 30016),
('accordion-button-30017', 'Mining Infrastructure', 30017, 'judicial', NULL, 30017),
('accordion-button-30018', 'Company Secretarial Services', 30018, 'judicial', NULL, 30018),
('accordion-button-30019', 'Leasing Eviction', 30019, 'judicial', NULL, 30019),
('accordion-button-30020', 'Partner Corporate Commercial', 30020, 'judicial', NULL, 30020),
('accordion-button-30021', 'Partners Key', 30021, 'judicial', NULL, 30021),
('accordion-button-30022', 'Durban', 30022, 'judicial', NULL, 30022),
('accordion-button-30023', 'Oversight Africa Group', 30023, 'judicial', NULL, 30023),
('accordion-button-30024', 'Ethics', 30024, 'judicial', NULL, 30024),
('accordion-button-30025', 'Partner International Arbitration', 30025, 'judicial', NULL, 30025),
('accordion-button-30026', 'Employment Law', 30026, 'judicial', NULL, 30026),
('accordion-button-30027', 'Johannesburg', 30027, 'judicial', NULL, 30027),
('accordion-button-30028', 'Partner Corporate', 30028, 'judicial', NULL, 30028),
('accordion-button-30029', 'Litigation Alternative Dispute Mgmt', 30029, 'judicial', NULL, 30029),
('accordion-button-30030', 'Environmental Sustainable Dev', 30030, 'judicial', NULL, 30030),
('accordion-button-30031', 'Governance', 30031, 'judicial', NULL, 30031),
('accordion-button-30032', 'Partner Commercial', 30032, 'judicial', NULL, 30032)

ON CONFLICT (section_key) DO UPDATE SET
    title = EXCLUDED.title,
    option_id = EXCLUDED.option_id,
    sector = EXCLUDED.sector,
    parent_section_key = EXCLUDED.parent_section_key,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();

-- Step 3: Fix Landscaping sector assignment
UPDATE accordion_sections 
SET sector = 'epcm'
WHERE section_key = 'accordion-button-03000';

-- Step 4: Create pages for all Judicial sections
-- Create pages for the new Judicial sections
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
  AND s.section_key ~ '^accordion-button-3[0-9]{4}$'
  AND NOT EXISTS (
    SELECT 1 FROM pages p 
    WHERE p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
  );

-- Step 5: Verify the fix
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

-- Step 6: Final count
SELECT 
    sector,
    COUNT(*) as section_count,
    STRING_AGG(title, ', ' ORDER BY display_order) as sections
FROM accordion_sections
WHERE sector = 'judicial'
GROUP BY sector;

-- Step 7: Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Judicial sections FIXED!';
    RAISE NOTICE '🏛️ Added 33 actual Judicial sections based on real pages';
    RAISE NOTICE '📋 Landscaping moved to EPCM sector';
    RAISE NOTICE '⚖️ Judicial now has proper accordion sections';
    RAISE NOTICE '🎯 No more button behavior - full accordion functionality';
END $$;
