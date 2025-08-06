-- Comprehensive script to populate all standard document types for all organisations
-- Organisations are the primary entity for document numbering, not companies
-- Uses UUID format directly (no integer conversion)

-- Clear the table completely before recreation, including dependent tables
TRUNCATE document_types_by_discipline CASCADE;

-- Get all organisations that exist in the database with a valid company_id
WITH target_organisations AS (
    SELECT 
        o.id AS organisation_id,
        (SELECT id FROM companies LIMIT 1) AS company_id  -- Use first available company ID
    FROM organisations o
    WHERE o.id IS NOT NULL
),

-- Define standard document types for Contracts Post Award discipline
document_types AS (
    SELECT 
        '00435' AS discipline_code,
        'Contracts Post Award' AS discipline_name,
        document_type,
        document_type_code,
        '{DISCIPLINE_CODE}-{COMPANY_CODE}-{DOCUMENT_TYPE_CODE}-{AUTO_INCREMENT:4}' AS numbering_pattern,
        'Auto-generated document number with discipline, company, type and sequence' AS numbering_explanation
    FROM (VALUES
        ('Claim', 'CL'),
        ('Contract Agreement', 'CA'),
        ('Correspondence', 'CO'),
        ('Minutes of Meeting', 'MM'),
        ('Request for Quotation', 'RFQ'),
        ('Site Instruction', 'SI'),
        ('Variation Notice', 'VN')
    ) AS types(document_type, document_type_code)
)

-- Insert all standard document types for all target organisations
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
    to_org.organisation_id,  -- This is the organisation_id (org_id)
    to_org.company_id,
    1 AS auto_increment_start,
    1 AS auto_increment_current,
    true AS is_active
FROM document_types dt
CROSS JOIN target_organisations to_org;

-- Show counts before operation
SELECT 'Before operation' AS stage, COUNT(*) AS total_document_types 
FROM document_types_by_discipline
WHERE discipline_code = '00435';

-- Show count of organisations in database
SELECT 'Organisations in database' AS stage, COUNT(*) AS count FROM organisations;

-- Verify all inserted records
SELECT 'Inserted records' AS stage, COUNT(*) AS count
FROM document_types_by_discipline
WHERE discipline_code = '00435'
AND created_at >= (now() - interval '5 minutes');

-- Show detailed results for all organisations
SELECT organization_id, company_id, document_type, document_type_code, numbering_pattern
FROM document_types_by_discipline
WHERE discipline_code = '00435'
ORDER BY organization_id, document_type;

-- Show counts after operation
SELECT 'After operation' AS stage, COUNT(*) AS total_document_types 
FROM document_types_by_discipline
WHERE discipline_code = '00435';
