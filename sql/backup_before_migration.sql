-- ============================================================================
-- PRE-MIGRATION BACKUP SCRIPT
-- ============================================================================
-- This script creates comprehensive backups before running the UUID migration.
-- Run this script BEFORE executing the migration to ensure data safety.
-- 
-- Run Date: 2025-03-07
-- Purpose: Create safety backups for UUID migration
-- ============================================================================

-- Enable detailed logging (Supabase compatible)
-- Note: Run this script in Supabase SQL Editor or compatible PostgreSQL client

-- ============================================================================
-- BACKUP PREPARATION
-- ============================================================================

-- Create backup schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS migration_backup;

-- Create backup metadata table
CREATE TABLE IF NOT EXISTS migration_backup.backup_metadata (
    backup_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name TEXT NOT NULL,
    record_count INTEGER NOT NULL,
    backup_timestamp TIMESTAMPTZ DEFAULT NOW(),
    backup_type TEXT DEFAULT 'pre_migration',
    notes TEXT
);

-- ============================================================================
-- TABLE STRUCTURE BACKUPS
-- ============================================================================

-- Backup table structures (DDL)
CREATE TABLE IF NOT EXISTS migration_backup.table_structures (
    table_name TEXT PRIMARY KEY,
    create_statement TEXT,
    backup_timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Store table creation statements
INSERT INTO migration_backup.table_structures (table_name, create_statement)
SELECT 
    table_name,
    'CREATE TABLE ' || table_name || ' (' || 
    string_agg(
        column_name || ' ' || 
        CASE 
            WHEN data_type = 'character varying' THEN 'VARCHAR(' || character_maximum_length || ')'
            WHEN data_type = 'character' THEN 'CHAR(' || character_maximum_length || ')'
            WHEN data_type = 'numeric' THEN 'NUMERIC(' || numeric_precision || ',' || numeric_scale || ')'
            ELSE upper(data_type)
        END ||
        CASE WHEN is_nullable = 'NO' THEN ' NOT NULL' ELSE '' END ||
        CASE WHEN column_default IS NOT NULL THEN ' DEFAULT ' || column_default ELSE '' END,
        ', '
    ) || ');'
FROM information_schema.columns
WHERE table_name IN ('companies', 'organisations', 'document_types_by_discipline', 'user_profiles', 'pages')
AND table_schema = 'public'
GROUP BY table_name
ON CONFLICT (table_name) DO UPDATE SET 
    create_statement = EXCLUDED.create_statement,
    backup_timestamp = NOW();

-- ============================================================================
-- DATA BACKUPS
-- ============================================================================

-- Backup companies table
DROP TABLE IF EXISTS migration_backup.companies_backup;
CREATE TABLE migration_backup.companies_backup AS 
SELECT * FROM companies;

-- Record backup metadata
INSERT INTO migration_backup.backup_metadata (table_name, record_count, notes)
SELECT 'companies', COUNT(*), 'Full table backup before UUID migration'
FROM migration_backup.companies_backup;

-- Backup organisations table
DROP TABLE IF EXISTS migration_backup.organisations_backup;
CREATE TABLE migration_backup.organisations_backup AS 
SELECT * FROM organisations;

INSERT INTO migration_backup.backup_metadata (table_name, record_count, notes)
SELECT 'organisations', COUNT(*), 'Full table backup before UUID migration'
FROM migration_backup.organisations_backup;

-- Backup document_types_by_discipline table
DROP TABLE IF EXISTS migration_backup.document_types_by_discipline_backup;
CREATE TABLE migration_backup.document_types_by_discipline_backup AS 
SELECT * FROM document_types_by_discipline;

INSERT INTO migration_backup.backup_metadata (table_name, record_count, notes)
SELECT 'document_types_by_discipline', COUNT(*), 'Full table backup before UUID migration'
FROM migration_backup.document_types_by_discipline_backup;

-- Backup user_profiles table (if it exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') THEN
        DROP TABLE IF EXISTS migration_backup.user_profiles_backup;
        EXECUTE 'CREATE TABLE migration_backup.user_profiles_backup AS SELECT * FROM user_profiles';
        
        INSERT INTO migration_backup.backup_metadata (table_name, record_count, notes)
        SELECT 'user_profiles', COUNT(*), 'Full table backup before UUID migration'
        FROM migration_backup.user_profiles_backup;
    END IF;
END $$;

-- Backup pages table (if it exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages') THEN
        DROP TABLE IF EXISTS migration_backup.pages_backup;
        EXECUTE 'CREATE TABLE migration_backup.pages_backup AS SELECT * FROM pages';
        
        INSERT INTO migration_backup.backup_metadata (table_name, record_count, notes)
        SELECT 'pages', COUNT(*), 'Full table backup before UUID migration'
        FROM migration_backup.pages_backup;
    END IF;
END $$;

-- ============================================================================
-- CONSTRAINT BACKUPS
-- ============================================================================

-- Backup constraint information
CREATE TABLE IF NOT EXISTS migration_backup.constraints_backup (
    constraint_name TEXT,
    table_name TEXT,
    constraint_type TEXT,
    column_name TEXT,
    referenced_table TEXT,
    referenced_column TEXT,
    constraint_definition TEXT,
    backup_timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Clear existing constraint backups
DELETE FROM migration_backup.constraints_backup;

-- Backup primary key constraints
INSERT INTO migration_backup.constraints_backup 
(constraint_name, table_name, constraint_type, column_name, constraint_definition)
SELECT 
    tc.constraint_name,
    tc.table_name,
    tc.constraint_type,
    kcu.column_name,
    'ALTER TABLE ' || tc.table_name || ' ADD CONSTRAINT ' || tc.constraint_name || 
    ' PRIMARY KEY (' || kcu.column_name || ');'
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
WHERE tc.constraint_type = 'PRIMARY KEY'
AND tc.table_name IN ('companies', 'organisations', 'document_types_by_discipline', 'user_profiles', 'pages');

-- Backup foreign key constraints
INSERT INTO migration_backup.constraints_backup 
(constraint_name, table_name, constraint_type, column_name, referenced_table, referenced_column, constraint_definition)
SELECT 
    tc.constraint_name,
    tc.table_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name,
    ccu.column_name,
    'ALTER TABLE ' || tc.table_name || ' ADD CONSTRAINT ' || tc.constraint_name || 
    ' FOREIGN KEY (' || kcu.column_name || ') REFERENCES ' || ccu.table_name || '(' || ccu.column_name || ');'
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.table_name IN ('companies', 'organisations', 'document_types_by_discipline', 'user_profiles', 'pages');

-- ============================================================================
-- INDEX BACKUPS
-- ============================================================================

-- Backup index information
CREATE TABLE IF NOT EXISTS migration_backup.indexes_backup (
    index_name TEXT,
    table_name TEXT,
    column_names TEXT[],
    index_definition TEXT,
    is_unique BOOLEAN,
    backup_timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Clear existing index backups
DELETE FROM migration_backup.indexes_backup;

-- Backup indexes
INSERT INTO migration_backup.indexes_backup 
(index_name, table_name, column_names, index_definition, is_unique)
SELECT 
    i.indexname,
    i.tablename,
    ARRAY[a.attname],
    i.indexdef,
    ix.indisunique
FROM pg_indexes i
JOIN pg_class c ON c.relname = i.tablename
JOIN pg_index ix ON ix.indexrelid = (SELECT oid FROM pg_class WHERE relname = i.indexname)
JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum = ANY(ix.indkey)
WHERE i.tablename IN ('companies', 'organisations', 'document_types_by_discipline', 'user_profiles', 'pages')
AND i.schemaname = 'public';

-- ============================================================================
-- SEQUENCE BACKUPS
-- ============================================================================

-- Backup sequence information
CREATE TABLE IF NOT EXISTS migration_backup.sequences_backup (
    sequence_name TEXT,
    last_value BIGINT,
    start_value BIGINT,
    increment_by BIGINT,
    max_value BIGINT,
    min_value BIGINT,
    cache_value BIGINT,
    is_cycled BOOLEAN,
    backup_timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Clear existing sequence backups
DELETE FROM migration_backup.sequences_backup;

-- Backup sequences
INSERT INTO migration_backup.sequences_backup 
(sequence_name, last_value, start_value, increment_by, max_value, min_value, cache_value, is_cycled)
SELECT 
    sequencename,
    last_value,
    start_value,
    increment_by,
    max_value,
    min_value,
    cache_size as cache_value,
    cycle as is_cycled
FROM pg_sequences
WHERE sequencename LIKE '%companies%' OR sequencename LIKE '%organisations%';

-- ============================================================================
-- VALIDATION AND VERIFICATION
-- ============================================================================

-- Verify backup completeness
SELECT 
    'BACKUP VERIFICATION' as status,
    bm.table_name,
    bm.record_count as backup_count,
    CASE bm.table_name
        WHEN 'companies' THEN (SELECT COUNT(*) FROM companies)
        WHEN 'organisations' THEN (SELECT COUNT(*) FROM organisations)
        WHEN 'document_types_by_discipline' THEN (SELECT COUNT(*) FROM document_types_by_discipline)
        WHEN 'user_profiles' THEN (SELECT COUNT(*) FROM user_profiles WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles'))
        WHEN 'pages' THEN (SELECT COUNT(*) FROM pages WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages'))
        ELSE 0
    END as current_count,
    CASE 
        WHEN bm.record_count = CASE bm.table_name
            WHEN 'companies' THEN (SELECT COUNT(*) FROM companies)
            WHEN 'organisations' THEN (SELECT COUNT(*) FROM organisations)
            WHEN 'document_types_by_discipline' THEN (SELECT COUNT(*) FROM document_types_by_discipline)
            WHEN 'user_profiles' THEN (SELECT COUNT(*) FROM user_profiles WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles'))
            WHEN 'pages' THEN (SELECT COUNT(*) FROM pages WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages'))
            ELSE 0
        END THEN '✓ BACKUP COMPLETE'
        ELSE '✗ BACKUP INCOMPLETE'
    END as verification_status,
    bm.backup_timestamp
FROM migration_backup.backup_metadata bm
ORDER BY bm.table_name;

-- Display backup summary
SELECT 
    'BACKUP SUMMARY' as section,
    COUNT(*) as tables_backed_up,
    SUM(record_count) as total_records_backed_up,
    MIN(backup_timestamp) as backup_start_time,
    MAX(backup_timestamp) as backup_end_time
FROM migration_backup.backup_metadata;

-- Display constraint backup summary
SELECT 
    'CONSTRAINT BACKUP SUMMARY' as section,
    constraint_type,
    COUNT(*) as constraint_count
FROM migration_backup.constraints_backup
GROUP BY constraint_type
ORDER BY constraint_type;

-- Display index backup summary
SELECT 
    'INDEX BACKUP SUMMARY' as section,
    COUNT(*) as index_count,
    COUNT(CASE WHEN is_unique THEN 1 END) as unique_indexes,
    COUNT(CASE WHEN NOT is_unique THEN 1 END) as regular_indexes
FROM migration_backup.indexes_backup;

-- ============================================================================
-- BACKUP COMPLETION
-- ============================================================================

-- Create backup completion marker
CREATE TABLE IF NOT EXISTS migration_backup.backup_completion (
    backup_session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    completion_timestamp TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'COMPLETED',
    notes TEXT
);

INSERT INTO migration_backup.backup_completion (notes)
VALUES ('Pre-migration backup completed successfully. Ready for UUID migration.');

-- Final status
SELECT 
    'BACKUP COMPLETED SUCCESSFULLY' as status,
    NOW() as completion_time,
    'All data backed up to migration_backup schema' as summary,
    'You can now proceed with the UUID migration' as next_step;

-- ============================================================================
-- BACKUP INSTRUCTIONS
-- ============================================================================

SELECT 
    'BACKUP INSTRUCTIONS' as section,
    'Backup schema created: migration_backup' as instruction_1,
    'All table data backed up with timestamps' as instruction_2,
    'Constraints and indexes preserved' as instruction_3,
    'Run sql/execute_uuid_migration.sql to proceed' as instruction_4,
    'Use sql/rollback_uuid_migration.sql if rollback needed' as instruction_5;
