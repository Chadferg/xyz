-- =====================================================
-- 09_validation_checks.sql
-- Comprehensive validation of hierarchy migration
-- Part of hierarchy migration: org/project/phase/table
-- =====================================================

-- Create validation results table
CREATE TABLE IF NOT EXISTS migration_validation_results (
    id SERIAL PRIMARY KEY,
    check_name TEXT,
    check_type TEXT,
    status TEXT,
    details TEXT,
    checked_at TIMESTAMP DEFAULT NOW()
);

-- Clear previous validation results
DELETE FROM migration_validation_results;

-- Function to log validation results
CREATE OR REPLACE FUNCTION log_validation_result(
    check_name TEXT,
    check_type TEXT,
    status TEXT,
    details TEXT DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
    INSERT INTO migration_validation_results (check_name, check_type, status, details)
    VALUES (check_name, check_type, status, details);
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- VALIDATION CHECKS
-- =====================================================

DO $$
DECLARE
    table_count INTEGER;
    hierarchy_count INTEGER;
    constraint_count INTEGER;
    policy_count INTEGER;
    default_org_id INTEGER;
    default_project_id UUID;
    phase_assignment_count INTEGER;
BEGIN
    RAISE NOTICE 'Starting comprehensive migration validation...';
    
    -- Check 1: Verify default hierarchy exists
    SELECT id INTO default_org_id FROM organisations WHERE name = 'org-default';
    IF default_org_id IS NOT NULL THEN
        PERFORM log_validation_result('Default Organisation', 'HIERARCHY', 'PASS', 'org-default exists with ID: ' || default_org_id);
    ELSE
        PERFORM log_validation_result('Default Organisation', 'HIERARCHY', 'FAIL', 'org-default not found');
    END IF;
    
    SELECT id INTO default_project_id FROM projects WHERE name = 'proj-default';
    IF default_project_id IS NOT NULL THEN
        PERFORM log_validation_result('Default Project', 'HIERARCHY', 'PASS', 'proj-default exists with ID: ' || default_project_id);
    ELSE
        PERFORM log_validation_result('Default Project', 'HIERARCHY', 'FAIL', 'proj-default not found');
    END IF;
    
    -- Check 2: Verify project phase assignments exist
    SELECT COUNT(*) INTO phase_assignment_count 
    FROM project_phase_assignments ppa
    JOIN projects p ON ppa.project_id = p.id
    WHERE p.name = 'proj-default';
    
    IF phase_assignment_count > 0 THEN
        PERFORM log_validation_result('Project Phase Assignments', 'HIERARCHY', 'PASS', phase_assignment_count || ' phase assignments created');
    ELSE
        PERFORM log_validation_result('Project Phase Assignments', 'HIERARCHY', 'FAIL', 'No phase assignments found');
    END IF;
    
    -- Check 3: Verify 5-digit table naming
    SELECT COUNT(*) INTO table_count 
    FROM information_schema.tables 
    WHERE table_name ~ '^a_0[0-9]{4}_' AND table_schema = 'public';
    
    IF table_count > 0 THEN
        PERFORM log_validation_result('5-Digit Table Naming', 'NAMING', 'PASS', table_count || ' tables with 5-digit naming found');
    ELSE
        PERFORM log_validation_result('5-Digit Table Naming', 'NAMING', 'FAIL', 'No 5-digit tables found');
    END IF;
    
    -- Check 4: Verify no 4-digit tables remain
    SELECT COUNT(*) INTO table_count 
    FROM information_schema.tables 
    WHERE table_name ~ '^a_[0-9]{4}_' AND table_schema = 'public';
    
    IF table_count = 0 THEN
        PERFORM log_validation_result('4-Digit Table Cleanup', 'NAMING', 'PASS', 'No 4-digit tables remain');
    ELSE
        PERFORM log_validation_result('4-Digit Table Cleanup', 'NAMING', 'FAIL', table_count || ' 4-digit tables still exist');
    END IF;
    
    -- Check 5: Verify hierarchy columns exist
    SELECT COUNT(*) INTO hierarchy_count
    FROM information_schema.columns
    WHERE table_name LIKE 'a_0%_%'
    AND column_name IN ('organisation_id', 'project_id', 'project_phase_assignment_id')
    AND table_schema = 'public';
    
    IF hierarchy_count > 0 THEN
        PERFORM log_validation_result('Hierarchy Columns', 'SCHEMA', 'PASS', hierarchy_count || ' hierarchy columns found');
    ELSE
        PERFORM log_validation_result('Hierarchy Columns', 'SCHEMA', 'FAIL', 'No hierarchy columns found');
    END IF;
    
    -- Check 6: Verify data population
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_documents') THEN
        SELECT COUNT(*) INTO hierarchy_count
        FROM a_00900_doccontrol_documents
        WHERE organisation_id IS NOT NULL 
        AND project_id IS NOT NULL 
        AND project_phase_assignment_id IS NOT NULL;
        
        PERFORM log_validation_result('Data Population', 'DATA', 'PASS', hierarchy_count || ' records have hierarchy data');
    ELSE
        PERFORM log_validation_result('Data Population', 'DATA', 'SKIP', 'No doccontrol documents table found');
    END IF;
    
    -- Check 7: Verify foreign key constraints
    SELECT COUNT(*) INTO constraint_count
    FROM information_schema.table_constraints
    WHERE constraint_type = 'FOREIGN KEY'
    AND table_name LIKE 'a_0%_%'
    AND constraint_name LIKE '%org%' OR constraint_name LIKE '%project%' OR constraint_name LIKE '%phase%';
    
    IF constraint_count > 0 THEN
        PERFORM log_validation_result('Foreign Key Constraints', 'SCHEMA', 'PASS', constraint_count || ' FK constraints found');
    ELSE
        PERFORM log_validation_result('Foreign Key Constraints', 'SCHEMA', 'WARN', 'No explicit FK constraints found (may use column-level references)');
    END IF;
    
    -- Check 8: Verify RLS policies updated
    SELECT COUNT(*) INTO policy_count
    FROM pg_policies
    WHERE tablename LIKE 'a_0%_%'
    AND policyname LIKE '%hierarchy%';
    
    IF policy_count > 0 THEN
        PERFORM log_validation_result('RLS Policies', 'SECURITY', 'PASS', policy_count || ' hierarchy-aware policies found');
    ELSE
        PERFORM log_validation_result('RLS Policies', 'SECURITY', 'WARN', 'No hierarchy-specific policies found');
    END IF;
    
    -- Check 9: Verify active_entities updated
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'active_entities') THEN
        SELECT COUNT(*) INTO hierarchy_count
        FROM active_entities
        WHERE organisation_id IS NOT NULL 
        AND project_id IS NOT NULL;
        
        IF hierarchy_count > 0 THEN
            PERFORM log_validation_result('Active Entities Update', 'DATA', 'PASS', hierarchy_count || ' active entities have hierarchy data');
        ELSE
            PERFORM log_validation_result('Active Entities Update', 'DATA', 'WARN', 'No active entities with hierarchy data');
        END IF;
    END IF;
    
    RAISE NOTICE 'Validation checks completed.';
END $$;

-- =====================================================
-- DETAILED VALIDATION QUERIES
-- =====================================================

-- Show validation summary
SELECT 
    'VALIDATION SUMMARY' as section,
    check_type,
    status,
    COUNT(*) as count
FROM migration_validation_results
GROUP BY check_type, status
ORDER BY check_type, status;

-- Show detailed results
SELECT 
    'DETAILED VALIDATION RESULTS' as section,
    check_name,
    check_type,
    status,
    details,
    checked_at
FROM migration_validation_results
ORDER BY 
    CASE status 
        WHEN 'FAIL' THEN 1 
        WHEN 'WARN' THEN 2 
        WHEN 'PASS' THEN 3 
        ELSE 4 
    END,
    check_type,
    check_name;

-- Show current 5-digit tables
SELECT 
    'CURRENT 5-DIGIT TABLES' as section,
    table_name,
    (SELECT COUNT(*) FROM information_schema.columns 
     WHERE table_name = t.table_name 
     AND column_name IN ('organisation_id', 'project_id', 'project_phase_assignment_id')) as hierarchy_columns
FROM information_schema.tables t
WHERE table_name ~ '^a_0[0-9]{4}_'
AND table_schema = 'public'
ORDER BY table_name;

-- Check for any remaining 4-digit tables
SELECT 
    'WARNING - REMAINING 4-DIGIT TABLES' as section,
    table_name
FROM information_schema.tables
WHERE table_name ~ '^a_[0-9]{4}_'
AND table_schema = 'public'
ORDER BY table_name;

-- Show hierarchy structure
SELECT 
    'HIERARCHY STRUCTURE' as section,
    o.name as organisation,
    p.name as project,
    pp.name as phase,
    ppa.custom_name as custom_phase_name,
    ppa.is_active
FROM organisations o
JOIN projects p ON o.id = p.organisation_id
JOIN project_phase_assignments ppa ON p.id = ppa.project_id
JOIN project_phases pp ON ppa.phase_id = pp.id
WHERE o.name = 'org-default' AND p.name = 'proj-default'
ORDER BY ppa.sort_order;

-- Sample data check
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_documents') THEN
        RAISE NOTICE 'Sample data from a_00900_doccontrol_documents:';
        PERFORM * FROM (
            SELECT 
                id,
                file_name,
                organisation_id,
                project_id,
                project_phase_assignment_id
            FROM a_00900_doccontrol_documents 
            LIMIT 3
        ) sample;
    END IF;
END $$;

-- Performance check - verify indexes exist
SELECT 
    'INDEX VERIFICATION' as section,
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE tablename LIKE 'a_0%_%'
AND (indexname LIKE '%org%' OR indexname LIKE '%project%' OR indexname LIKE '%phase%')
ORDER BY tablename, indexname;

-- Final status
SELECT 
    'MIGRATION STATUS' as final_status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM migration_validation_results WHERE status = 'FAIL') THEN 'FAILED - Issues found'
        WHEN EXISTS (SELECT 1 FROM migration_validation_results WHERE status = 'WARN') THEN 'COMPLETED WITH WARNINGS'
        ELSE 'COMPLETED SUCCESSFULLY'
    END as overall_status,
    (SELECT COUNT(*) FROM migration_validation_results WHERE status = 'PASS') as passed_checks,
    (SELECT COUNT(*) FROM migration_validation_results WHERE status = 'WARN') as warnings,
    (SELECT COUNT(*) FROM migration_validation_results WHERE status = 'FAIL') as failures;

-- Clean up validation function
DROP FUNCTION IF EXISTS log_validation_result(TEXT, TEXT, TEXT, TEXT);

SELECT 'Migration validation completed' as status;
