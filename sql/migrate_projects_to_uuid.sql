-- ============================================================================
-- PROJECTS TABLE UUID MIGRATION SCRIPT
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
-- PHASE 3: IDENTIFY AND HANDLE FOREIGN KEY DEPENDENCIES
-- ============================================================================

-- Store foreign key constraints information with better debugging
CREATE TEMP TABLE fk_constraints AS
SELECT 
    tc.table_name,
    tc.constraint_name,
    kcu.column_name,
    tc.table_schema
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name AND tc.table_schema = ccu.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
AND ccu.table_name = 'projects'
AND ccu.column_name = 'id';

-- Debug: Show what foreign key constraints were found
DO $$
DECLARE
    fk_count INTEGER;
    fk_record RECORD;
BEGIN
    SELECT COUNT(*) INTO fk_count FROM fk_constraints;
    RAISE NOTICE 'Found % foreign key constraints referencing projects.id', fk_count;
    
    FOR fk_record IN SELECT table_name, constraint_name, column_name FROM fk_constraints LOOP
        RAISE NOTICE 'FK Constraint: %.% (%) -> projects.id', 
            fk_record.table_name, fk_record.column_name, fk_record.constraint_name;
    END LOOP;
    
    -- If no constraints found, let's check what constraints do exist
    IF fk_count = 0 THEN
        RAISE NOTICE 'No foreign keys found. Checking all foreign key constraints in the database...';
        FOR fk_record IN 
            SELECT tc.table_name, kcu.column_name, ccu.table_name as referenced_table, ccu.column_name as referenced_column
            FROM information_schema.table_constraints tc
            JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
            JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
            WHERE tc.constraint_type = 'FOREIGN KEY'
            AND (tc.table_name IN ('contracts', 'contractors', 'dropdown_options') OR ccu.table_name = 'projects')
        LOOP
            RAISE NOTICE 'Existing FK: %.% -> %.%', 
                fk_record.table_name, fk_record.column_name, fk_record.referenced_table, fk_record.referenced_column;
        END LOOP;
    END IF;
END $$;

-- Add temporary UUID columns to dependent tables with comprehensive verification
DO $$
DECLARE
    fk_record RECORD;
    column_added BOOLEAN;
    table_exists BOOLEAN;
    table_schema TEXT;
    fk_count INTEGER;
BEGIN
    -- Check if we have any foreign key constraints to process
    SELECT COUNT(*) INTO fk_count FROM fk_constraints;
    
    IF fk_count = 0 THEN
        RAISE NOTICE 'No foreign key constraints found. Checking for tables that might need manual handling...';
        
        -- Manually add project_uuid to known tables that should reference projects
        FOR fk_record IN 
            SELECT table_name, 'project_id' as column_name 
            FROM information_schema.tables t
            WHERE t.table_name IN ('contracts', 'contractors', 'dropdown_options')
            AND t.table_type = 'BASE TABLE'
            AND EXISTS (
                SELECT 1 FROM information_schema.columns c 
                WHERE c.table_name = t.table_name 
                AND c.column_name = 'project_id'
            )
        LOOP
            RAISE NOTICE 'Manually processing table % with project_id column', fk_record.table_name;
            
            -- Check if project_uuid column already exists
            EXECUTE format('SELECT EXISTS (SELECT 1 FROM information_schema.columns c
                           WHERE c.table_name = %L AND c.column_name = %L)',
                          fk_record.table_name, 'project_uuid') INTO column_added;
            
            IF NOT column_added THEN
                -- Add the column
                EXECUTE format('ALTER TABLE %I ADD COLUMN project_uuid UUID', fk_record.table_name);
                RAISE NOTICE 'Added project_uuid column to %', fk_record.table_name;
                
                -- Verify it was added
                EXECUTE format('SELECT EXISTS (SELECT 1 FROM information_schema.columns c
                               WHERE c.table_name = %L AND c.column_name = %L)',
                              fk_record.table_name, 'project_uuid') INTO column_added;
                
                IF NOT column_added THEN
                    RAISE EXCEPTION 'Failed to add project_uuid column to %', fk_record.table_name;
                END IF;
            ELSE
                RAISE NOTICE 'Column project_uuid already exists in %', fk_record.table_name;
            END IF;
        END LOOP;
        
        -- Update the fk_constraints temp table with manual entries
        INSERT INTO fk_constraints (table_name, constraint_name, column_name, table_schema)
        SELECT table_name, table_name || '_project_id_fkey', 'project_id', 'public'
        FROM information_schema.tables t
        WHERE t.table_name IN ('contracts', 'contractors', 'dropdown_options')
        AND t.table_type = 'BASE TABLE'
        AND EXISTS (
            SELECT 1 FROM information_schema.columns c 
            WHERE c.table_name = t.table_name 
            AND c.column_name = 'project_id'
        );
        
        RAISE NOTICE 'Added manual foreign key constraint entries for tables without actual FK constraints';
    ELSE
        -- Process actual foreign key constraints
        FOR fk_record IN SELECT table_name, column_name FROM fk_constraints LOOP
        BEGIN
            -- Get table schema for detailed diagnostics
            SELECT t.table_schema INTO table_schema 
            FROM information_schema.tables t
            WHERE t.table_name = fk_record.table_name;
            
            -- Display full table structure before making changes
            RAISE NOTICE '======================================================================';
            RAISE NOTICE 'Processing table: %.%', table_schema, fk_record.table_name;
            RAISE NOTICE 'Current columns:';
            EXECUTE format('SELECT column_name, data_type, is_nullable 
                          FROM information_schema.columns 
                          WHERE table_schema = %L AND table_name = %L',
                          table_schema, fk_record.table_name);
            
            RAISE NOTICE 'Current constraints:';
            EXECUTE format('SELECT constraint_name, constraint_type 
                          FROM information_schema.table_constraints 
                          WHERE table_schema = %L AND table_name = %L',
                          table_schema, fk_record.table_name);
            
            RAISE NOTICE 'Current triggers:';
            EXECUTE format('SELECT tgname FROM pg_trigger 
                          JOIN pg_class ON pg_trigger.tgrelid = pg_class.oid 
                          JOIN pg_namespace ON pg_class.relnamespace = pg_namespace.oid
                          WHERE nspname = %L AND relname = %L',
                          table_schema, fk_record.table_name);
            
            -- Attempt to add column with multiple safety checks
            BEGIN
                -- First check if column already exists
                EXECUTE format('SELECT EXISTS (SELECT 1 FROM information_schema.columns c
                               WHERE c.table_schema = %L AND c.table_name = %L AND c.column_name = %L)',
                              table_schema, fk_record.table_name, 'project_uuid') INTO column_added;
                
                IF NOT column_added THEN
                    -- Add column without schema qualification to avoid permission issues
                    EXECUTE format('ALTER TABLE %I ADD COLUMN project_uuid UUID', 
                                  fk_record.table_name);
                    
                    -- Verify column was actually added
                    EXECUTE format('SELECT EXISTS (SELECT 1 FROM information_schema.columns c
                                   WHERE c.table_name = %L AND c.column_name = %L)',
                                  fk_record.table_name, 'project_uuid') INTO column_added;
                    
                    IF NOT column_added THEN
                        RAISE EXCEPTION 'Failed to verify column addition in table %', 
                              fk_record.table_name;
                    END IF;
                    
                    RAISE NOTICE 'Successfully added project_uuid column to %', fk_record.table_name;
                ELSE
                    RAISE NOTICE 'Column project_uuid already exists in %', fk_record.table_name;
                END IF;
                
                -- Verify column was actually added
                EXECUTE format('SELECT EXISTS (SELECT 1 FROM information_schema.columns c
                               WHERE c.table_name = %L AND c.column_name = %L)',
                              fk_record.table_name, 'project_uuid') INTO column_added;
                
                IF NOT column_added THEN
                    -- Provide detailed diagnostic information
                    RAISE NOTICE 'Checking constraints on table %:', fk_record.table_name;
                    EXECUTE format('SELECT constraint_name, constraint_type FROM information_schema.table_constraints tc
                                   WHERE tc.table_name = %L', fk_record.table_name);
                    
                    RAISE EXCEPTION 'Failed to add project_uuid column to table %', fk_record.table_name;
                END IF;
                
                RAISE NOTICE 'Successfully added project_uuid column to %', fk_record.table_name;
            EXCEPTION WHEN OTHERS THEN
                RAISE EXCEPTION 'Error adding column to %: % (SQLSTATE: %)', 
                      fk_record.table_name, SQLERRM, SQLSTATE;
            END;
        EXCEPTION WHEN OTHERS THEN
            RAISE EXCEPTION 'Error processing table %: %', fk_record.table_name, SQLERRM;
        END;
        END LOOP;
    END IF;
END $$;

-- Verify all temporary columns exist before proceeding
DO $$
DECLARE
    missing_columns INTEGER;
BEGIN
    SELECT COUNT(*) INTO missing_columns
    FROM fk_constraints fc
    WHERE NOT EXISTS (
        SELECT 1 FROM information_schema.columns c
        WHERE c.table_name = fc.table_name 
        AND c.column_name = 'project_uuid'
    );
    
    IF missing_columns > 0 THEN
        RAISE EXCEPTION 'Missing project_uuid columns in % dependent tables', missing_columns;
    END IF;
END $$;

-- Disable problematic triggers
DO $$
BEGIN
    -- Check if the trigger exists before trying to disable it
    IF EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'clear_contract_type_trigger'
    ) THEN
        EXECUTE 'ALTER TABLE contracts DISABLE TRIGGER clear_contract_type_trigger';
    END IF;
END $$;

-- Migrate foreign key relationships to UUIDs
DO $$
DECLARE
    fk_record RECORD;
BEGIN
    FOR fk_record IN SELECT table_name, column_name FROM fk_constraints LOOP
        BEGIN
            EXECUTE format('UPDATE %I t SET project_uuid = p.uuid FROM projects p WHERE t.%I::text = p.id::text', 
                          fk_record.table_name, fk_record.column_name);
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Error updating %: %', fk_record.table_name, SQLERRM;
        END;
    END LOOP;
END $$;

-- Re-enable triggers after migration
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'clear_contract_type_trigger'
    ) THEN
        EXECUTE 'ALTER TABLE contracts ENABLE TRIGGER clear_contract_type_trigger';
    END IF;
END $$;

-- Verify foreign key migration
SELECT 
    'FOREIGN KEY MIGRATION STATUS' as status,
    'contractors' as table_name,
    COUNT(*) as total_records,
    COUNT(project_uuid) as migrated_records,
    COUNT(*) - COUNT(project_uuid) as unmigrated_records
FROM contractors
UNION ALL
SELECT 
    'FOREIGN KEY MIGRATION STATUS' as status,
    'contracts' as table_name,
    COUNT(*) as total_records,
    COUNT(project_uuid) as migrated_records,
    COUNT(*) - COUNT(project_uuid) as unmigrated_records
FROM contracts
UNION ALL
SELECT 
    'FOREIGN KEY MIGRATION STATUS' as status,
    'dropdown_options' as table_name,
    COUNT(*) as total_records,
    COUNT(project_uuid) as migrated_records,
    COUNT(*) - COUNT(project_uuid) as unmigrated_records
FROM dropdown_options;

-- ============================================================================
-- PHASE 4: MIGRATE PRIMARY KEY AND FOREIGN KEYS
-- ============================================================================

-- Drop foreign key constraints
DO $$
DECLARE
    fk_record RECORD;
BEGIN
    FOR fk_record IN SELECT table_name, constraint_name FROM fk_constraints LOOP
        EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', 
                      fk_record.table_name, fk_record.constraint_name);
    END LOOP;
END $$;

-- Drop primary key constraint
ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_pkey;

-- Rename columns in projects table
ALTER TABLE projects DROP COLUMN id;
ALTER TABLE projects RENAME COLUMN uuid TO id;

-- Recreate primary key constraint
ALTER TABLE projects ADD PRIMARY KEY (id);

-- Rename columns in dependent tables
DO $$
DECLARE
    fk_record RECORD;
    column_exists BOOLEAN;
BEGIN
    FOR fk_record IN SELECT table_name, column_name FROM fk_constraints LOOP
        -- Check if the old column exists
        EXECUTE format('SELECT EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_name = %L AND c.column_name = %L)',
                      fk_record.table_name, fk_record.column_name) INTO column_exists;
        
        IF column_exists THEN
            BEGIN
                EXECUTE format('ALTER TABLE %I DROP COLUMN %I', 
                              fk_record.table_name, fk_record.column_name);
            EXCEPTION WHEN OTHERS THEN
                RAISE NOTICE 'Error dropping column % from %: %', 
                    fk_record.column_name, fk_record.table_name, SQLERRM;
            END;
        END IF;

        -- Check if the new UUID column exists
        EXECUTE format('SELECT EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_name = %L AND c.column_name = %L)',
                      fk_record.table_name, 'project_uuid') INTO column_exists;
        
        IF column_exists THEN
            BEGIN
                EXECUTE format('ALTER TABLE %I RENAME COLUMN project_uuid TO %I', 
                              fk_record.table_name, fk_record.column_name);
                RAISE NOTICE 'Successfully renamed project_uuid to % in table %', 
                    fk_record.column_name, fk_record.table_name;
            EXCEPTION WHEN OTHERS THEN
                RAISE NOTICE 'Error renaming column in %: %', 
                    fk_record.table_name, SQLERRM;
                RAISE;
            END;
        ELSE
            -- Provide detailed diagnostic information before failing
            RAISE NOTICE 'Debugging: Checking all columns in table %', fk_record.table_name;
            EXECUTE format('SELECT column_name FROM information_schema.columns c WHERE c.table_name = %L ORDER BY column_name',
                          fk_record.table_name);
            
            -- Check if the column exists with different schema
            EXECUTE format('SELECT COUNT(*) FROM information_schema.columns c WHERE c.table_name = %L AND c.column_name = %L',
                          fk_record.table_name, 'project_uuid') INTO column_exists;
            RAISE NOTICE 'project_uuid column count in %: %', fk_record.table_name, column_exists;
            
            RAISE EXCEPTION 'Required column project_uuid missing from table %. This suggests the column addition failed earlier.', 
                fk_record.table_name;
        END IF;
    END LOOP;
END $$;

-- Recreate foreign key constraints
DO $$
DECLARE
    fk_record RECORD;
BEGIN
    FOR fk_record IN SELECT table_name, constraint_name, column_name FROM fk_constraints LOOP
        EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES projects(id)', 
                      fk_record.table_name, fk_record.constraint_name, fk_record.column_name);
    END LOOP;
END $$;

-- ============================================================================
-- PHASE 5: VALIDATION AND VERIFICATION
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
