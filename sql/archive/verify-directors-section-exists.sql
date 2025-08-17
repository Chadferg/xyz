-- Verify the Directors section exists and check its configuration
SELECT 
  id,
  section_key,
  title,
  display_order,
  sector,
  is_active,
  option_id
FROM accordion_sections 
WHERE section_key = 'accordion-button-00876';

-- Check if there are any other Directors-related sections
SELECT * FROM accordion_sections 
WHERE title LIKE '%Director%' OR section_key LIKE '%00876%';

-- Check the complete relationship between sections and pages
SELECT 
  s.section_key,
  s.title as section_title,
  s.display_order as section_order,
  s.sector,
  s.is_active as section_active,
  p.page_id,
  p.page_name,
  p.page_prefix,
  p.parent_page_id,
  p.display_order as page_order,
  p.organisation_name,
  p.sector_id,
  p.is_active as page_active
FROM accordion_sections s
LEFT JOIN pages p ON p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
WHERE s.section_key = 'accordion-button-00876'
   OR p.page_prefix LIKE '008%'
ORDER BY s.display_order, p.display_order;
