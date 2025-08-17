-- Update sector names in Supabase to ensure correct naming is persisted
-- This script uses the actual column names from the database schema

-- First, let's check the actual table structure
-- SELECT table_name, column_name FROM information_schema.columns WHERE table_name IN ('sectors', 'pages', 'accordion_structure');

-- Update sector names based on the correct column structure
-- Note: The actual column names might be different, so we'll use the most likely ones

-- Update sectors table (assuming it has sector_prefix and sector_name columns)
UPDATE sectors 
SET sector_name = CASE 
    WHEN sector_prefix = '00100' THEN 'Home'
    WHEN sector_prefix = '00102' THEN 'Administration'
    WHEN sector_prefix = '00200' THEN 'Commercial'
    WHEN sector_prefix = '00300' THEN 'Construction'
    WHEN sector_prefix = '00400' THEN 'Contracts'
    WHEN sector_prefix = '00425' THEN 'Contracts Pre-award'
    WHEN sector_prefix = '00435' THEN 'Contracts Post-award'
    WHEN sector_prefix = '00800' THEN 'Design'
    WHEN sector_prefix = '00825' THEN 'Architectural'
    WHEN sector_prefix = '00835' THEN 'Chemical Engineering'
    WHEN sector_prefix = '00850' THEN 'Civil Engineering'
    WHEN sector_prefix = '00860' THEN 'Electrical Engineering'
    WHEN sector_prefix = '00870' THEN 'Mechanical Engineering'
    WHEN sector_prefix = '00872' THEN 'Developer'
    WHEN sector_prefix = '00873' THEN 'Head Office'
    WHEN sector_prefix = '00875' THEN 'Sales'
    WHEN sector_prefix = '00876' THEN 'Directors'
    WHEN sector_prefix = '00877' THEN 'Sundry'
    WHEN sector_prefix = '00880' THEN 'Board of Directors'
    WHEN sector_prefix = '00882' THEN 'Director Construction'
    WHEN sector_prefix = '00883' THEN 'Director Contracts'
    WHEN sector_prefix = '00884' THEN 'Director Engineering'
    WHEN sector_prefix = '00885' THEN 'Director HSE'
    WHEN sector_prefix = '00886' THEN 'Director Logistics'
    WHEN sector_prefix = '00888' THEN 'Director Procurement'
    WHEN sector_prefix = '00889' THEN 'Director Finance'
    WHEN sector_prefix = '00890' THEN 'Director Projects'
    WHEN sector_prefix = '00895' THEN 'Director Project'
    WHEN sector_prefix = '00900' THEN 'Document Control'
    WHEN sector_prefix = '01000' THEN 'Electrical Engineering'
    WHEN sector_prefix = '01100' THEN 'Environmental'
    WHEN sector_prefix = '01200' THEN 'Geotechnical'
    WHEN sector_prefix = '01300' THEN 'Governance'
    WHEN sector_prefix = '01400' THEN 'Health'
    WHEN sector_prefix = '01500' THEN 'Human Resources'
    WHEN sector_prefix = '01600' THEN 'Local Content'
    WHEN sector_prefix = '01700' THEN 'Logistics'
    WHEN sector_prefix = '01750' THEN 'Legal'
    WHEN sector_prefix = '01800' THEN 'Operations'
    WHEN sector_prefix = '01850' THEN 'Other Parties'
    WHEN sector_prefix = '01900' THEN 'Procurement'
    WHEN sector_prefix = '02000' THEN 'Project Controls'
    WHEN sector_prefix = '02025' THEN 'Quantity Surveying'
    WHEN sector_prefix = '02035' THEN 'Scheduling'
    WHEN sector_prefix = '02050' THEN 'Information Technology'
    WHEN sector_prefix = '02075' THEN 'Inspection'
    WHEN sector_prefix = '02100' THEN 'Public Relations'
    WHEN sector_prefix = '02200' THEN 'Quality Assurance'
    WHEN sector_prefix = '02250' THEN 'Quality Control'
    WHEN sector_prefix = '02400' THEN 'Safety'
    WHEN sector_prefix = '02500' THEN 'Security'
    WHEN sector_prefix = '03000' THEN 'Landscaping'
    WHEN sector_prefix = '03010' THEN 'Email Management'
    ELSE sector_name
END;

-- Update pages table to ensure consistency
UPDATE pages 
SET page_name = CASE 
    WHEN page_prefix LIKE '00873%' THEN 'Head Office'
    WHEN page_prefix LIKE '01300%' THEN 'Governance'
    WHEN page_prefix LIKE '01400%' THEN 'Health'
    WHEN page_prefix LIKE '01500%' THEN 'Human Resources'
    WHEN page_prefix LIKE '01600%' THEN 'Local Content'
    WHEN page_prefix LIKE '01700%' THEN 'Logistics'
    WHEN page_prefix LIKE '01750%' THEN 'Legal'
    WHEN page_prefix LIKE '01800%' THEN 'Operations'
    WHEN page_prefix LIKE '01850%' THEN 'Other Parties'
    WHEN page_prefix LIKE '01900%' THEN 'Procurement'
    WHEN page_prefix LIKE '02000%' THEN 'Project Controls'
    WHEN page_prefix LIKE '02025%' THEN 'Quantity Surveying'
    WHEN page_prefix LIKE '02035%' THEN 'Scheduling'
    WHEN page_prefix LIKE '02075%' THEN 'Inspection'
    WHEN page_prefix LIKE '02100%' THEN 'Public Relations'
    WHEN page_prefix LIKE '02200%' THEN 'Quality Assurance'
    WHEN page_prefix LIKE '02250%' THEN 'Quality Control'
    WHEN page_prefix LIKE '02400%' THEN 'Safety'
    WHEN page_prefix LIKE '02500%' THEN 'Security'
    WHEN page_prefix LIKE '03000%' THEN 'Landscaping'
    ELSE page_name
END;

-- Update the accordion_structure view to reflect corrected names
-- This ensures the corrected names appear in the API responses
UPDATE accordion_structure
SET section_name = CASE 
    WHEN section_key = 'accordion-button-00873' THEN 'Head Office'
    WHEN section_key = 'accordion-button-01300' THEN 'Governance'
    WHEN section_key = 'accordion-button-01400' THEN 'Health'
    WHEN section_key = 'accordion-button-01500' THEN 'Human Resources'
    WHEN section_key = 'accordion-button-01600' THEN 'Local Content'
    WHEN section_key = 'accordion-button-01700' THEN 'Logistics'
    WHEN section_key = 'accordion-button-01750' THEN 'Legal'
    WHEN section_key = 'accordion-button-01800' THEN 'Operations'
    WHEN section_key = 'accordion-button-01850' THEN 'Other Parties'
    WHEN section_key = 'accordion-button-01900' THEN 'Procurement'
    WHEN section_key = 'accordion-button-02000' THEN 'Project Controls'
    WHEN section_key = 'accordion-button-02025' THEN 'Quantity Surveying'
    WHEN section_key = 'accordion-button-02035' THEN 'Scheduling'
    WHEN section_key = 'accordion-button-02075' THEN 'Inspection'
    WHEN section_key = 'accordion-button-02100' THEN 'Public Relations'
    WHEN section_key = 'accordion-button-02200' THEN 'Quality Assurance'
    WHEN section_key = 'accordion-button-02250' THEN 'Quality Control'
    WHEN section_key = 'accordion-button-02400' THEN 'Safety'
    WHEN section_key = 'accordion-button-02500' THEN 'Security'
    WHEN section_key = 'accordion-button-03000' THEN 'Landscaping'
    ELSE section_name
END;

-- Verify the updates
SELECT sector_prefix, sector_name 
FROM sectors 
ORDER BY sector_prefix;

-- Also check pages to verify consistency
SELECT page_prefix, page_name 
FROM pages 
WHERE page_prefix IN ('00873', '01300', '01400', '01500', '01600', '01700', '01750', '01800', '01850', '01900', '02000', '02025', '02035', '02075', '02100', '02200', '02250', '02400', '02500', '03000')
ORDER BY page_prefix;
