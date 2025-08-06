-- Modified version to work with UUIDs directly
-- Insert document types for missing company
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
    '9d034814-cce1-4c7d-a7c3-576671f4e009' as company_id,
    1 as auto_increment_start,
    1 as auto_increment_current,
    true as is_active
FROM document_types_by_discipline dt
WHERE dt.company_id = '50a4dab9-bd07-40cd-8f16-25606df6c0d4'
  AND dt.discipline_code = '00435'
  AND NOT EXISTS (
    SELECT 1 FROM document_types_by_discipline existing
    WHERE existing.discipline_code = dt.discipline_code
      AND existing.document_type = dt.document_type
      AND existing.company_id = '9d034814-cce1-4c7d-a7c3-576671f4e009'
      AND existing.organization_id = dt.organization_id
  );

-- Verify results for the missing company
SELECT * FROM document_types_by_discipline
WHERE company_id = '9d034814-cce1-4c7d-a7c3-576671f4e009'
AND discipline_code = '00435';
