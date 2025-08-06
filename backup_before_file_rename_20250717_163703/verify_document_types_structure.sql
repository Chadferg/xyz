-- ============================================================================
-- DOCUMENT_TYPES_BY_DISCIPLINE TABLE STRUCTURE VERIFICATION
-- ============================================================================
-- This script verifies the structure of document_types_by_discipline table
-- after the UUID migration to ensure it's correctly configured.
-- ============================================================================

-- Check table structure and column types
SELECT 
    'TABLE STRUCTURE' as check_type,
    column_name,
    data_type,
    is_nullable,
    column_default,
    character_maximum_length
FROM information_schema.columns 
WHERE table_name = 'document_types_by_discipline' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Check primary key
SELECT 
    'PRIMARY KEY' as check_type,
    tc.constraint_name,
    kcu.column_name,
    c.data_type
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.columns c ON kcu.table_name = c.table_name AND kcu.column_name = c.column_name
WHERE tc.table_name = 'document_types_by_discipline'
AND tc.constraint_type = 'PRIMARY KEY'
AND tc.table_schema = 'public';

-- Check foreign key constraints
SELECT 
    'FOREIGN KEY' as check_type,
    tc.constraint_name,
    kcu.column_name as local_column,
    c.data_type as local_data_type,
    ccu.table_name as referenced_table,
    ccu.column_name as referenced_column,
    ref_c.data_type as referenced_data_type,
    CASE 
        WHEN c.data_type = ref_c.data_type THEN '✓ TYPES MATCH'
        ELSE '✗ TYPE MISMATCH'
    END as type_compatibility
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
JOIN information_schema.columns c ON kcu.table_name = c.table_name AND kcu.column_name = c.column_name
JOIN information_schema.columns ref_c ON ccu.table_name = ref_c.table_name AND ccu.column_name = ref_c.column_name
WHERE tc.table_name = 'document_types_by_discipline'
AND tc.constraint_type = 'FOREIGN KEY'
AND tc.table_schema = 'public';

-- Check indexes
SELECT 
    'INDEXES' as check_type,
    indexname as index_name,
    indexdef as index_definition
FROM pg_indexes 
WHERE tablename = 'document_types_by_discipline'
AND schemaname = 'public';

-- Sample data check
SELECT 
    'SAMPLE DATA' as check_type,
    id,
    company_id,
    pg_typeof(id) as id_type,
    pg_typeof(company_id) as company_id_type
FROM document_types_by_discipline 
LIMIT 5;

-- Verify foreign key relationships work
SELECT 
    'FOREIGN KEY VALIDATION' as check_type,
    COUNT(*) as total_document_types,
    COUNT(c.id) as valid_company_references,
    COUNT(*) - COUNT(c.id) as orphaned_records,
    CASE 
        WHEN COUNT(*) - COUNT(c.id) = 0 THEN '✓ ALL REFERENCES VALID'
        ELSE '✗ ORPHANED RECORDS FOUND'
    END as validation_status
FROM document_types_by_discipline dt
LEFT JOIN companies c ON dt.company_id = c.id;

-- Check if UUID format is correct for both id and company_id
SELECT 
    'UUID FORMAT CHECK' as check_type,
    'id column' as column_name,
    COUNT(*) as total_records,
    COUNT(CASE WHEN id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN 1 END) as valid_uuid_format,
    CASE 
        WHEN COUNT(*) = COUNT(CASE WHEN id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN 1 END)
        THEN '✓ ALL VALID UUIDs'
        ELSE '✗ INVALID UUIDs FOUND'
    END as format_status
FROM document_types_by_discipline

UNION ALL

SELECT 
    'UUID FORMAT CHECK',
    'company_id column',
    COUNT(*),
    COUNT(CASE WHEN company_id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN 1 END),
    CASE 
        WHEN COUNT(*) = COUNT(CASE WHEN company_id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN 1 END)
        THEN '✓ ALL VALID UUIDs'
        ELSE '✗ INVALID UUIDs FOUND'
    END
FROM document_types_by_discipline;

-- Final assessment
SELECT 
    'FINAL ASSESSMENT' as check_type,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'document_types_by_discipline' 
            AND column_name = 'id' 
            AND data_type = 'uuid'
        ) AND EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'document_types_by_discipline' 
            AND column_name = 'company_id' 
            AND data_type = 'uuid'
        ) THEN '✓ CORRECTLY STRUCTURED - Both id and company_id are UUID'
        ELSE '✗ INCORRECTLY STRUCTURED - Check column types above'
    END as structure_status;
