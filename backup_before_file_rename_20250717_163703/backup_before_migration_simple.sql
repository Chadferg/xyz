-- ============================================================================
-- SIMPLIFIED PRE-MIGRATION BACKUP SCRIPT
-- ============================================================================
-- This is a simplified backup script that's more reliable for Supabase.
-- Run this script BEFORE executing the migration to ensure data safety.
-- 
-- Run Date: 2025-03-07
-- Purpose: Create essential backups for UUID migration
-- ============================================================================

-- Create backup schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS migration_backup;

-- ============================================================================
-- ESSENTIAL DATA BACKUPS
-- ============================================================================

-- Backup companies table
DROP TABLE IF EXISTS migration_backup.companies_backup;
CREATE TABLE migration_backup.companies_backup AS 
SELECT * FROM companies;

-- Backup organisations table
DROP TABLE IF EXISTS migration_backup.organisations_backup;
CREATE TABLE migration_backup.organisations_backup AS 
SELECT * FROM organisations;

-- Backup document_types_by_discipline table
DROP TABLE IF EXISTS migration_backup.document_types_by_discipline_backup;
CREATE TABLE migration_backup.document_types_by_discipline_backup AS 
SELECT * FROM document_types_by_discipline;

-- Backup user_management table (if it exists and has company references)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_management' AND table_schema = 'public') THEN
        DROP TABLE IF EXISTS migration_backup.user_management_backup;
        EXECUTE 'CREATE TABLE migration_backup.user_management_backup AS SELECT * FROM user_management';
    END IF;
END $$;

-- Backup pages table (if it exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages' AND table_schema = 'public') THEN
        DROP TABLE IF EXISTS migration_backup.pages_backup;
        EXECUTE 'CREATE TABLE migration_backup.pages_backup AS SELECT * FROM pages';
    END IF;
END $$;

-- ============================================================================
-- BACKUP VERIFICATION
-- ============================================================================

-- Create backup metadata table
CREATE TABLE IF NOT EXISTS migration_backup.backup_metadata (
    backup_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name TEXT NOT NULL,
    record_count INTEGER NOT NULL,
    backup_timestamp TIMESTAMPTZ DEFAULT NOW(),
    notes TEXT
);

-- Clear existing metadata
DELETE FROM migration_backup.backup_metadata;

-- Record backup metadata
INSERT INTO migration_backup.backup_metadata (table_name, record_count, notes)
SELECT 'companies', COUNT(*), 'Essential backup before UUID migration'
FROM migration_backup.companies_backup;

INSERT INTO migration_backup.backup_metadata (table_name, record_count, notes)
SELECT 'organisations', COUNT(*), 'Essential backup before UUID migration'
FROM migration_backup.organisations_backup;

INSERT INTO migration_backup.backup_metadata (table_name, record_count, notes)
SELECT 'document_types_by_discipline', COUNT(*), 'Essential backup before UUID migration'
FROM migration_backup.document_types_by_discipline_backup;

-- Add user_management if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_management_backup' AND table_schema = 'migration_backup') THEN
        INSERT INTO migration_backup.backup_metadata (table_name, record_count, notes)
        SELECT 'user_management', COUNT(*), 'Essential backup before UUID migration'
        FROM migration_backup.user_management_backup;
    END IF;
END $$;

-- Add pages if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages_backup' AND table_schema = 'migration_backup') THEN
        INSERT INTO migration_backup.backup_metadata (table_name, record_count, notes)
        SELECT 'pages', COUNT(*), 'Essential backup before UUID migration'
        FROM migration_backup.pages_backup;
    END IF;
END $$;

-- ============================================================================
-- VERIFICATION REPORT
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
        WHEN 'user_management' THEN (
            CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_management' AND table_schema = 'public') 
            THEN (SELECT COUNT(*) FROM user_management) 
            ELSE 0 END
        )
        WHEN 'pages' THEN (
            CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages' AND table_schema = 'public') 
            THEN (SELECT COUNT(*) FROM pages) 
            ELSE 0 END
        )
        ELSE 0
    END as current_count,
    CASE 
        WHEN bm.record_count = CASE bm.table_name
            WHEN 'companies' THEN (SELECT COUNT(*) FROM companies)
            WHEN 'organisations' THEN (SELECT COUNT(*) FROM organisations)
            WHEN 'document_types_by_discipline' THEN (SELECT COUNT(*) FROM document_types_by_discipline)
            WHEN 'user_management' THEN (
                CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_management' AND table_schema = 'public') 
                THEN (SELECT COUNT(*) FROM user_management) 
                ELSE 0 END
            )
            WHEN 'pages' THEN (
                CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages' AND table_schema = 'public') 
                THEN (SELECT COUNT(*) FROM pages) 
                ELSE 0 END
            )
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

-- Create backup completion marker
CREATE TABLE IF NOT EXISTS migration_backup.backup_completion (
    backup_session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    completion_timestamp TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'COMPLETED',
    notes TEXT
);

-- Clear existing completion records
DELETE FROM migration_backup.backup_completion;

INSERT INTO migration_backup.backup_completion (notes)
VALUES ('Simplified pre-migration backup completed successfully. Ready for UUID migration.');

-- Final status
SELECT 
    'BACKUP COMPLETED SUCCESSFULLY' as status,
    NOW() as completion_time,
    'Essential data backed up to migration_backup schema' as summary,
    'You can now proceed with the UUID migration' as next_step;

-- ============================================================================
-- NEXT STEPS
-- ============================================================================

SELECT 
    'NEXT STEPS' as section,
    '1. Verify all backup verification shows ✓ BACKUP COMPLETE' as step_1,
    '2. Run sql/execute_uuid_migration.sql to proceed with migration' as step_2,
    '3. Use sql/rollback_uuid_migration.sql if rollback needed' as step_3,
    '4. Run sql/audit_uuid_structure.sql after migration to validate' as step_4;
