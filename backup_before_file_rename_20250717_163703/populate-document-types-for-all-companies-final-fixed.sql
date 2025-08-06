-- Final fixed version using temporary table for ID mapping
-- Create temporary table for UUID to integer mapping
CREATE TEMPORARY TABLE temp_company_mapping AS
SELECT 
  id as uuid_id,
  ('x' || substr(id::text, 1, 8))::bit(32)::int as int_id
FROM companies
WHERE id IN (
  '50a4dab9-bd07-40cd-8f16-25606df6c0d4', -- Company One
  '178234c0-ae67-4155-8563-15b4f646b57a', -- Company Two
  '775761bc-75f5-4096-9db5-13976931f95f', -- Company Three
  '1459bd32-4be4-4a15-b053-4f8978fe9edc', -- Company Four
  '474990f4-7cbe-4243-b24f-ae54be9a2892', -- Company Five
  '7fdcbf5a-9bc9-4b2e-bfcc-45f718a182e4'  -- Company Six
);

-- Insert document types using reference company (Company One)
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
    cm.int_id as company_id,
    1 as auto_increment_start,
    1 as auto_increment_current,
    true as is_active
FROM document_types_by_discipline dt
CROSS JOIN temp_company_mapping cm
WHERE dt.company_id = (SELECT int_id FROM temp_company_mapping WHERE uuid_id = '50a4dab9-bd07-40cd-8f16-25606df6c0d4')
  AND dt.discipline_code = '00435'
  AND NOT EXISTS (
    SELECT 1 FROM document_types_by_discipline existing
    WHERE existing.discipline_code = dt.discipline_code
      AND existing.document_type = dt.document_type
      AND existing.company_id = cm.int_id
      AND existing.organization_id = dt.organization_id
  );

-- Verify results for Company Two
SELECT * FROM document_types_by_discipline
WHERE company_id = (SELECT int_id FROM temp_company_mapping WHERE uuid_id = '178234c0-ae67-4155-8563-15b4f646b57a')
AND discipline_code = '00435';

-- Clean up
DROP TABLE temp_company_mapping;
