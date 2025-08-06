-- Fixed script to handle UUID company_id conversion
-- First, ensure we have the required UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Insert document types for all companies that don't already have them
-- Using explicit type casting for UUID comparison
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
    c.id::uuid as company_id, -- Explicit UUID casting
    1 as auto_increment_start,
    1 as auto_increment_current,
    true as is_active
FROM document_types_by_discipline dt
CROSS JOIN companies c
WHERE dt.company_id = '00000000-0000-0000-0000-000000000001' -- Sample UUID for company 1
  AND dt.discipline_code = '00435'
  AND NOT EXISTS (
    SELECT 1 FROM document_types_by_discipline dt2 
    WHERE dt2.discipline_code = dt.discipline_code 
      AND dt2.document_type = dt.document_type 
      AND dt2.company_id::text = c.id::text -- Compare as text to avoid type issues
      AND dt2.organization_id = dt.organization_id
  );

-- Verify the results
SELECT 
    company_id,
    COUNT(*) as document_type_count,
    STRING_AGG(document_type_code, ', ' ORDER BY document_type_code) as document_types
FROM document_types_by_discipline 
WHERE discipline_code = '00435' 
  AND organization_id = 'org-organisations-epcm-uuid'
GROUP BY company_id 
ORDER BY company_id;
