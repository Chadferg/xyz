-- Verify data relationships and UUID to integer conversion
SELECT 
  c.id AS company_uuid,
  c.name AS company_name,
  d.company_id AS company_int_id,
  -- Verify UUID to integer conversion (first 8 chars of UUID as hex)
  (parseInt(SUBSTRING(c.id::text, 1, 8), 16) = d.company_id) AS conversion_valid,
  d.document_type,
  d.discipline_name,
  d.numbering_explanation,
  p.id AS project_uuid,
  p.name AS project_name
FROM companies c
JOIN document_types_by_discipline d ON d.company_id = 1428571424
JOIN projects p ON p.company_id = c.id
WHERE c.id = '550e8400-e29b-41d4-a716-446655440000';
