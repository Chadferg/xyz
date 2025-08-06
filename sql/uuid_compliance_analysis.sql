-- ============================================================================
-- UUID COMPLIANCE ANALYSIS AND COMPARISON
-- ============================================================================
-- This script provides a detailed analysis of UUID compliance across all
-- tables related to documents, organizations, sectors, and companies.
-- 
-- Run Date: 2025-03-07
-- Purpose: Compare current state vs. ideal UUID structure
-- ============================================================================

-- ============================================================================
-- 1. CURRENT STATE ANALYSIS
-- ============================================================================

-- Check which tables exist and their primary key structures
SELECT 
    'CURRENT TABLE ANALYSIS' as analysis_type,
    t.table_name,
    c.column_name as primary_key_column,
    c.data_type as current_data_type,
    c.column_default as default_value,
    CASE 
        WHEN c.data_type = 'uuid' AND (c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%') 
        THEN '✓ COMPLIANT'
        WHEN c.data_type = 'uuid' AND c.column_default IS NULL 
        THEN '⚠ UUID but no auto-generation'
        WHEN c.data_type = 'integer' AND c.column_default LIKE '%nextval%'
        THEN '✗ INTEGER with SERIAL'
        ELSE '✗ NON-COMPLIANT'
    END as compliance_status
FROM information_schema.tables t
JOIN information_schema.columns c ON t.table_name = c.table_name
JOIN information_schema.table_constraints tc ON t.table_name = tc.table_name
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name AND c.column_name = kcu.column_name
WHERE t.table_schema = 'public'
AND t.table_name IN (
    'companies', 'organisations', 'sectors', 'pages',
    'a_00900_doccontrol_documents', 'a_00900_doccontrol_document_versions', 'a_00900_doccontrol_data',
    'document_types_by_discipline', 'document_stores', 'user_profiles'
)
AND tc.constraint_type = 'PRIMARY KEY'
ORDER BY t.table_name;

-- ============================================================================
-- 2. FOREIGN KEY RELATIONSHIPS ANALYSIS
-- ============================================================================

SELECT 
    'FOREIGN KEY ANALYSIS' as analysis_type,
    kcu.table_name as referencing_table,
    kcu.column_name as referencing_column,
    c.data_type as column_data_type,
    ccu.table_name as referenced_table,
    ccu.column_name as referenced_column,
    ref_c.data_type as referenced_column_type,
    CASE 
        WHEN c.data_type = ref_c.data_type THEN '✓ TYPES MATCH'
        WHEN c.data_type = 'integer' AND ref_c.data_type = 'integer' THEN '⚠ BOTH INTEGER'
        WHEN c.data_type = 'uuid' AND ref_c.data_type = 'uuid' THEN '✓ BOTH UUID'
        ELSE '✗ TYPE MISMATCH'
    END as relationship_status
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
JOIN information_schema.columns c ON kcu.table_name = c.table_name AND kcu.column_name = c.column_name
JOIN information_schema.columns ref_c ON ccu.table_name = ref_c.table_name AND ccu.column_name = ref_c.column_name
WHERE tc.constraint_type = 'FOREIGN KEY'
AND kcu.table_name IN (
    'companies', 'organisations', 'sectors', 'pages',
    'a_00900_doccontrol_documents', 'a_00900_doccontrol_document_versions', 'a_00900_doccontrol_data',
    'document_types_by_discipline', 'document_stores', 'user_profiles'
)
ORDER BY kcu.table_name, kcu.column_name;

-- ============================================================================
-- 3. CROSS-REFERENCING INTEGRITY CHECK
-- ============================================================================

-- Check for orphaned records and referential integrity issues
SELECT 
    'REFERENTIAL INTEGRITY CHECK' as check_type,
    'companies -> user_profiles' as relationship,
    COUNT(*) as total_user_profiles,
    COUNT(c.id) as profiles_with_valid_company,
    COUNT(*) - COUNT(c.id) as orphaned_profiles
FROM user_profiles up
LEFT JOIN companies c ON up.company_id = c.id
WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles')

UNION ALL

SELECT 
    'REFERENTIAL INTEGRITY CHECK',
    'sectors -> organisations',
    COUNT(*) as total_organisations,
    COUNT(s.sector_id) as orgs_with_valid_sector,
    COUNT(*) - COUNT(s.sector_id) as orphaned_orgs
FROM organisations o
LEFT JOIN sectors s ON o.sector_id = s.sector_id
WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'organisations')

UNION ALL

SELECT 
    'REFERENTIAL INTEGRITY CHECK',
    'sectors -> pages',
    COUNT(*) as total_pages,
    COUNT(s.sector_id) as pages_with_valid_sector,
    COUNT(*) - COUNT(s.sector_id) as orphaned_pages
FROM pages p
LEFT JOIN sectors s ON p.sector_id = s.sector_id
WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages')

UNION ALL

SELECT 
    'REFERENTIAL INTEGRITY CHECK',
    'organisations -> pages',
    COUNT(*) as total_pages,
    COUNT(o.id) as pages_with_valid_org,
    COUNT(*) - COUNT(o.id) as orphaned_pages
FROM pages p
LEFT JOIN organisations o ON p.organisation_id = o.id
WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages')

UNION ALL

SELECT 
    'REFERENTIAL INTEGRITY CHECK',
    'companies -> document_types_by_discipline',
    COUNT(*) as total_doc_types,
    COUNT(c.id) as doc_types_with_valid_company,
    COUNT(*) - COUNT(c.id) as orphaned_doc_types
FROM document_types_by_discipline dt
LEFT JOIN companies c ON dt.company_id = c.id
WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'document_types_by_discipline');

-- ============================================================================
-- 4. IDEAL STATE DEFINITION
-- ============================================================================

SELECT 
    'IDEAL UUID STRUCTURE' as section_header,
    'Table' as table_name,
    'Primary Key' as primary_key,
    'Should Be' as ideal_type,
    'Auto Generated' as auto_generated

UNION ALL

SELECT '', '---', '---', '---', '---'

UNION ALL

SELECT 
    '',
    'companies',
    'id',
    'UUID',
    'gen_random_uuid()'

UNION ALL

SELECT 
    '',
    'organisations',
    'id',
    'UUID',
    'gen_random_uuid()'

UNION ALL

SELECT 
    '',
    'sectors',
    'sector_id',
    'UUID',
    'gen_random_uuid()'

UNION ALL

SELECT 
    '',
    'pages',
    'page_id',
    'UUID',
    'gen_random_uuid()'

UNION ALL

SELECT 
    '',
    'a_00900_doccontrol_documents',
    'id',
    'UUID',
    'gen_random_uuid()'

UNION ALL

SELECT 
    '',
    'a_00900_doccontrol_document_versions',
    'id',
    'UUID',
    'gen_random_uuid()'

UNION ALL

SELECT 
    '',
    'a_00900_doccontrol_data',
    'id',
    'UUID',
    'gen_random_uuid()'

UNION ALL

SELECT 
    '',
    'document_types_by_discipline',
    'id',
    'UUID',
    'gen_random_uuid()'

UNION ALL

SELECT 
    '',
    'document_stores',
    'id',
    'UUID',
    'gen_random_uuid()'

UNION ALL

SELECT 
    '',
    'user_profiles',
    'id',
    'UUID (from auth.users)',
    'N/A (references auth.users.id)';

-- ============================================================================
-- 5. MIGRATION PRIORITY MATRIX
-- ============================================================================

SELECT 
    'MIGRATION PRIORITY MATRIX' as section_header,
    'Priority' as priority_level,
    'Table' as table_name,
    'Current Issue' as current_issue,
    'Impact' as business_impact,
    'Complexity' as migration_complexity

UNION ALL

SELECT '', '---', '---', '---', '---', '---'

UNION ALL

SELECT 
    '',
    'HIGH',
    'companies',
    'INTEGER primary key',
    'Core entity - affects all user management',
    'COMPLEX - many foreign key dependencies'

UNION ALL

SELECT 
    '',
    'HIGH',
    'organisations',
    'INTEGER primary key',
    'Core entity - affects page organization',
    'MEDIUM - fewer dependencies'

UNION ALL

SELECT 
    '',
    'MEDIUM',
    'document_types_by_discipline',
    'INTEGER company_id reference',
    'Document numbering system integrity',
    'MEDIUM - depends on companies migration'

UNION ALL

SELECT 
    '',
    'MEDIUM',
    'user_profiles',
    'INTEGER company_id reference',
    'User-company associations',
    'LOW - simple column type change'

UNION ALL

SELECT 
    '',
    'LOW',
    'pages',
    'Mixed reference types',
    'Page organization consistency',
    'LOW - mostly isolated changes';

-- ============================================================================
-- 6. SPECIFIC RECOMMENDATIONS
-- ============================================================================

SELECT 
    'SPECIFIC RECOMMENDATIONS' as section_header,
    'Step' as step_number,
    'Action' as action_description,
    'SQL Command' as example_sql

UNION ALL

SELECT '', '---', '---', '---'

UNION ALL

SELECT 
    '',
    '1',
    'Backup current data',
    'pg_dump -t companies -t organisations -t document_types_by_discipline'

UNION ALL

SELECT 
    '',
    '2',
    'Add UUID columns to companies table',
    'ALTER TABLE companies ADD COLUMN uuid UUID DEFAULT gen_random_uuid();'

UNION ALL

SELECT 
    '',
    '3',
    'Update foreign key references',
    'UPDATE document_types_by_discipline SET company_uuid = (SELECT uuid FROM companies WHERE id = company_id);'

UNION ALL

SELECT 
    '',
    '4',
    'Drop old integer columns',
    'ALTER TABLE companies DROP COLUMN id; ALTER TABLE companies RENAME COLUMN uuid TO id;'

UNION ALL

SELECT 
    '',
    '5',
    'Update foreign key constraints',
    'ALTER TABLE document_types_by_discipline DROP CONSTRAINT fk_company; ADD CONSTRAINT fk_company FOREIGN KEY (company_id) REFERENCES companies(id);'

UNION ALL

SELECT 
    '',
    '6',
    'Verify data integrity',
    'SELECT COUNT(*) FROM companies; SELECT COUNT(*) FROM document_types_by_discipline WHERE company_id IS NOT NULL;';

-- ============================================================================
-- 7. RISK ASSESSMENT
-- ============================================================================

SELECT 
    'RISK ASSESSMENT' as section_header,
    'Risk Factor' as risk_factor,
    'Level' as risk_level,
    'Mitigation Strategy' as mitigation

UNION ALL

SELECT '', '---', '---', '---'

UNION ALL

SELECT 
    '',
    'Data Loss',
    'LOW',
    'Full backup before migration + rollback plan'

UNION ALL

SELECT 
    '',
    'Downtime',
    'MEDIUM',
    'Perform during maintenance window + staged migration'

UNION ALL

SELECT 
    '',
    'Application Compatibility',
    'HIGH',
    'Update all application code to handle UUID types'

UNION ALL

SELECT 
    '',
    'Foreign Key Violations',
    'MEDIUM',
    'Careful sequencing of migrations + integrity checks'

UNION ALL

SELECT 
    '',
    'Performance Impact',
    'LOW',
    'UUIDs are well-optimized in PostgreSQL + proper indexing';
