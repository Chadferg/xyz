-- ============================================================================
-- PROJECTS TABLE UUID MIGRATION SCRIPT (SIMPLIFIED)
-- ============================================================================
-- This script migrates the projects table from INTEGER to UUID primary keys
-- 
-- IMPORTANT: Run during maintenance window with database backup
-- Estimated Duration: 5-10 minutes depending on data volume
-- ============================================================================

-- Start transaction for rollback capability
BEGIN;

-- ============================================================================
-- PHASE 1: PREPARATION AND VALIDATION
-- ============================================================================

-- Create backup information
CREATE TEMP TABLE projects_backup_info AS
SELECT 
    'projects' as table_name,
    COUNT(*) as record_count,
    NOW() as backup_timestamp
FROM projects;

-- Display current state
SELECT 
    'MIGRATION STARTING - CURRENT STATE' as status,
    table_name,
    record_count,
    backup_timestamp
FROM projects_backup_info;

-- ============================================================================
-- PHASE 2: ADD UUID COLUMN AND MIGRATE DATA
-- ============================================================================

-- Add UUID column to projects table
ALTER TABLE projects ADD COLUMN IF NOT EXISTS uuid UUID;

-- Generate UUIDs for existing records
UPDATE projects SET uuid = gen_random_uuid() WHERE uuid IS NULL;

-- Handle potential duplicate UUIDs by regenerating them
DO $$
DECLARE
    duplicate_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO duplicate_count
    FROM (
        SELECT uuid, COUNT(*) 
        FROM projects 
        WHERE uuid IS NOT NULL 
        GROUP BY uuid 
        HAVING COUNT(*) > 1
    ) duplicates;
    
    IF duplicate_count > 0 THEN
        UPDATE projects 
        SET uuid = gen_random_uuid() 
        WHERE uuid IN (
            SELECT uuid 
            FROM projects 
            GROUP BY uuid 
            HAVING COUNT(*) > 1
        );
    END IF;
END $$;

-- Verify UUID generation
SELECT 
    'UUID GENERATION COMPLETE' as status,
    'projects' as table_name,
    COUNT(*) as total_records,
    COUNT(uuid) as records_with_uuid,
    COUNT(*) - COUNT(uuid) as missing_uuids
FROM projects;

-- ============================================================================
-- PHASE 3: HANDLE DEPENDENT TABLES MANUALLY
-- ============================================================================

-- Add project_uuid columns to known dependent tables
DO $$
BEGIN
    -- Add to contracts table if it exists and has project_id
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'contracts') AND
       EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'contracts' AND column_name = 'project_id') THEN
        
        -- Add project_uuid column if it doesn't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'contracts' AND column_name = 'project_uuid') THEN
            ALTER TABLE contracts ADD COLUMN project_uuid UUID;
            RAISE NOTICE 'Added project_uuid column to contracts table';
        ELSE
            RAISE NOTICE 'project_uuid column already exists in contracts table';
        END IF;
    END IF;

    -- Add to contractors table if it exists and has project_id
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'contractors') AND
       EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'contractors' AND column_name = 'project_id') THEN
        
        -- Add project_uuid column if it doesn't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'contractors' AND column_name = 'project_uuid') THEN
            ALTER TABLE contractors ADD COLUMN project_uuid UUID;
            RAISE NOTICE 'Added project_uuid column to contractors table';
        ELSE
            RAISE NOTICE 'project_uuid column already exists in contractors table';
        END IF;
    END IF;

    -- Add to dropdown_options table if it exists and has project_id
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'dropdown_options') AND
       EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'dropdown_options' AND column_name = 'project_id') THEN
        
        -- Add project_uuid column if it doesn't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'dropdown_options' AND column_name = 'project_uuid') THEN
            ALTER TABLE dropdown_options ADD COLUMN project_uuid UUID;
            RAISE NOTICE 'Added project_uuid column to dropdown_options table';
        ELSE
            RAISE NOTICE 'project_uuid column already exists in dropdown_options table';
        END IF;
    END IF;
END $$;

-- ============================================================================
-- PHASE 4: DISABLE USER TRIGGERS AND MIGRATE DATA TO UUID COLUMNS
-- ============================================================================

-- Disable only user-defined triggers (not system triggers like foreign key constraints)
DO $$
DECLARE
    trigger_record RECORD;
BEGIN
    -- Disable user triggers on contracts table
    FOR trigger_record IN 
        SELECT tgname 
        FROM pg_trigger t
        JOIN pg_class c ON t.tgrelid = c.oid
        WHERE c.relname = 'contracts' 
        AND NOT t.tgisinternal  -- Only user-defined triggers
    LOOP
        EXECUTE format('ALTER TABLE contracts DISABLE TRIGGER %I', trigger_record.tgname);
        RAISE NOTICE 'Disabled user trigger % on contracts table', trigger_record.tgname;
    END LOOP;

    -- Disable user triggers on contractors table
    FOR trigger_record IN 
        SELECT tgname 
        FROM pg_trigger t
        JOIN pg_class c ON t.tgrelid = c.oid
        WHERE c.relname = 'contractors' 
        AND NOT t.tgisinternal  -- Only user-defined triggers
    LOOP
        EXECUTE format('ALTER TABLE contractors DISABLE TRIGGER %I', trigger_record.tgname);
        RAISE NOTICE 'Disabled user trigger % on contractors table', trigger_record.tgname;
    END LOOP;

    -- Disable user triggers on dropdown_options table
    FOR trigger_record IN 
        SELECT tgname 
        FROM pg_trigger t
        JOIN pg_class c ON t.tgrelid = c.oid
        WHERE c.relname = 'dropdown_options' 
        AND NOT t.tgisinternal  -- Only user-defined triggers
    LOOP
        EXECUTE format('ALTER TABLE dropdown_options DISABLE TRIGGER %I', trigger_record.tgname);
        RAISE NOTICE 'Disabled user trigger % on dropdown_options table', trigger_record.tgname;
    END LOOP;
END $$;

-- Migrate data for contracts table
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'contracts' AND column_name = 'project_uuid') THEN
        UPDATE contracts 
        SET project_uuid = p.uuid 
        FROM projects p 
        WHERE contracts.project_id = p.id;
        
        RAISE NOTICE 'Migrated project references in contracts table';
    END IF;
END $$;

-- Migrate data for contractors table
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'contractors' AND column_name = 'project_uuid') THEN
        UPDATE contractors 
        SET project_uuid = p.uuid 
        FROM projects p 
        WHERE contractors.project_id = p.id;
        
        RAISE NOTICE 'Migrated project references in contractors table';
    END IF;
END $$;

-- Migrate data for dropdown_options table
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'dropdown_options' AND column_name = 'project_uuid') THEN
        UPDATE dropdown_options 
        SET project_uuid = p.uuid 
        FROM projects p 
        WHERE dropdown_options.project_id = p.id;
        
        RAISE NOTICE 'Migrated project references in dropdown_options table';
    END IF;
END $$;

-- ============================================================================
-- PHASE 5: DROP OLD FOREIGN KEYS AND COLUMNS
-- ============================================================================

-- Drop foreign key constraints (if they exist)
DO $$
BEGIN
    -- Drop contracts foreign key
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE table_name = 'contracts' AND constraint_type = 'FOREIGN KEY' 
               AND constraint_name LIKE '%project%') THEN
        EXECUTE 'ALTER TABLE contracts DROP CONSTRAINT ' || 
                (SELECT constraint_name FROM information_schema.table_constraints 
                 WHERE table_name = 'contracts' AND constraint_type = 'FOREIGN KEY' 
                 AND constraint_name LIKE '%project%' LIMIT 1);
        RAISE NOTICE 'Dropped foreign key constraint from contracts';
    END IF;

    -- Drop contractors foreign key
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE table_name = 'contractors' AND constraint_type = 'FOREIGN KEY' 
               AND constraint_name LIKE '%project%') THEN
        EXECUTE 'ALTER TABLE contractors DROP CONSTRAINT ' || 
                (SELECT constraint_name FROM information_schema.table_constraints 
                 WHERE table_name = 'contractors' AND constraint_type = 'FOREIGN KEY' 
                 AND constraint_name LIKE '%project%' LIMIT 1);
        RAISE NOTICE 'Dropped foreign key constraint from contractors';
    END IF;

    -- Drop dropdown_options foreign key
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE table_name = 'dropdown_options' AND constraint_type = 'FOREIGN KEY' 
               AND constraint_name LIKE '%project%') THEN
        EXECUTE 'ALTER TABLE dropdown_options DROP CONSTRAINT ' || 
                (SELECT constraint_name FROM information_schema.table_constraints 
                 WHERE table_name = 'dropdown_options' AND constraint_type = 'FOREIGN KEY' 
                 AND constraint_name LIKE '%project%' LIMIT 1);
        RAISE NOTICE 'Dropped foreign key constraint from dropdown_options';
    END IF;
END $$;

-- ============================================================================
-- PHASE 6: MIGRATE PROJECTS TABLE PRIMARY KEY
-- ============================================================================

-- Drop primary key constraint from projects (use CASCADE to handle dependent foreign keys)
ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_pkey CASCADE;

-- Drop old id column and rename uuid to id
ALTER TABLE projects DROP COLUMN id;
ALTER TABLE projects RENAME COLUMN uuid TO id;

-- Recreate primary key constraint
ALTER TABLE projects ADD PRIMARY KEY (id);

-- ============================================================================
-- PHASE 7: RENAME UUID COLUMNS AND RECREATE FOREIGN KEYS
-- ============================================================================

-- Handle contracts table
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'contracts' AND column_name = 'project_uuid') THEN
        -- Drop old project_id column
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'contracts' AND column_name = 'project_id') THEN
            ALTER TABLE contracts DROP COLUMN project_id;
        END IF;
        
        -- Rename project_uuid to project_id
        ALTER TABLE contracts RENAME COLUMN project_uuid TO project_id;
        
        -- Add foreign key constraint
        ALTER TABLE contracts ADD CONSTRAINT contracts_project_id_fkey 
            FOREIGN KEY (project_id) REFERENCES projects(id);
        
        RAISE NOTICE 'Completed migration for contracts table';
    END IF;
END $$;

-- Handle contractors table
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'contractors' AND column_name = 'project_uuid') THEN
        -- Drop old project_id column
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'contractors' AND column_name = 'project_id') THEN
            ALTER TABLE contractors DROP COLUMN project_id;
        END IF;
        
        -- Rename project_uuid to project_id
        ALTER TABLE contractors RENAME COLUMN project_uuid TO project_id;
        
        -- Add foreign key constraint
        ALTER TABLE contractors ADD CONSTRAINT contractors_project_id_fkey 
            FOREIGN KEY (project_id) REFERENCES projects(id);
        
        RAISE NOTICE 'Completed migration for contractors table';
    END IF;
END $$;

-- Handle dropdown_options table
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'dropdown_options' AND column_name = 'project_uuid') THEN
        -- Drop old project_id column
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'dropdown_options' AND column_name = 'project_id') THEN
            ALTER TABLE dropdown_options DROP COLUMN project_id;
        END IF;
        
        -- Rename project_uuid to project_id
        ALTER TABLE dropdown_options RENAME COLUMN project_uuid TO project_id;
        
        -- Add foreign key constraint
        ALTER TABLE dropdown_options ADD CONSTRAINT dropdown_options_project_id_fkey 
            FOREIGN KEY (project_id) REFERENCES projects(id);
        
        RAISE NOTICE 'Completed migration for dropdown_options table';
    END IF;
END $$;

-- Re-enable user-defined triggers that were disabled
DO $$
DECLARE
    trigger_record RECORD;
BEGIN
    -- Re-enable user triggers on contracts table
    FOR trigger_record IN 
        SELECT tgname 
        FROM pg_trigger t
        JOIN pg_class c ON t.tgrelid = c.oid
        WHERE c.relname = 'contracts' 
        AND NOT t.tgisinternal  -- Only user-defined triggers
        AND t.tgenabled = 'D'   -- Only disabled triggers
    LOOP
        EXECUTE format('ALTER TABLE contracts ENABLE TRIGGER %I', trigger_record.tgname);
        RAISE NOTICE 'Re-enabled user trigger % on contracts table', trigger_record.tgname;
    END LOOP;

    -- Re-enable user triggers on contractors table
    FOR trigger_record IN 
        SELECT tgname 
        FROM pg_trigger t
        JOIN pg_class c ON t.tgrelid = c.oid
        WHERE c.relname = 'contractors' 
        AND NOT t.tgisinternal  -- Only user-defined triggers
        AND t.tgenabled = 'D'   -- Only disabled triggers
    LOOP
        EXECUTE format('ALTER TABLE contractors ENABLE TRIGGER %I', trigger_record.tgname);
        RAISE NOTICE 'Re-enabled user trigger % on contractors table', trigger_record.tgname;
    END LOOP;

    -- Re-enable user triggers on dropdown_options table
    FOR trigger_record IN 
        SELECT tgname 
        FROM pg_trigger t
        JOIN pg_class c ON t.tgrelid = c.oid
        WHERE c.relname = 'dropdown_options' 
        AND NOT t.tgisinternal  -- Only user-defined triggers
        AND t.tgenabled = 'D'   -- Only disabled triggers
    LOOP
        EXECUTE format('ALTER TABLE dropdown_options ENABLE TRIGGER %I', trigger_record.tgname);
        RAISE NOTICE 'Re-enabled user trigger % on dropdown_options table', trigger_record.tgname;
    END LOOP;
END $$;

-- ============================================================================
-- PHASE 8: VALIDATION AND VERIFICATION
-- ============================================================================

-- Verify data integrity
SELECT 
    'MIGRATION VALIDATION' as status,
    'projects' as table_name,
    COUNT(*) as current_count,
    (SELECT record_count FROM projects_backup_info) as original_count,
    CASE 
        WHEN COUNT(*) = (SELECT record_count FROM projects_backup_info) 
        THEN '✓ MATCH' 
        ELSE '✗ MISMATCH' 
    END as validation_status
FROM projects;

-- Verify UUID format and uniqueness
SELECT 
    'UUID VALIDATION' as status,
    'projects' as table_name,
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
FROM projects;

-- Verify dependent tables (only if they exist)
DO $$
BEGIN
    -- Check contracts table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'contracts') THEN
        PERFORM 1 FROM contracts LIMIT 1;
        RAISE NOTICE 'Contracts table verified - accessible';
    END IF;
    
    -- Check contractors table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'contractors') THEN
        PERFORM 1 FROM contractors LIMIT 1;
        RAISE NOTICE 'Contractors table verified - accessible';
    END IF;
    
    -- Check dropdown_options table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'dropdown_options') THEN
        PERFORM 1 FROM dropdown_options LIMIT 1;
        RAISE NOTICE 'Dropdown_options table verified - accessible';
    END IF;
END $$;

-- ============================================================================
-- MIGRATION COMPLETION
-- ============================================================================

-- Display final summary
SELECT 
    'MIGRATION COMPLETED SUCCESSFULLY' as status,
    NOW() as completion_time,
    'Projects table migrated to UUID primary keys' as summary;

-- Commit the transaction
COMMIT;

-- Display final instructions
SELECT 
    'POST-MIGRATION INSTRUCTIONS' as section,
    'Update application code to handle UUID format' as instruction_1,
    'Test all functionality thoroughly' as instruction_2,
    'Monitor performance and error logs' as instruction_3,
    'Update API documentation with new UUID format' as instruction_4;
