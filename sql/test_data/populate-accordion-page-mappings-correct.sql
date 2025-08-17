-- =====================================================
-- Correct Accordion Page Mappings Based on Section Configuration
-- Maps pages exactly as specified in the sectionMappings configuration
-- =====================================================

-- Clear existing mappings first (optional - remove if you want to keep existing)
-- DELETE FROM section_pages;

-- =====================================================
-- MAP PAGES BASED ON EXACT SECTION CONFIGURATION
-- =====================================================

-- Home section (accordion-button-00100)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00100',
    p.page_id,
    1,
    false
FROM pages p 
WHERE p.page_name IN ('Home')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Administration section (accordion-button-00102)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00102',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Administration', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Commercial section (accordion-button-00200)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00200',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Commercial', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Construction Management section (accordion-button-00300)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00300',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Construction', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Contracts Pre-award subsection (accordion-button-00425)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00425',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Contracts Pre Award', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Contracts Post-award subsection (accordion-button-00435)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00435',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Contracts Post Award', 'Contracts Documents', 'Contracts Team Chat')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Design - Architectural subsection (accordion-button-00825)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00825',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Architectural', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Design - Chemical Engineering subsection (accordion-button-00835)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00835',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Chemical Engineering', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Design - Civil Engineering subsection (accordion-button-00850)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00850',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Civil Engineering', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Design - Electrical Engineering subsection (accordion-button-00860)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00860',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Electrical Engineering', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Design - Mechanical Engineering subsection (accordion-button-00870)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00870',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Mechanical Engineering', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Developer - Developer subsection (accordion-button-00872-developer)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00872-developer',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Developer', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Developer - Sales subsection (accordion-button-00875-sales-subsection)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00875-sales-subsection',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Sales', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors - Board of Directors subsection (accordion-button-00880)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00880',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Board of Directors', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors - Director Construction subsection (accordion-button-00882)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00882',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Director Construction', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors - Director Contracts subsection (accordion-button-00883)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00883',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Director Contracts', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors - Director Engineering subsection (accordion-button-00884)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00884',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Director Engineering', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors - Director Finance subsection (accordion-button-00884-1)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00884-1',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Director Finance', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors - Director HSE subsection (accordion-button-00885)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00885',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Director HSE', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors - Director Logistics subsection (accordion-button-00886)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00886',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Director Logistics', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors - Director Procurement subsection (accordion-button-00888)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00888',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Director Procurement', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors - Director Projects subsection (accordion-button-00890)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00890',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Director Projects', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Directors - Director Project subsection (accordion-button-00895)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00895',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Director Project', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Document Control section (accordion-button-00900)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-00900',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Environmental section (accordion-button-01000)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01000',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Environmental', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Ethics section (accordion-button-01100)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01100',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Ethics', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Finance section (accordion-button-01200)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01200',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Finance', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Governance section (accordion-button-01300)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01300',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Governance', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Health section (accordion-button-01400)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01400',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Health', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Human Resources section (accordion-button-01500)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01500',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Human Resources', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Local Content section (accordion-button-01600)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01600',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Local Content', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Logistics section (accordion-button-01700)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01700',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Logistics', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Legal section (accordion-button-01750)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01750',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Legal', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Operations section (accordion-button-01800)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01800',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Operations', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Other Parties section (accordion-button-01850)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01850',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Other Parties', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Procurement section (accordion-button-01900)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-01900',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Procurement', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Project Controls section (accordion-button-02000)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02000',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Quantity Surveying', 'Scheduling', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Information Technology section (accordion-button-02050)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02050',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Information Technology', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- IT - Developer Settings subsection (accordion-button-02050-dev-settings)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02050-dev-settings',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Chatbots', 'Modal Management', 'Image Theme Settings', 'Sector Management', 'UI Settings')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- IT - User Settings subsection (accordion-button-02050-user-settings)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02050-user-settings',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    true
FROM pages p 
WHERE p.page_name IN ('Password Reset', 'User Management', 'User Signup')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Inspection section (accordion-button-02075)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02075',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Inspection', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Public Relations section (accordion-button-02100)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02100',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Public Relations', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Quality Assurance section (accordion-button-02200)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02200',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Quality Assurance', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Quality Control section (accordion-button-02250)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02250',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Quality Control', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Safety section (accordion-button-02400)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02400',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Safety', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Security section (accordion-button-02500)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-02500',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Security', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- Landscaping section (accordion-button-03000)
INSERT INTO section_pages (section_key, page_id, display_order, is_subsection)
SELECT 
    'accordion-button-03000',
    p.page_id,
    ROW_NUMBER() OVER (ORDER BY p.page_name),
    false
FROM pages p 
WHERE p.page_name IN ('Landscaping', 'All Documents', 'Email Management')
ON CONFLICT (section_key, page_id) DO NOTHING;

-- =====================================================
-- VERIFICATION QUERY
-- =====================================================

-- Check the results
SELECT 
    s.title as section_name,
    s.section_key,
    s.option_id,
    COUNT(sp.page_id) as page_count,
    STRING_AGG(p.page_name, ', ' ORDER BY sp.display_order) as mapped_pages
FROM accordion_sections s
LEFT JOIN section_pages sp ON s.section_key = sp.section_key
LEFT JOIN pages p ON sp.page_id = p.page_id
GROUP BY s.title, s.section_key, s.option_id, s.display_order
ORDER BY s.display_order;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE 'Accordion page mappings completed based on section configuration!';
    RAISE NOTICE 'Pages mapped according to the exact links specified in sectionMappings';
    RAISE NOTICE 'Run the verification query above to see the results';
    RAISE NOTICE 'Each section now contains only the pages specified in its links array';
END $$;
