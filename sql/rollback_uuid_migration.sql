-- ============================================================================
-- SUPABASE UUID MIGRATION ROLLBACK SCRIPT
-- ============================================================================
-- This script provides rollback functionality for the UUID migration.
-- Use this ONLY if the migration fails or needs to be reverted.
-- 
-- IMPORTANT: This assumes you have a backup of your data!
-- Run Date: 2025-03-07
-- ============================================================================

-- Enable detailed logging (Supabase compatible)
-- Note: Run this script in Supabase SQL Editor or compatible PostgreSQL client

-- Start transaction for rollback capability
BEGIN;

-- ============================================================================
-- ROLLBACK PREPARATION
-- ============================================================================

-- Create rollback status table
CREATE TEMP TABLE rollback_status (
    step_number INTEGER,
    step_description TEXT,
    status TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Log rollback start
INSERT INTO rollback_status (step_number, step_description, status)
VALUES (1, 'Starting UUID migration rollback', 'INITIATED');

-- ============================================================================
-- STEP 1: DROP NEW UUID CONSTRAINTS
-- ============================================================================

-- Drop foreign key constraints created during migration
DO $$
DECLARE
    constraint_record RECORD;
BEGIN
    -- Drop new UUID foreign key constraints
    FOR constraint_record IN
        SELECT tc.constraint_name, tc.table_name
        FROM information_schema.table_constraints tc
        WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.constraint_name LIKE 'fk_%_company_id'
        OR tc.constraint_name LIKE 'fk_%_organisation_id'
    LOOP
        EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', 
                      constraint_record.table_name, constraint_record.constraint_name);
        RAISE NOTICE 'Dropped constraint % from table %', 
                     constraint_record.constraint_name, constraint_record.table_name;
    END LOOP;
END $$;

-- Drop primary key constraints on UUID columns
ALTER TABLE companies DROP CONSTRAINT IF EXISTS companies_pkey;
ALTER TABLE organisations DROP CONSTRAINT IF EXISTS organisations_pkey;

INSERT INTO rollback_status (step_number, step_description, status)
VALUES (2, 'Dropped UUID constraints', 'COMPLETED');

-- ============================================================================
-- STEP 2: RESTORE INTEGER COLUMNS
-- ============================================================================

-- Add back integer ID columns
ALTER TABLE companies ADD COLUMN id_backup INTEGER;
ALTER TABLE organisations ADD COLUMN id_backup INTEGER;

-- Add back integer foreign key columns
ALTER TABLE document_types_by_discipline ADD COLUMN company_id_backup INTEGER;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') THEN
        ALTER TABLE user_profiles ADD COLUMN company_id_backup INTEGER;
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages') THEN
        ALTER TABLE pages ADD COLUMN organisation_id_backup INTEGER;
    END IF;
END $$;

INSERT INTO rollback_status (step_number, step_description, status)
VALUES (3, 'Added backup integer columns', 'COMPLETED');

-- ============================================================================
-- STEP 3: RESTORE DATA FROM BACKUP
-- ============================================================================

-- This step requires manual intervention to restore from backup
-- The following is a template - adjust based on your backup method

/*
-- Example restore commands (adjust based on your backup method):

-- Option 1: If you have a SQL dump
-- \i /path/to/your/backup.sql

-- Option 2: If you have individual table backups
-- COPY companies(id_backup, name, active, created_at, updated_at) FROM '/path/to/companies_backup.csv' WITH CSV HEADER;
-- COPY organisations(id_backup, name, sector_id, is_active, is_template, created_at, updated_at) FROM '/path/to/organisations_backup.csv' WITH CSV HEADER;

-- Option 3: Manual data restoration (if you have the data)
-- You would need to manually insert the original integer IDs here
*/

-- For now, we'll create a placeholder that generates sequential IDs
-- THIS IS NOT IDEAL - YOU SHOULD RESTORE FROM YOUR ACTUAL BACKUP

-- Generate sequential IDs for companies (TEMPORARY SOLUTION)
WITH numbered_companies AS (
    SELECT id as uuid_id, ROW_NUMBER() OVER (ORDER BY created_at) as new_id
    FROM companies
)
UPDATE companies 
SET id_backup = nc.new_id
FROM numbered_companies nc
WHERE companies.id = nc.uuid_id;

-- Generate sequential IDs for organisations (TEMPORARY SOLUTION)
WITH numbered_orgs AS (
    SELECT id as uuid_id, ROW_NUMBER() OVER (ORDER BY created_at) as new_id
    FROM organisations
)
UPDATE organisations 
SET id_backup = no.new_id
FROM numbered_orgs no
WHERE organisations.id = no.uuid_id;

-- Update foreign key references
UPDATE document_types_by_discipline 
SET company_id_backup = c.id_backup
FROM companies c
WHERE document_types_by_discipline.company_id = c.id;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') THEN
        UPDATE user_profiles 
        SET company_id_backup = c.id_backup
        FROM companies c
        WHERE user_profiles.company_id = c.id;
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages') THEN
        UPDATE pages 
        SET organisation_id_backup = o.id_backup
        FROM organisations o
        WHERE pages.organisation_id = o.id;
    END IF;
END $$;

INSERT INTO rollback_status (step_number, step_description, status)
VALUES (4, 'Restored integer ID data (TEMPORARY - USE REAL BACKUP)', 'COMPLETED');

-- ============================================================================
-- STEP 4: REPLACE UUID COLUMNS WITH INTEGER COLUMNS
-- ============================================================================

-- Drop UUID columns and rename integer columns
ALTER TABLE companies DROP COLUMN id;
ALTER TABLE companies RENAME COLUMN id_backup TO id;

ALTER TABLE organisations DROP COLUMN id;
ALTER TABLE organisations RENAME COLUMN id_backup TO id;

-- Update foreign key columns
ALTER TABLE document_types_by_discipline DROP COLUMN company_id;
ALTER TABLE document_types_by_discipline RENAME COLUMN company_id_backup TO company_id;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') THEN
        ALTER TABLE user_profiles DROP COLUMN company_id;
        ALTER TABLE user_profiles RENAME COLUMN company_id_backup TO company_id;
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages') THEN
        ALTER TABLE pages DROP COLUMN organisation_id;
        ALTER TABLE pages RENAME COLUMN organisation_id_backup TO organisation_id;
    END IF;
END $$;

INSERT INTO rollback_status (step_number, step_description, status)
VALUES (5, 'Replaced UUID columns with integer columns', 'COMPLETED');

-- ============================================================================
-- STEP 5: RECREATE INTEGER CONSTRAINTS
-- ============================================================================

-- Recreate primary key constraints with SERIAL
ALTER TABLE companies ADD PRIMARY KEY (id);
ALTER TABLE organisations ADD PRIMARY KEY (id);

-- Create sequences for auto-increment (if they don't exist)
DO $$
BEGIN
    -- Create sequence for companies if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM pg_sequences WHERE sequencename = 'companies_id_seq') THEN
        CREATE SEQUENCE companies_id_seq;
        ALTER TABLE companies ALTER COLUMN id SET DEFAULT nextval('companies_id_seq');
        SELECT setval('companies_id_seq', COALESCE(MAX(id), 1)) FROM companies;
    END IF;
    
    -- Create sequence for organisations if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM pg_sequences WHERE sequencename = 'organisations_id_seq') THEN
        CREATE SEQUENCE organisations_id_seq;
        ALTER TABLE organisations ALTER COLUMN id SET DEFAULT nextval('organisations_id_seq');
        SELECT setval('organisations_id_seq', COALESCE(MAX(id), 1)) FROM organisations;
    END IF;
END $$;

-- Recreate foreign key constraints
ALTER TABLE document_types_by_discipline 
ADD CONSTRAINT fk_document_types_company_id 
FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') THEN
        ALTER TABLE user_profiles 
        ADD CONSTRAINT fk_user_profiles_company_id 
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pages') THEN
        ALTER TABLE pages 
        ADD CONSTRAINT fk_pages_organisation_id 
        FOREIGN KEY (organisation_id) REFERENCES organisations(id) ON DELETE SET NULL;
    END IF;
END $$;

INSERT INTO rollback_status (step_number, step_description, status)
VALUES (6, 'Recreated integer constraints and sequences', 'COMPLETED');

-- ============================================================================
-- STEP 6: VALIDATION
-- ============================================================================

-- Verify rollback success
SELECT 
    'ROLLBACK VALIDATION' as status,
    'companies' as table_name,
    COUNT(*) as record_count,
    pg_typeof(id) as id_data_type,
    CASE 
        WHEN pg_typeof(id) = 'integer'::regtype THEN '✓ INTEGER RESTORED'
        ELSE '✗ STILL UUID'
    END as validation_status
FROM companies

UNION ALL

SELECT 
    'ROLLBACK VALIDATION',
    'organisations',
    COUNT(*),
    pg_typeof(id),
    CASE 
        WHEN pg_typeof(id) = 'integer'::regtype THEN '✓ INTEGER RESTORED'
        ELSE '✗ STILL UUID'
    END
FROM organisations;

-- Verify foreign key relationships
SELECT 
    'FOREIGN KEY VALIDATION' as status,
    'document_types -> companies' as relationship,
    COUNT(*) as total_doc_types,
    COUNT(c.id) as valid_references,
    COUNT(*) - COUNT(c.id) as orphaned_records
FROM document_types_by_discipline dt
LEFT JOIN companies c ON dt.company_id = c.id;

INSERT INTO rollback_status (step_number, step_description, status)
VALUES (7, 'Validation completed', 'COMPLETED');

-- ============================================================================
-- ROLLBACK COMPLETION
-- ============================================================================

-- Display rollback summary
SELECT 
    'ROLLBACK STATUS SUMMARY' as section,
    step_number,
    step_description,
    status,
    timestamp
FROM rollback_status
ORDER BY step_number;

-- Final status
SELECT 
    'ROLLBACK COMPLETED' as status,
    NOW() as completion_time,
    'Database reverted to integer primary keys' as summary,
    'IMPORTANT: Verify data integrity and restore from backup if needed' as warning;

-- Commit the rollback transaction
COMMIT;

-- ============================================================================
-- POST-ROLLBACK INSTRUCTIONS
-- ============================================================================

SELECT 
    'POST-ROLLBACK INSTRUCTIONS' as section,
    'Verify all data is correct and complete' as instruction_1,
    'Restore from backup if data is missing or corrupted' as instruction_2,
    'Update application code to handle integer IDs again' as instruction_3,
    'Test all functionality thoroughly' as instruction_4,
    'Document lessons learned for future migration attempts' as instruction_5;
