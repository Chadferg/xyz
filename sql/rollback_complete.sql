-- =====================================================
-- rollback_complete.sql
-- Complete rollback script for hierarchy migration
-- Part of hierarchy migration: org/project/phase/table
-- =====================================================

-- WARNING: This script will completely rollback the hierarchy migration
-- Use only in case of critical issues or if migration needs to be undone

-- Create rollback log table
CREATE TABLE IF NOT EXISTS migration_rollback_log (
    id SERIAL PRIMARY KEY,
    action TEXT,
    status TEXT,
    details TEXT,
    rolled_back_at TIMESTAMP DEFAULT NOW()
);

-- Function to log rollback actions
CREATE OR REPLACE FUNCTION log_rollback_action(
    action TEXT,
    status TEXT,
    details TEXT DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
    INSERT INTO migration_rollback_log (action, status, details)
    VALUES (action, status, details);
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- ROLLBACK EXECUTION
-- =====================================================

DO $$
DECLARE
    table_record RECORD;
    rollback_result TEXT;
BEGIN
    RAISE NOTICE 'Starting complete migration rollback...';
    RAISE NOTICE 'WARNING: This will undo all hierarchy migration changes!';
    
    -- Step 1: Rename 5-digit tables back to 4-digit
    RAISE NOTICE 'Step 1: Reverting table names from 5-digit to 4-digit...';
    
    -- Document Control Tables
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_documents') THEN
        ALTER TABLE a_00900_doccontrol_documents RENAME TO a_00900_doccontrol_documents;
        PERFORM log_rollback_action('Rename Table', 'SUCCESS', 'a_00900_doccontrol_documents -> a_00900_doccontrol_documents');
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_document_versions') THEN
        ALTER TABLE a_00900_doccontrol_document_versions RENAME TO a_00900_doccontrol_document_versions;
        PERFORM log_rollback_action('Rename Table', 'SUCCESS', 'a_00900_doccontrol_document_versions -> a_00900_doccontrol_document_versions');
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_data') THEN
        ALTER TABLE a_00900_doccontrol_data RENAME TO a_00900_doccontrol_data;
        PERFORM log_rollback_action('Rename Table', 'SUCCESS', 'a_00900_doccontrol_data -> a_00900_doccontrol_data');
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_vector') THEN
        ALTER TABLE a_00900_doccontrol_vector RENAME TO a_00900_doccontrol_vector;
        PERFORM log_rollback_action('Rename Table', 'SUCCESS', 'a_00900_doccontrol_vector -> a_00900_doccontrol_vector');
    END IF;
    
    -- Rename all other 5-digit vector tables back to 4-digit
    FOR table_record IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_name ~ '^a_0[0-9]{4}_.*vector$' 
        AND table_schema = 'public'
    LOOP
        DECLARE
            old_name TEXT := table_record.table_name;
            new_name TEXT := regexp_replace(old_name, '^a_0([0-9]{4}_)', 'a_\1');
        BEGIN
            EXECUTE format('ALTER TABLE %I RENAME TO %I', old_name, new_name);
            PERFORM log_rollback_action('Rename Table', 'SUCCESS', old_name || ' -> ' || new_name);
        EXCEPTION
            WHEN OTHERS THEN
                PERFORM log_rollback_action('Rename Table', 'ERROR', old_name || ' -> ' || new_name || ': ' || SQLERRM);
        END;
    END LOOP;
    
    -- Rename other 5-digit tables
    FOR table_record IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_name ~ '^a_0[0-9]{4}_' 
        AND table_name !~ 'vector$'
        AND table_schema = 'public'
    LOOP
        DECLARE
            old_name TEXT := table_record.table_name;
            new_name TEXT := regexp_replace(old_name, '^a_0([0-9]{4}_)', 'a_\1');
        BEGIN
            EXECUTE format('ALTER TABLE %I RENAME TO %I', old_name, new_name);
            PERFORM log_rollback_action('Rename Table', 'SUCCESS', old_name || ' -> ' || new_name);
        EXCEPTION
            WHEN OTHERS THEN
                PERFORM log_rollback_action('Rename Table', 'ERROR', old_name || ' -> ' || new_name || ': ' || SQLERRM);
        END;
    END LOOP;
    
    -- Step 2: Remove hierarchy columns
    RAISE NOTICE 'Step 2: Removing hierarchy columns...';
    
    FOR table_record IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_name LIKE 'a_%' 
        AND table_schema = 'public'
    LOOP
        BEGIN
            -- Remove hierarchy columns if they exist
            IF EXISTS (SELECT 1 FROM information_schema.columns 
                      WHERE table_name = table_record.table_name 
                      AND column_name = 'organisation_id') THEN
                EXECUTE format('ALTER TABLE %I DROP COLUMN IF EXISTS organisation_id', table_record.table_name);
            END IF;
            
            IF EXISTS (SELECT 1 FROM information_schema.columns 
                      WHERE table_name = table_record.table_name 
                      AND column_name = 'project_id') THEN
                EXECUTE format('ALTER TABLE %I DROP COLUMN IF EXISTS project_id', table_record.table_name);
            END IF;
            
            IF EXISTS (SELECT 1 FROM information_schema.columns 
                      WHERE table_name = table_record.table_name 
                      AND column_name = 'project_phase_assignment_id') THEN
                EXECUTE format('ALTER TABLE %I DROP COLUMN IF EXISTS project_phase_assignment_id', table_record.table_name);
            END IF;
            
            PERFORM log_rollback_action('Remove Hierarchy Columns', 'SUCCESS', table_record.table_name);
        EXCEPTION
            WHEN OTHERS THEN
                PERFORM log_rollback_action('Remove Hierarchy Columns', 'ERROR', table_record.table_name || ': ' || SQLERRM);
        END;
    END LOOP;
    
    -- Step 3: Remove hierarchy-specific RLS policies
    RAISE NOTICE 'Step 3: Removing hierarchy-specific RLS policies...';
    
    BEGIN
        DROP POLICY IF EXISTS "hierarchy_select_documents" ON a_00900_doccontrol_documents;
        DROP POLICY IF EXISTS "hierarchy_insert_documents" ON a_00900_doccontrol_documents;
        DROP POLICY IF EXISTS "hierarchy_update_documents" ON a_00900_doccontrol_documents;
        DROP POLICY IF EXISTS "hierarchy_delete_documents" ON a_00900_doccontrol_documents;
        DROP POLICY IF EXISTS "hierarchy_access_doccontrol_vectors" ON a_00900_doccontrol_vector;
        
        PERFORM log_rollback_action('Remove RLS Policies', 'SUCCESS', 'Hierarchy-specific policies removed');
    EXCEPTION
        WHEN OTHERS THEN
            PERFORM log_rollback_action('Remove RLS Policies', 'ERROR', SQLERRM);
    END;
    
    -- Step 4: Remove hierarchy functions
    RAISE NOTICE 'Step 4: Removing hierarchy functions...';
    
    BEGIN
        DROP FUNCTION IF EXISTS get_user_hierarchy_filter(UUID);
        DROP FUNCTION IF EXISTS user_has_hierarchy_access(UUID, INTEGER, UUID, UUID);
        
        PERFORM log_rollback_action('Remove Functions', 'SUCCESS', 'Hierarchy functions removed');
    EXCEPTION
        WHEN OTHERS THEN
            PERFORM log_rollback_action('Remove Functions', 'ERROR', SQLERRM);
    END;
    
    -- Step 5: Clean up active_entities hierarchy columns
    RAISE NOTICE 'Step 5: Cleaning up active_entities table...';
    
    BEGIN
        -- Reset active_entities to original structure (keep existing columns but clear hierarchy data)
        UPDATE active_entities SET 
            organisation_id = NULL,
            project_id = NULL,
            project_phase_id = NULL
        WHERE organisation_id IS NOT NULL OR project_id IS NOT NULL OR project_phase_id IS NOT NULL;
        
        PERFORM log_rollback_action('Clean Active Entities', 'SUCCESS', 'Hierarchy data cleared from active_entities');
    EXCEPTION
        WHEN OTHERS THEN
            PERFORM log_rollback_action('Clean Active Entities', 'ERROR', SQLERRM);
    END;
    
    -- Step 6: Remove project phase assignments table
    RAISE NOTICE 'Step 6: Removing project phase assignments...';
    
    BEGIN
        DROP TABLE IF EXISTS project_phase_assignments CASCADE;
        PERFORM log_rollback_action('Remove Table', 'SUCCESS', 'project_phase_assignments table removed');
    EXCEPTION
        WHEN OTHERS THEN
            PERFORM log_rollback_action('Remove Table', 'ERROR', 'project_phase_assignments: ' || SQLERRM);
    END;
    
    -- Step 7: Remove default hierarchy data
    RAISE NOTICE 'Step 7: Removing default hierarchy data...';
    
    BEGIN
        -- Remove default project
        DELETE FROM projects WHERE name = 'proj-default';
        
        -- Remove default organisation
        DELETE FROM organisations WHERE name = 'org-default';
        
        PERFORM log_rollback_action('Remove Default Data', 'SUCCESS', 'Default hierarchy data removed');
    EXCEPTION
        WHEN OTHERS THEN
            PERFORM log_rollback_action('Remove Default Data', 'ERROR', SQLERRM);
    END;
    
    RAISE NOTICE 'Rollback process completed.';
END $$;

-- =====================================================
-- ROLLBACK VALIDATION
-- =====================================================

-- Show rollback summary
SELECT 
    'ROLLBACK SUMMARY' as section,
    action,
    status,
    COUNT(*) as count
FROM migration_rollback_log
GROUP BY action, status
ORDER BY action, status;

-- Show detailed rollback log
SELECT 
    'DETAILED ROLLBACK LOG' as section,
    action,
    status,
    details,
    rolled_back_at
FROM migration_rollback_log
ORDER BY rolled_back_at;

-- Verify 4-digit tables are back
SELECT 
    'VERIFICATION - 4-digit tables restored' as section,
    table_name
FROM information_schema.tables
WHERE table_name ~ '^a_[0-9]{4}_'
AND table_schema = 'public'
ORDER BY table_name;

-- Check for any remaining 5-digit tables
SELECT 
    'WARNING - Remaining 5-digit tables' as section,
    table_name
FROM information_schema.tables
WHERE table_name ~ '^a_0[0-9]{4}_'
AND table_schema = 'public'
ORDER BY table_name;

-- Verify hierarchy columns are removed
SELECT 
    'VERIFICATION - Hierarchy columns removed' as section,
    table_name,
    column_name
FROM information_schema.columns
WHERE table_name LIKE 'a_%'
AND column_name IN ('organisation_id', 'project_id', 'project_phase_assignment_id')
AND table_schema = 'public'
ORDER BY table_name, column_name;

-- Final rollback status
SELECT 
    'ROLLBACK STATUS' as final_status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM migration_rollback_log WHERE status = 'ERROR') THEN 'ROLLBACK COMPLETED WITH ERRORS'
        ELSE 'ROLLBACK COMPLETED SUCCESSFULLY'
    END as overall_status,
    (SELECT COUNT(*) FROM migration_rollback_log WHERE status = 'SUCCESS') as successful_actions,
    (SELECT COUNT(*) FROM migration_rollback_log WHERE status = 'ERROR') as failed_actions;

-- Clean up rollback function
DROP FUNCTION IF EXISTS log_rollback_action(TEXT, TEXT, TEXT);

-- Instructions for manual cleanup
SELECT 'MANUAL CLEANUP REQUIRED' as notice,
       'You may need to manually update file references back to 4-digit format' as instruction_1,
       'Check application code for any remaining 5-digit table references' as instruction_2,
       'Restore original RLS policies if needed' as instruction_3;

SELECT 'Complete migration rollback finished' as status;
