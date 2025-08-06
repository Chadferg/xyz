-- ============================================================================
-- SUPABASE UUID MIGRATION EXECUTION SCRIPT
-- ============================================================================
-- This script performs the complete migration from INTEGER to UUID primary keys
-- for companies and organisations tables, along with all foreign key updates.
-- 
-- IMPORTANT: This script should be run during a maintenance window
-- BACKUP YOUR DATABASE BEFORE RUNNING THIS SCRIPT!
-- 
-- Run Date: 2025-03-07
-- Estimated Duration: 15-30 minutes depending on data volume
-- ============================================================================

-- Enable detailed logging (Supabase compatible)
-- Note: Run this script in Supabase SQL Editor or compatible PostgreSQL client

-- Start transaction for rollback capability
BEGIN;

-- ============================================================================
-- PHASE 1: PREPARATION AND VALIDATION
-- ============================================================================

-- Create backup information table
CREATE TEMP TABLE migration_backup_info (
    table_name TEXT,
    record_count INTEGER,
    backup_timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Record current state for validation
INSERT INTO migration_backup_info (table_name, record_count)
SELECT 'companies', COUNT(*) FROM companies
UNION ALL
SELECT 'organisations', COUNT(*) FROM organisations  
UNION ALL
SELECT 'document_types_by_discipline', COUNT(*) FROM document_types_by_discipline
UNION ALL
SELECT 'user_management', COUNT(*) FROM user_management WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_management')
UNION ALL
SELECT 'pages', COUNT(*) FROM pages WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages');

-- Display current state
SELECT 
    'MIGRATION STARTING - CURRENT STATE' as status,
    table_name,
    record_count,
    backup_timestamp
FROM migration_backup_info
ORDER BY table_name;

-- ============================================================================
-- PHASE 2: ADD UUID COLUMNS TO PRIMARY TABLES
-- ============================================================================

-- Add UUID columns to companies table
ALTER TABLE companies ADD COLUMN IF NOT EXISTS uuid UUID;

-- Add UUID columns to organisations table  
ALTER TABLE organisations ADD COLUMN IF NOT EXISTS uuid UUID;

-- Generate UUIDs for existing records (ensure uniqueness)
UPDATE companies SET uuid = gen_random_uuid() WHERE uuid IS NULL;
UPDATE organisations SET uuid = gen_random_uuid() WHERE uuid IS NULL;

-- Handle potential duplicate UUIDs by regenerating them
DO $$
DECLARE
    duplicate_count INTEGER;
BEGIN
    -- Check for duplicates in companies
    SELECT COUNT(*) INTO duplicate_count
    FROM (
        SELECT uuid, COUNT(*) 
        FROM companies 
        WHERE uuid IS NOT NULL 
        GROUP BY uuid 
        HAVING COUNT(*) > 1
    ) duplicates;
    
    IF duplicate_count > 0 THEN
        -- Regenerate UUIDs for duplicates
        UPDATE companies 
        SET uuid = gen_random_uuid() 
        WHERE uuid IN (
            SELECT uuid 
            FROM companies 
            GROUP BY uuid 
            HAVING COUNT(*) > 1
        );
    END IF;
    
    -- Check for duplicates in organisations
    SELECT COUNT(*) INTO duplicate_count
    FROM (
        SELECT uuid, COUNT(*) 
        FROM organisations 
        WHERE uuid IS NOT NULL 
        GROUP BY uuid 
        HAVING COUNT(*) > 1
    ) duplicates;
    
    IF duplicate_count > 0 THEN
        -- Regenerate UUIDs for duplicates
        UPDATE organisations 
        SET uuid = gen_random_uuid() 
        WHERE uuid IN (
            SELECT uuid 
            FROM organisations 
            GROUP BY uuid 
            HAVING COUNT(*) > 1
        );
    END IF;
END $$;

-- Verify UUID generation
SELECT 
    'UUID GENERATION COMPLETE' as status,
    'companies' as table_name,
    COUNT(*) as total_records,
    COUNT(uuid) as records_with_uuid,
    COUNT(*) - COUNT(uuid) as missing_uuids
FROM companies
UNION ALL
SELECT 
    'UUID GENERATION COMPLETE',
    'organisations',
    COUNT(*),
    COUNT(uuid),
    COUNT(*) - COUNT(uuid)
FROM organisations;

-- ============================================================================
-- PHASE 3: ADD TEMPORARY UUID FOREIGN KEY COLUMNS
-- ============================================================================

-- Add temporary UUID columns for foreign key migration
ALTER TABLE document_types_by_discipline ADD COLUMN IF NOT EXISTS company_uuid UUID;

-- Add temporary UUID column to user_profiles if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') THEN
        ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS company_uuid UUID;
    END IF;
END $$;

-- Add temporary UUID column to pages for organisation reference
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages') THEN
        ALTER TABLE pages ADD COLUMN IF NOT EXISTS organisation_uuid UUID;
    END IF;
END $$;

-- ============================================================================
-- PHASE 4: MIGRATE FOREIGN KEY DATA
-- ============================================================================

-- Migrate document_types_by_discipline.company_id to UUID
-- Handle potential data type mismatches by casting
UPDATE document_types_by_discipline d
SET company_uuid = c.uuid
FROM companies c
WHERE d.company_id::text = c.id::text;

-- Migrate user_profiles.company_id to UUID (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') THEN
        -- Handle potential data type mismatches
        UPDATE user_profiles u
        SET company_uuid = c.uuid
        FROM companies c
        WHERE u.company_id::text = c.id::text;
    END IF;
END $$;

-- Migrate pages.organisation_id to UUID (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages') THEN
        UPDATE pages p
        SET organisation_uuid = o.uuid
        FROM organisations o
        WHERE p.organisation_id::text = o.id::text;
    END IF;
END $$;

-- Verify foreign key data migration
SELECT 
    'FOREIGN KEY MIGRATION STATUS' as status,
    'document_types_by_discipline' as table_name,
    COUNT(*) as total_records,
    COUNT(company_uuid) as migrated_records,
    COUNT(*) - COUNT(company_uuid) as unmigrated_records
FROM document_types_by_discipline


UNION ALL

SELECT 
    'FOREIGN KEY MIGRATION STATUS',
    'pages',
    COUNT(*),
    COUNT(organisation_uuid),
    COUNT(*) - COUNT(organisation_uuid)
FROM pages
WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages');

-- ============================================================================
-- PHASE 5: DROP DEPENDENT OBJECTS AND CONSTRAINTS
-- ============================================================================

-- Store view definitions for recreation later
CREATE TEMP TABLE view_definitions AS
SELECT 
    schemaname,
    viewname,
    definition
FROM pg_views 
WHERE viewname = 'v_document_types_lookup'
AND schemaname = 'public';

-- Drop dependent views that reference company_id
DROP VIEW IF EXISTS v_document_types_lookup CASCADE;

-- Drop existing foreign key constraints
DO $$
DECLARE
    constraint_record RECORD;
BEGIN
    -- Drop foreign key constraints referencing companies.id
    FOR constraint_record IN
        SELECT tc.constraint_name, tc.table_name
        FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
        JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
        WHERE tc.constraint_type = 'FOREIGN KEY'
        AND ccu.table_name = 'companies'
        AND ccu.column_name = 'id'
    LOOP
        EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', 
                      constraint_record.table_name, constraint_record.constraint_name);
        RAISE NOTICE 'Dropped constraint % from table %', 
                     constraint_record.constraint_name, constraint_record.table_name;
    END LOOP;

    -- Drop foreign key constraints referencing organisations.id
    FOR constraint_record IN
        SELECT tc.constraint_name, tc.table_name
        FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
        JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
        WHERE tc.constraint_type = 'FOREIGN KEY'
        AND ccu.table_name = 'organisations'
        AND ccu.column_name = 'id'
    LOOP
        EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', 
                      constraint_record.table_name, constraint_record.constraint_name);
        RAISE NOTICE 'Dropped constraint % from table %', 
                     constraint_record.constraint_name, constraint_record.table_name;
    END LOOP;
END $$;

-- Drop primary key constraints
ALTER TABLE companies DROP CONSTRAINT IF EXISTS companies_pkey;
ALTER TABLE organisations DROP CONSTRAINT IF EXISTS organisations_pkey;

-- ============================================================================
-- PHASE 6: RENAME COLUMNS AND RECREATE CONSTRAINTS
-- ============================================================================

-- Rename columns in companies table
ALTER TABLE companies DROP COLUMN id;
ALTER TABLE companies RENAME COLUMN uuid TO id;

-- Rename columns in organisations table
ALTER TABLE organisations DROP COLUMN id;
ALTER TABLE organisations RENAME COLUMN uuid TO id;

-- Recreate primary key constraints
ALTER TABLE companies ADD PRIMARY KEY (id);
ALTER TABLE organisations ADD PRIMARY KEY (id);

-- Rename foreign key columns in dependent tables
ALTER TABLE document_types_by_discipline DROP COLUMN company_id;
ALTER TABLE document_types_by_discipline RENAME COLUMN company_uuid TO company_id;

-- Handle user_profiles table if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') THEN
        ALTER TABLE user_profiles DROP COLUMN company_id;
        ALTER TABLE user_profiles RENAME COLUMN company_uuid TO company_id;
    END IF;
END $$;

-- Handle pages table if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages') THEN
        ALTER TABLE pages DROP COLUMN organisation_id;
        ALTER TABLE pages RENAME COLUMN organisation_uuid TO organisation_id;
    END IF;
END $$;

-- ============================================================================
-- PHASE 7: DATA CLEANUP AND FOREIGN KEY CONSTRAINTS
-- ============================================================================

-- Clean up orphaned records before creating foreign key constraints
-- Remove document_types_by_discipline records that reference non-existent companies
DELETE FROM document_types_by_discipline 
WHERE company_id NOT IN (SELECT id FROM companies);

-- Display cleanup results
SELECT 
    'DATA CLEANUP RESULTS' as status,
    'document_types_by_discipline' as table_name,
    COUNT(*) as remaining_records,
    (SELECT record_count FROM migration_backup_info WHERE table_name = 'document_types_by_discipline') - COUNT(*) as deleted_orphaned_records
FROM document_types_by_discipline;

-- Recreate foreign key constraint for document_types_by_discipline
ALTER TABLE document_types_by_discipline 
ADD CONSTRAINT fk_document_types_company_id 
FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE;

-- Recreate foreign key constraint for user_profiles if table exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') THEN
        ALTER TABLE user_profiles 
        ADD CONSTRAINT fk_user_profiles_company_id 
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Recreate foreign key constraint for pages if table exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages') THEN
        ALTER TABLE pages 
        ADD CONSTRAINT fk_pages_organisation_id 
        FOREIGN KEY (organisation_id) REFERENCES organisations(id) ON DELETE SET NULL;
    END IF;
END $$;

-- ============================================================================
-- PHASE 8: CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

-- Create indexes on new UUID primary keys (if not automatically created)
CREATE INDEX IF NOT EXISTS idx_companies_id ON companies(id);
CREATE INDEX IF NOT EXISTS idx_organisations_id ON organisations(id);

-- Create indexes on foreign key columns
CREATE INDEX IF NOT EXISTS idx_document_types_company_id ON document_types_by_discipline(company_id);

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') THEN
        CREATE INDEX IF NOT EXISTS idx_user_profiles_company_id ON user_profiles(company_id);
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages') THEN
        CREATE INDEX IF NOT EXISTS idx_pages_organisation_id ON pages(organisation_id);
    END IF;
END $$;

-- ============================================================================
-- PHASE 9: VALIDATION AND VERIFICATION
-- ============================================================================

-- Verify data integrity
SELECT 
    'MIGRATION VALIDATION' as status,
    'companies' as table_name,
    COUNT(*) as current_count,
    (SELECT record_count FROM migration_backup_info WHERE table_name = 'companies') as original_count,
    CASE 
        WHEN COUNT(*) = (SELECT record_count FROM migration_backup_info WHERE table_name = 'companies') 
        THEN '✓ MATCH' 
        ELSE '✗ MISMATCH' 
    END as validation_status
FROM companies

UNION ALL

SELECT 
    'MIGRATION VALIDATION',
    'organisations',
    COUNT(*),
    (SELECT record_count FROM migration_backup_info WHERE table_name = 'organisations'),
    CASE 
        WHEN COUNT(*) = (SELECT record_count FROM migration_backup_info WHERE table_name = 'organisations') 
        THEN '✓ MATCH' 
        ELSE '✗ MISMATCH' 
    END
FROM organisations

UNION ALL

SELECT 
    'MIGRATION VALIDATION',
    'document_types_by_discipline',
    COUNT(*),
    (SELECT record_count FROM migration_backup_info WHERE table_name = 'document_types_by_discipline'),
    CASE 
        WHEN COUNT(*) = (SELECT record_count FROM migration_backup_info WHERE table_name = 'document_types_by_discipline') 
        THEN '✓ MATCH' 
        ELSE '✗ MISMATCH' 
    END
FROM document_types_by_discipline;

-- Verify foreign key relationships
SELECT 
    'FOREIGN KEY VALIDATION' as status,
    'document_types -> companies' as relationship,
    COUNT(*) as total_doc_types,
    COUNT(c.id) as valid_references,
    COUNT(*) - COUNT(c.id) as orphaned_records
FROM document_types_by_discipline dt
LEFT JOIN companies c ON dt.company_id = c.id


UNION ALL

SELECT 
    'FOREIGN KEY VALIDATION',
    'pages -> organisations',
    COUNT(*),
    COUNT(o.id),
    COUNT(*) - COUNT(o.id)
FROM pages p
LEFT JOIN organisations o ON p.organisation_id = o.id
WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages');

-- Verify UUID format and uniqueness
SELECT 
    'UUID VALIDATION' as status,
    'companies' as table_name,
    COUNT(*) as total_records,
    COUNT(DISTINCT id) as unique_ids,
    CASE 
        WHEN COUNT(*) = COUNT(DISTINCT id) THEN '✓ ALL UNIQUE' 
        ELSE '✗ DUPLICATES FOUND' 
    END as uniqueness_check,
    CASE 
        WHEN COUNT(*) = COUNT(CASE WHEN id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN 1 END)
        THEN '✓ ALL VALID UUIDs'
        ELSE '✗ INVALID UUIDs FOUND'
    END as format_check
FROM companies

UNION ALL

SELECT 
    'UUID VALIDATION',
    'organisations',
    COUNT(*),
    COUNT(DISTINCT id),
    CASE 
        WHEN COUNT(*) = COUNT(DISTINCT id) THEN '✓ ALL UNIQUE' 
        ELSE '✗ DUPLICATES FOUND' 
    END,
    CASE 
        WHEN COUNT(*) = COUNT(CASE WHEN id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN 1 END)
        THEN '✓ ALL VALID UUIDs'
        ELSE '✗ INVALID UUIDs FOUND'
    END
FROM organisations;

-- Final constraint verification
SELECT 
    'CONSTRAINT VERIFICATION' as status,
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name as referenced_table,
    ccu.column_name as referenced_column
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
LEFT JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
WHERE tc.table_name IN ('companies', 'organisations', 'document_types_by_discipline', 'user_profiles', 'pages')
AND tc.constraint_type IN ('PRIMARY KEY', 'FOREIGN KEY')
ORDER BY tc.table_name, tc.constraint_type, tc.constraint_name;

-- ============================================================================
-- PHASE 10: RECREATE DEPENDENT OBJECTS
-- ============================================================================

-- Recreate the v_document_types_lookup view if it existed
DO $$
DECLARE
    view_def TEXT;
BEGIN
    SELECT definition INTO view_def 
    FROM view_definitions 
    WHERE viewname = 'v_document_types_lookup' 
    LIMIT 1;
    
    IF view_def IS NOT NULL THEN
        -- Recreate the view with the same definition
        -- The view should automatically use the new UUID company_id column
        EXECUTE 'CREATE VIEW v_document_types_lookup AS ' || view_def;
        RAISE NOTICE 'Recreated view: v_document_types_lookup';
    END IF;
END $$;

-- ============================================================================
-- MIGRATION COMPLETION
-- ============================================================================

-- Display final summary
SELECT 
    'MIGRATION COMPLETED SUCCESSFULLY' as status,
    NOW() as completion_time,
    'All tables migrated to UUID primary keys' as summary;

-- Commit the transaction
COMMIT;

-- Display final instructions
SELECT 
    'POST-MIGRATION INSTRUCTIONS' as section,
    'Update application code to handle UUID format' as instruction_1,
    'Test all functionality thoroughly' as instruction_2,
    'Monitor performance and error logs' as instruction_3,
    'Update API documentation with new UUID format' as instruction_4,
    'Verify that v_document_types_lookup view works correctly' as instruction_5;
