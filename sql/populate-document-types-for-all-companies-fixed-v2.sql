-- Version 2 - handles mixed UUID (companies) and integer (document_types) IDs
-- First get the integer ID for company 1 (first 8 chars of UUID as hex)
WITH company1_id AS (
  SELECT 
    ('x' || substr(id::text, 1, 8))::bit(32)::int as int_id
  FROM companies 
  WHERE name = 'Test Company' -- Or use specific UUID if known
  LIMIT 1
)

-- Insert document types for all companies
INSERT INTO document_types_by_discipline (
    discipline_code,
    discipline_name,
    document_type,
    document_type_code,
    numbering_pattern,
    numbering_explanation,
    organization_id,
    company_id,
    auto_increment_start,
    auto_increment_current,
    is_active
)
SELECT 
    dt.discipline_code,
    dt.discipline_name,
    dt.document_type,
    dt.document_type_code,
    dt.numbering_pattern,
    dt.numbering_explanation,
    dt.organization_id,
    ('x' || substr(c.id::text, 1, 8))::bit(32)::int as company_id, -- Convert UUID to int
    1 as auto_increment_start,
    1 as auto_increment_current,
    true as is_active
FROM document_types_by_discipline dt
CROSS JOIN companies c
JOIN company1_id ci ON dt.company_id = ci.int_id
WHERE dt.discipline_code = '00435'
  AND NOT EXISTS (
    SELECT 1 FROM document_types_by_discipline dt2 
    WHERE dt2.discipline_code = dt.discipline_code 
      AND dt2.document_type = dt.document_type 
      AND dt2.company_id = ('x' || substr(c.id::text, 1, 8))::bit(32)::int
      AND dt2.organization_id = dt.organization_id
  );

-- Verify results
SELECT 
    company_id,
    COUNT(*) as document_type_count,
    STRING_AGG(document_type_code, ', ' ORDER BY document_type_code) as document_types
FROM document_types_by_discipline 
WHERE discipline_code = '00435' 
  AND organization_id = 'org-organisations-epcm-uuid'
GROUP BY company_id 
ORDER BY company_id;
