-- ============================================================================
-- SUPABASE TABLE AUDIT: UUID STRUCTURE AND CROSS-REFERENCING
-- ============================================================================
-- This script audits all tables related to documents, organizations, sectors, 
-- and companies to ensure proper UUID usage and cross-referencing structure.
-- 
-- Run Date: 2025-03-07
-- Purpose: Verify UUID implementation and foreign key relationships
-- ============================================================================

-- Set up result tracking
CREATE TEMP TABLE IF NOT EXISTS audit_results (
    table_name TEXT,
    column_name TEXT,
    data_type TEXT,
    is_primary_key BOOLEAN,
    is_foreign_key BOOLEAN,
    foreign_table TEXT,
    foreign_column TEXT,
    has_default_uuid BOOLEAN,
    constraint_name TEXT,
    issue_description TEXT,
    recommendation TEXT
);

-- ============================================================================
-- 1. CORE ENTITY TABLES AUDIT
-- ============================================================================

-- Companies Table Audit
INSERT INTO audit_results 
SELECT 
    'companies' as table_name,
    c.column_name,
    c.data_type,
    CASE WHEN pk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_primary_key,
    CASE WHEN fk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_foreign_key,
    fk.foreign_table_name as foreign_table,
    fk.foreign_column_name as foreign_column,
    CASE WHEN c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%' THEN TRUE ELSE FALSE END as has_default_uuid,
    COALESCE(pk.constraint_name, fk.constraint_name) as constraint_name,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Primary key is not UUID type'
        WHEN c.column_name LIKE '%_id' AND c.data_type != 'uuid' AND c.data_type != 'integer' THEN 'Foreign key column should be UUID or integer'
        ELSE NULL
    END as issue_description,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Convert primary key to UUID with auto-generation'
        WHEN c.column_name LIKE '%_id' AND c.data_type != 'uuid' AND c.data_type != 'integer' THEN 'Standardize foreign key data types'
        ELSE NULL
    END as recommendation
FROM information_schema.columns c
LEFT JOIN (
    SELECT kcu.column_name, kcu.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'companies' AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT 
        kcu.column_name, 
        kcu.constraint_name,
        ccu.table_name as foreign_table_name,
        ccu.column_name as foreign_column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
    WHERE tc.table_name = 'companies' AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE c.table_name = 'companies'
ORDER BY c.ordinal_position;

-- Organizations Table Audit
INSERT INTO audit_results 
SELECT 
    'organisations' as table_name,
    c.column_name,
    c.data_type,
    CASE WHEN pk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_primary_key,
    CASE WHEN fk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_foreign_key,
    fk.foreign_table_name as foreign_table,
    fk.foreign_column_name as foreign_column,
    CASE WHEN c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%' THEN TRUE ELSE FALSE END as has_default_uuid,
    COALESCE(pk.constraint_name, fk.constraint_name) as constraint_name,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Primary key is not UUID type'
        WHEN c.column_name = 'sector_id' AND c.data_type != 'uuid' THEN 'Sector reference should be UUID'
        ELSE NULL
    END as issue_description,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Convert primary key to UUID with auto-generation'
        WHEN c.column_name = 'sector_id' AND c.data_type != 'uuid' THEN 'Ensure sector_id references sectors.sector_id (UUID)'
        ELSE NULL
    END as recommendation
FROM information_schema.columns c
LEFT JOIN (
    SELECT kcu.column_name, kcu.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'organisations' AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT 
        kcu.column_name, 
        kcu.constraint_name,
        ccu.table_name as foreign_table_name,
        ccu.column_name as foreign_column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
    WHERE tc.table_name = 'organisations' AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE c.table_name = 'organisations'
ORDER BY c.ordinal_position;

-- Sectors Table Audit
INSERT INTO audit_results 
SELECT 
    'sectors' as table_name,
    c.column_name,
    c.data_type,
    CASE WHEN pk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_primary_key,
    CASE WHEN fk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_foreign_key,
    fk.foreign_table_name as foreign_table,
    fk.foreign_column_name as foreign_column,
    CASE WHEN c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%' THEN TRUE ELSE FALSE END as has_default_uuid,
    COALESCE(pk.constraint_name, fk.constraint_name) as constraint_name,
    CASE 
        WHEN c.column_name = 'sector_id' AND c.data_type != 'uuid' THEN 'Primary key is not UUID type'
        ELSE NULL
    END as issue_description,
    CASE 
        WHEN c.column_name = 'sector_id' AND c.data_type != 'uuid' THEN 'Convert primary key to UUID with auto-generation'
        ELSE NULL
    END as recommendation
FROM information_schema.columns c
LEFT JOIN (
    SELECT kcu.column_name, kcu.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'sectors' AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT 
        kcu.column_name, 
        kcu.constraint_name,
        ccu.table_name as foreign_table_name,
        ccu.column_name as foreign_column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
    WHERE tc.table_name = 'sectors' AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE c.table_name = 'sectors'
ORDER BY c.ordinal_position;

-- Pages Table Audit
INSERT INTO audit_results 
SELECT 
    'pages' as table_name,
    c.column_name,
    c.data_type,
    CASE WHEN pk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_primary_key,
    CASE WHEN fk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_foreign_key,
    fk.foreign_table_name as foreign_table,
    fk.foreign_column_name as foreign_column,
    CASE WHEN c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%' THEN TRUE ELSE FALSE END as has_default_uuid,
    COALESCE(pk.constraint_name, fk.constraint_name) as constraint_name,
    CASE 
        WHEN c.column_name = 'page_id' AND c.data_type != 'uuid' THEN 'Primary key is not UUID type'
        WHEN c.column_name = 'sector_id' AND c.data_type != 'uuid' THEN 'Sector reference should be UUID'
        WHEN c.column_name = 'organisation_id' AND c.data_type != 'integer' AND c.data_type != 'uuid' THEN 'Organisation reference data type inconsistent'
        ELSE NULL
    END as issue_description,
    CASE 
        WHEN c.column_name = 'page_id' AND c.data_type != 'uuid' THEN 'Convert primary key to UUID with auto-generation'
        WHEN c.column_name = 'sector_id' AND c.data_type != 'uuid' THEN 'Ensure sector_id references sectors.sector_id (UUID)'
        WHEN c.column_name = 'organisation_id' AND c.data_type != 'integer' AND c.data_type != 'uuid' THEN 'Standardize organisation_id data type'
        ELSE NULL
    END as recommendation
FROM information_schema.columns c
LEFT JOIN (
    SELECT kcu.column_name, kcu.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'pages' AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT 
        kcu.column_name, 
        kcu.constraint_name,
        ccu.table_name as foreign_table_name,
        ccu.column_name as foreign_column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
    WHERE tc.table_name = 'pages' AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE c.table_name = 'pages'
ORDER BY c.ordinal_position;

-- ============================================================================
-- 2. DOCUMENT MANAGEMENT TABLES AUDIT
-- ============================================================================

-- Document Control Documents Table
INSERT INTO audit_results 
SELECT 
    'a_00900_doccontrol_documents' as table_name,
    c.column_name,
    c.data_type,
    CASE WHEN pk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_primary_key,
    CASE WHEN fk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_foreign_key,
    fk.foreign_table_name as foreign_table,
    fk.foreign_column_name as foreign_column,
    CASE WHEN c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%' THEN TRUE ELSE FALSE END as has_default_uuid,
    COALESCE(pk.constraint_name, fk.constraint_name) as constraint_name,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Primary key is not UUID type'
        WHEN c.column_name = 'uploaded_by' AND c.data_type != 'uuid' THEN 'User reference should be UUID'
        WHEN c.column_name = 'metadata_table_id' AND c.data_type != 'uuid' THEN 'Metadata reference should be UUID'
        ELSE NULL
    END as issue_description,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Convert primary key to UUID with auto-generation'
        WHEN c.column_name = 'uploaded_by' AND c.data_type != 'uuid' THEN 'Ensure uploaded_by references auth.users.id (UUID)'
        WHEN c.column_name = 'metadata_table_id' AND c.data_type != 'uuid' THEN 'Ensure metadata_table_id is UUID type'
        ELSE NULL
    END as recommendation
FROM information_schema.columns c
LEFT JOIN (
    SELECT kcu.column_name, kcu.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'a_00900_doccontrol_documents' AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT 
        kcu.column_name, 
        kcu.constraint_name,
        ccu.table_name as foreign_table_name,
        ccu.column_name as foreign_column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
    WHERE tc.table_name = 'a_00900_doccontrol_documents' AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE c.table_name = 'a_00900_doccontrol_documents'
ORDER BY c.ordinal_position;

-- Document Versions Table
INSERT INTO audit_results 
SELECT 
    'a_00900_doccontrol_document_versions' as table_name,
    c.column_name,
    c.data_type,
    CASE WHEN pk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_primary_key,
    CASE WHEN fk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_foreign_key,
    fk.foreign_table_name as foreign_table,
    fk.foreign_column_name as foreign_column,
    CASE WHEN c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%' THEN TRUE ELSE FALSE END as has_default_uuid,
    COALESCE(pk.constraint_name, fk.constraint_name) as constraint_name,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Primary key is not UUID type'
        WHEN c.column_name = 'document_id' AND c.data_type != 'uuid' THEN 'Document reference should be UUID'
        WHEN c.column_name = 'uploaded_by' AND c.data_type != 'uuid' THEN 'User reference should be UUID'
        ELSE NULL
    END as issue_description,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Convert primary key to UUID with auto-generation'
        WHEN c.column_name = 'document_id' AND c.data_type != 'uuid' THEN 'Ensure document_id references a_00900_doccontrol_documents.id (UUID)'
        WHEN c.column_name = 'uploaded_by' AND c.data_type != 'uuid' THEN 'Ensure uploaded_by references auth.users.id (UUID)'
        ELSE NULL
    END as recommendation
FROM information_schema.columns c
LEFT JOIN (
    SELECT kcu.column_name, kcu.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'a_00900_doccontrol_document_versions' AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT 
        kcu.column_name, 
        kcu.constraint_name,
        ccu.table_name as foreign_table_name,
        ccu.column_name as foreign_column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
    WHERE tc.table_name = 'a_00900_doccontrol_document_versions' AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE c.table_name = 'a_00900_doccontrol_document_versions'
ORDER BY c.ordinal_position;

-- Document Data Table
INSERT INTO audit_results 
SELECT 
    'a_00900_doccontrol_data' as table_name,
    c.column_name,
    c.data_type,
    CASE WHEN pk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_primary_key,
    CASE WHEN fk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_foreign_key,
    fk.foreign_table_name as foreign_table,
    fk.foreign_column_name as foreign_column,
    CASE WHEN c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%' THEN TRUE ELSE FALSE END as has_default_uuid,
    COALESCE(pk.constraint_name, fk.constraint_name) as constraint_name,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Primary key is not UUID type'
        WHEN c.column_name = 'document_id' AND c.data_type != 'uuid' THEN 'Document reference should be UUID'
        ELSE NULL
    END as issue_description,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Convert primary key to UUID with auto-generation'
        WHEN c.column_name = 'document_id' AND c.data_type != 'uuid' THEN 'Ensure document_id references a_00900_doccontrol_documents.id (UUID)'
        ELSE NULL
    END as recommendation
FROM information_schema.columns c
LEFT JOIN (
    SELECT kcu.column_name, kcu.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'a_00900_doccontrol_data' AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT 
        kcu.column_name, 
        kcu.constraint_name,
        ccu.table_name as foreign_table_name,
        ccu.column_name as foreign_column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
    WHERE tc.table_name = 'a_00900_doccontrol_data' AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE c.table_name = 'a_00900_doccontrol_data'
ORDER BY c.ordinal_position;

-- Document Types by Discipline Table
INSERT INTO audit_results 
SELECT 
    'document_types_by_discipline' as table_name,
    c.column_name,
    c.data_type,
    CASE WHEN pk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_primary_key,
    CASE WHEN fk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_foreign_key,
    fk.foreign_table_name as foreign_table,
    fk.foreign_column_name as foreign_column,
    CASE WHEN c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%' THEN TRUE ELSE FALSE END as has_default_uuid,
    COALESCE(pk.constraint_name, fk.constraint_name) as constraint_name,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Primary key is not UUID type'
        WHEN c.column_name = 'company_id' AND c.data_type != 'uuid' AND c.data_type != 'integer' THEN 'Company reference data type inconsistent'
        WHEN c.column_name = 'created_by' AND c.data_type != 'uuid' THEN 'User reference should be UUID'
        ELSE NULL
    END as issue_description,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Convert primary key to UUID with auto-generation'
        WHEN c.column_name = 'company_id' AND c.data_type != 'uuid' AND c.data_type != 'integer' THEN 'Standardize company_id data type (UUID preferred)'
        WHEN c.column_name = 'created_by' AND c.data_type != 'uuid' THEN 'Ensure created_by references auth.users.id (UUID)'
        ELSE NULL
    END as recommendation
FROM information_schema.columns c
LEFT JOIN (
    SELECT kcu.column_name, kcu.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'document_types_by_discipline' AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT 
        kcu.column_name, 
        kcu.constraint_name,
        ccu.table_name as foreign_table_name,
        ccu.column_name as foreign_column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
    WHERE tc.table_name = 'document_types_by_discipline' AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE c.table_name = 'document_types_by_discipline'
ORDER BY c.ordinal_position;

-- ============================================================================
-- 3. SUPPORTING TABLES AUDIT
-- ============================================================================

-- Document Stores Table
INSERT INTO audit_results 
SELECT 
    'document_stores' as table_name,
    c.column_name,
    c.data_type,
    CASE WHEN pk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_primary_key,
    CASE WHEN fk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_foreign_key,
    fk.foreign_table_name as foreign_table,
    fk.foreign_column_name as foreign_column,
    CASE WHEN c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%' THEN TRUE ELSE FALSE END as has_default_uuid,
    COALESCE(pk.constraint_name, fk.constraint_name) as constraint_name,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Primary key is not UUID type'
        ELSE NULL
    END as issue_description,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Convert primary key to UUID with auto-generation'
        ELSE NULL
    END as recommendation
FROM information_schema.columns c
LEFT JOIN (
    SELECT kcu.column_name, kcu.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'document_stores' AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT 
        kcu.column_name, 
        kcu.constraint_name,
        ccu.table_name as foreign_table_name,
        ccu.column_name as foreign_column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
    WHERE tc.table_name = 'document_stores' AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE c.table_name = 'document_stores'
ORDER BY c.ordinal_position;

-- User Profiles Table (from auth system)
INSERT INTO audit_results 
SELECT 
    'user_profiles' as table_name,
    c.column_name,
    c.data_type,
    CASE WHEN pk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_primary_key,
    CASE WHEN fk.column_name IS NOT NULL THEN TRUE ELSE FALSE END as is_foreign_key,
    fk.foreign_table_name as foreign_table,
    fk.foreign_column_name as foreign_column,
    CASE WHEN c.column_default LIKE '%gen_random_uuid%' OR c.column_default LIKE '%uuid_generate%' THEN TRUE ELSE FALSE END as has_default_uuid,
    COALESCE(pk.constraint_name, fk.constraint_name) as constraint_name,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Primary key is not UUID type'
        WHEN c.column_name = 'company_id' AND c.data_type != 'uuid' THEN 'Company reference should be UUID'
        ELSE NULL
    END as issue_description,
    CASE 
        WHEN c.column_name = 'id' AND c.data_type != 'uuid' THEN 'Ensure id references auth.users.id (UUID)'
        WHEN c.column_name = 'company_id' AND c.data_type != 'uuid' THEN 'Convert company_id to UUID to match companies.id'
        ELSE NULL
    END as recommendation
FROM information_schema.columns c
LEFT JOIN (
    SELECT kcu.column_name, kcu.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'user_profiles' AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT 
        kcu.column_name, 
        kcu.constraint_name,
        ccu.table_name as foreign_table_name,
        ccu.column_name as foreign_column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
    WHERE tc.table_name = 'user_profiles' AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE c.table_name = 'user_profiles'
ORDER BY c.ordinal_position;

-- ============================================================================
-- 4. GENERATE AUDIT REPORT
-- ============================================================================

-- Summary Report
SELECT 
    '=== SUPABASE UUID STRUCTURE AUDIT REPORT ===' as report_section,
    '' as table_name,
    '' as details,
    '' as status
UNION ALL
SELECT 
    'Generated on: ' || CURRENT_TIMESTAMP::text,
    '',
    '',
    ''
UNION ALL
SELECT 
    '',
    '',
    '',
    ''
UNION ALL
SELECT 
    '1. TABLES AUDITED',
    '',
    '',
    ''
UNION ALL
SELECT 
    '   - ' || table_name,
    '',
    '',
    ''
FROM (SELECT DISTINCT table_name FROM audit_results ORDER BY table_name) t
UNION ALL
SELECT 
    '',
    '',
    '',
    ''
UNION ALL
SELECT 
    '2. PRIMARY KEY ANALYSIS',
    '',
    '',
    ''
UNION ALL
SELECT 
    '   Table: ' || table_name,
    '   Column: ' || column_name,
    '   Type: ' || data_type,
    CASE 
        WHEN data_type = 'uuid' AND has_default_uuid THEN '✓ COMPLIANT'
        WHEN data_type = 'uuid' AND NOT has_default_uuid THEN '⚠ UUID but no auto-generation'
        ELSE '✗ NON-COMPLIANT'
    END
FROM audit_results 
WHERE is_primary_key = TRUE
UNION ALL
SELECT 
    '',
    '',
    '',
    ''
UNION ALL
SELECT 
    '3. FOREIGN KEY ANALYSIS',
    '',
    '',
    ''
UNION ALL
SELECT 
    '   Table: ' || table_name,
    '   Column: ' || column_name || ' -> ' || COALESCE(foreign_table || '.' || foreign_column, 'NO FK'),
    '   Type: ' || data_type,
    CASE 
        WHEN is_foreign_key AND data_type = 'uuid' THEN '✓ COMPLIANT'
        WHEN is_foreign_key AND data_type = 'integer' THEN '⚠ INTEGER FK'
        WHEN is_foreign_key THEN '✗ NON-STANDARD TYPE'
        ELSE 'N/A'
    END
FROM audit_results 
WHERE is_foreign_key = TRUE
UNION ALL
SELECT 
    '',
    '',
    '',
    ''
UNION ALL
SELECT 
    '4. ISSUES IDENTIFIED',
    '',
    '',
    ''
UNION ALL
SELECT 
    '   Table: ' || table_name,
    '   Column: ' || column_name,
    '   Issue: ' || issue_description,
    '   Recommendation: ' || recommendation
FROM audit_results 
WHERE issue_description IS NOT NULL
UNION ALL
SELECT 
    '',
    '',
    '',
    ''
UNION ALL
SELECT 
    '5. COMPLIANCE SUMMARY',
    '',
    '',
    ''
UNION ALL
SELECT 
    '   Total Tables Audited: ' || COUNT(DISTINCT table_name)::text,
    '',
    '',
    ''
FROM audit_results
UNION ALL
SELECT 
    '   Primary Keys Using UUID: ' || COUNT(*)::text,
    '',
    '',
    ''
FROM audit_results 
WHERE is_primary_key = TRUE AND data_type = 'uuid'
UNION ALL
SELECT 
    '   Primary Keys NOT Using UUID: ' || COUNT(*)::text,
    '',
    '',
    ''
FROM audit_results 
WHERE is_primary_key = TRUE AND data_type != 'uuid'
UNION ALL
SELECT 
    '   Foreign Keys Using UUID: ' || COUNT(*)::text,
    '',
    '',
    ''
FROM audit_results 
WHERE is_foreign_key = TRUE AND data_type = 'uuid'
UNION ALL
SELECT 
    '   Foreign Keys Using Integer: ' || COUNT(*)::text,
    '',
    '',
    ''
FROM audit_results 
WHERE is_foreign_key = TRUE AND data_type = 'integer'
UNION ALL
SELECT 
    '   Total Issues Found: ' || COUNT(*)::text,
    '',
    '',
    ''
FROM audit_results 
WHERE issue_description IS NOT NULL;

-- ============================================================================
-- 5. DETAILED RESULTS TABLE
-- ============================================================================

-- Show all audit results in tabular format
SELECT 
    '=== DETAILED AUDIT RESULTS ===' as section_header,
    '' as table_name,
    '' as column_name,
    '' as data_type,
    '' as pk_status,
    '' as fk_status,
    '' as uuid_default,
    '' as issues
UNION ALL
SELECT 
    '',
    'Table',
    'Column',
    'Data Type',
    'Primary Key',
    'Foreign Key',
    'UUID Default',
    'Issues/Recommendations'
UNION ALL
SELECT 
    '---',
    '---',
    '---',
    '---',
    '---',
    '---',
    '---',
    '---'
UNION ALL
SELECT 
    '',
    table_name,
    column_name,
    data_type,
    CASE WHEN is_primary_key THEN 'YES' ELSE 'NO' END,
    CASE WHEN is_foreign_key THEN foreign_table || '.' || foreign_column ELSE 'NO' END,
    CASE WHEN has_default_uuid THEN 'YES' ELSE 'NO' END,
    COALESCE(issue_description || ' | ' || recommendation, 'OK')
FROM audit_results
ORDER BY table_name, column_name;

-- ============================================================================
-- 6. MIGRATION RECOMMENDATIONS
-- ============================================================================

-- Generate specific migration recommendations
SELECT 
    '=== MIGRATION RECOMMENDATIONS ===' as section_header,
    '' as priority,
    '' as table_name,
    '' as action_required
UNION ALL
SELECT 
    '',
    'Priority',
    'Table',
    'Action Required'
UNION ALL
SELECT 
    '---',
    '---',
    '---',
    '---'
UNION ALL
SELECT 
    '',
    CASE 
        WHEN table_name = 'companies' AND column_name = 'id' THEN 'HIGH'
        WHEN table_name = 'organisations' AND column_name = 'id' THEN 'HIGH'
        WHEN is_primary_key AND data_type != 'uuid' THEN 'HIGH'
        WHEN is_foreign_key AND data_type != 'uuid' AND data_type != 'integer' THEN 'MEDIUM'
        ELSE 'LOW'
    END,
    table_name,
    recommendation
FROM audit_results 
WHERE issue_description IS NOT NULL
ORDER BY 
    CASE 
        WHEN table_name = 'companies' AND column_name = 'id' THEN 1
        WHEN table_name = 'organisations' AND column_name = 'id' THEN 2
        WHEN is_primary_key AND data_type != 'uuid' THEN 3
        WHEN is_foreign_key AND data_type != 'uuid' AND data_type != 'integer' THEN 4
        ELSE 5
    END;

-- Clean up temporary table
DROP TABLE IF EXISTS audit_results;
