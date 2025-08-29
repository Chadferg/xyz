-- =====================================================
-- MASTER SQL EXECUTION SEQUENCE
-- Complete Database Setup for Petty Cash & Enterprise Approval Systems
-- =====================================================

-- IMPORTANT: Execute these files in the exact order specified below
-- Each file contains dependencies and must be run successfully before proceeding

/*
=================================================================
EXECUTION SEQUENCE OVERVIEW
=================================================================

This file provides the complete sequence for setting up both:
1. Petty Cash Management System
2. Enterprise Approval System (Procurement & Safety)

PREREQUISITES:
- PostgreSQL database with appropriate user permissions
- Supabase project configured (if using Supabase)
- User authentication system in place

EXECUTION ORDER:
1. populate_user_management_test_data.sql (User Management Test Data - REQUIRED FIRST)
2. create_petty_cash_table.sql       (Petty Cash Schema)
3. fix_petty_cash_user_constraints.sql   (Fix Foreign Key Constraints - IF NEEDED)
4. populate_petty_cash_test_data.sql (Petty Cash Test Data)
5. create_approval_system_tables.sql (Enterprise Approval Schema)  
6. populate_approval_system_test_data.sql (Enterprise Approval Test Data)
7. legacy_system_extensions.sql     (Legacy System Integration Support)

=================================================================
*/

-- =====================================================
-- STEP 0: POPULATE USER MANAGEMENT TEST DATA
-- =====================================================

/*
File: sql/populate_user_management_test_data.sql
Purpose: Creates test users in user_management table for foreign key references
Dependencies: user_management table must exist (part of your schema)
Expected Result: 9 test users (7 employees + 2 managers/approvers)
*/

\echo '==================================================================='
\echo 'STEP 0: Creating User Management Test Data...'
\echo 'File: populate_user_management_test_data.sql'
\echo '==================================================================='

-- Uncomment the line below to execute:
-- \i sql/populate_user_management_test_data.sql

-- =====================================================
-- STEP 1: CREATE PETTY CASH SYSTEM
-- =====================================================

/*
File: sql/create_petty_cash_table.sql
Purpose: Creates the petty_cash_requests table with constraints and RLS policies
Dependencies: None (requires existing auth.users table)
Expected Result: 1 table, 2 indexes, 1 trigger, 3 RLS policies
*/

\echo '==================================================================='
\echo 'STEP 1: Creating Petty Cash System Tables...'
\echo 'File: create_petty_cash_table.sql'
\echo '==================================================================='

-- Uncomment the line below to execute:
-- \i sql/create_petty_cash_table.sql

-- =====================================================
-- STEP 1A: FIX PETTY CASH FOREIGN KEY CONSTRAINTS (IF NEEDED)
-- =====================================================

/*
File: sql/fix_petty_cash_user_constraints.sql
Purpose: Fixes foreign key constraints that may point to wrong table
Dependencies: Step 1 must be completed successfully
Expected Result: Correct foreign key constraints pointing to user_management table
Note: Only run this if you get foreign key constraint errors
*/

\echo '==================================================================='
\echo 'STEP 1A: Fixing Petty Cash Foreign Key Constraints...'
\echo 'File: fix_petty_cash_user_constraints.sql'
\echo 'Note: Only needed if foreign key constraint errors occur'
\echo '==================================================================='

-- Uncomment the line below to execute:
-- \i sql/fix_petty_cash_user_constraints.sql

-- =====================================================
-- STEP 2: POPULATE PETTY CASH TEST DATA
-- =====================================================

/*
File: sql/populate_petty_cash_test_data.sql  
Purpose: Populates petty cash table with 20 realistic test records
Dependencies: Step 1 must be completed successfully
Expected Result: 20 petty cash requests with various statuses
*/

\echo '==================================================================='
\echo 'STEP 2: Populating Petty Cash Test Data...'
\echo 'File: populate_petty_cash_test_data.sql'
\echo '==================================================================='

-- Uncomment the line below to execute:
-- \i sql/populate_petty_cash_test_data.sql

-- =====================================================
-- STEP 3: CREATE ENTERPRISE APPROVAL SYSTEM
-- =====================================================

/*
File: sql/create_approval_system_tables.sql
Purpose: Creates 7-table enterprise approval system schema
Dependencies: None (requires existing auth.users table)
Expected Result: 7 tables, multiple indexes, triggers, RLS policies
Tables Created:
- approval_workflow_templates
- approval_instances  
- approval_steps
- internal_notifications
- esignature_audit
- approval_delegations
- approval_history_log
*/

\echo '==================================================================='
\echo 'STEP 3: Creating Enterprise Approval System Tables...'
\echo 'File: create_approval_system_tables.sql'
\echo '==================================================================='

-- Uncomment the line below to execute:
-- \i sql/create_approval_system_tables.sql

-- =====================================================
-- STEP 4: POPULATE ENTERPRISE APPROVAL TEST DATA
-- =====================================================

/*
File: sql/populate_approval_system_test_data.sql
Purpose: Populates approval system with comprehensive test workflows
Dependencies: Step 3 must be completed successfully
Expected Result: 
- 4 workflow templates (procurement & safety)
- 6 approval instances (various statuses)
- 12+ approval steps
- 7+ notifications
- 6+ e-signature records
- 3 delegation records
- 9+ history log entries
*/

\echo '==================================================================='
\echo 'STEP 4: Populating Enterprise Approval Test Data...'
\echo 'File: populate_approval_system_test_data.sql'
\echo '==================================================================='

-- Uncomment the line below to execute:
-- \i sql/populate_approval_system_test_data.sql

-- =====================================================
-- STEP 5: LEGACY SYSTEM INTEGRATION EXTENSIONS
-- =====================================================

/*
File: sql/legacy_system_extensions.sql
Purpose: Adds legacy system integration support to existing tables
Dependencies: Steps 1-4 must be completed successfully
Expected Result:
- Legacy system columns added to existing tables
- 4 new tables (config, mapping, sync_log, unified views)
- 2 validation triggers for data integrity
- 3 utility functions for integration operations
- Sample configurations for SAP, Oracle, SharePoint systems
- Row Level Security policies for new tables
*/

\echo '==================================================================='
\echo 'STEP 5: Adding Legacy System Integration Support...'
\echo 'File: legacy_system_extensions.sql'
\echo '==================================================================='

-- Uncomment the line below to execute:
-- \i sql/legacy_system_extensions.sql

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

\echo '==================================================================='
\echo 'VERIFICATION: Database Setup Complete'
\echo '==================================================================='

-- Check all tables exist and have data
SELECT 
    'petty_cash' as table_name,
    COUNT(*) as record_count
FROM petty_cash

UNION ALL

SELECT 
    'approval_workflow_templates' as table_name,
    COUNT(*) as record_count
FROM approval_workflow_templates

UNION ALL

SELECT 
    'approval_instances' as table_name,
    COUNT(*) as record_count
FROM approval_instances

UNION ALL

SELECT 
    'approval_steps' as table_name,
    COUNT(*) as record_count
FROM approval_steps

UNION ALL

SELECT 
    'internal_notifications' as table_name,
    COUNT(*) as record_count
FROM internal_notifications

UNION ALL

SELECT 
    'esignature_audit' as table_name,
    COUNT(*) as record_count
FROM esignature_audit

UNION ALL

SELECT 
    'approval_delegations' as table_name,
    COUNT(*) as record_count
FROM approval_delegations

UNION ALL

SELECT 
    'approval_history_log' as table_name,
    COUNT(*) as record_count
FROM approval_history_log

ORDER BY table_name;

-- =====================================================
-- SAMPLE QUERIES FOR TESTING BOTH SYSTEMS
-- =====================================================

-- Test Petty Cash System
\echo '--- PETTY CASH SYSTEM TEST QUERIES ---'

-- Get pending petty cash requests by priority
/*
SELECT 
    id,
    date,
    amount,
    description,
    status,
    category,
    user_name
FROM petty_cash 
WHERE status = 'pending'
ORDER BY 
    submitted_at DESC;
*/

-- Get petty cash summary by status
/*
SELECT 
    status,
    COUNT(*) as request_count,
    SUM(amount) as total_amount,
    AVG(amount) as avg_amount
FROM petty_cash 
GROUP BY status 
ORDER BY request_count DESC;
*/

-- Test Enterprise Approval System
\echo '--- ENTERPRISE APPROVAL SYSTEM TEST QUERIES ---'

-- Get pending approvals by department
/*
SELECT 
    ai.document_reference,
    ai.document_title,
    ai.priority,
    ai.due_date,
    ast.approver_role,
    ast.escalation_date
FROM approval_instances ai
JOIN approval_steps ast ON ai.id = ast.approval_instance_id
WHERE ai.status IN ('pending', 'in_progress')
    AND ast.status = 'pending'
    AND ai.document_reference LIKE 'TEST-%'
ORDER BY ai.priority DESC, ai.due_date ASC;
*/

-- Get workflow completion statistics
/*
SELECT 
    awt.department,
    awt.document_type,
    COUNT(ai.id) as total_instances,
    COUNT(CASE WHEN ai.status = 'approved' THEN 1 END) as approved_count,
    COUNT(CASE WHEN ai.status = 'pending' THEN 1 END) as pending_count,
    COUNT(CASE WHEN ai.status = 'in_progress' THEN 1 END) as in_progress_count
FROM approval_workflow_templates awt
LEFT JOIN approval_instances ai ON awt.id = ai.workflow_template_id
WHERE awt.name LIKE 'Test%'
GROUP BY awt.department, awt.document_type
ORDER BY awt.department, awt.document_type;
*/

-- =====================================================
-- COMPLETION STATUS
-- =====================================================

SELECT 
    'Database setup complete!' as status,
    'Both Petty Cash and Enterprise Approval systems ready for testing' as message,
    NOW() as completed_at;

-- =====================================================
-- INSTRUCTIONS FOR EXECUTION
-- =====================================================

/*
HOW TO USE THIS FILE:

1. MANUAL EXECUTION (Recommended for first-time setup):
   - Execute each SQL file individually in the specified order
   - Verify each step completes successfully before proceeding
   - Check the output messages and record counts
   
2. AUTOMATED EXECUTION:
   - Uncomment the \i commands above
   - Run this entire file: psql -d your_database -f sql/00_MASTER_SQL_EXECUTION_SEQUENCE.sql
   
3. TROUBLESHOOTING:
   - If any step fails, check the error messages
   - Ensure you have proper permissions
   - Verify the database connection
   - Check that auth.users table exists (required for RLS policies)

4. POST-SETUP VERIFICATION:
   - Run the verification queries at the end
   - Check that all tables have the expected record counts
   - Test the sample queries to ensure data integrity

5. CLEANUP (if needed to restart):
   - DROP TABLE approval_history_log CASCADE;
   - DROP TABLE approval_delegations CASCADE;
   - DROP TABLE esignature_audit CASCADE;
   - DROP TABLE internal_notifications CASCADE;
   - DROP TABLE approval_steps CASCADE;
   - DROP TABLE approval_instances CASCADE;
   - DROP TABLE approval_workflow_templates CASCADE;
   - DROP TABLE petty_cash CASCADE;

EXPECTED FINAL STATE:
- 8 tables total
- 45+ total records across all tables
- Full test data for both systems
- All RLS policies active
- Ready for frontend integration

For questions or issues, refer to:
- docs/1300_01200_PETTY_CASH_PAGE.md
- docs/1300_ENTERPRISE_APPROVAL_SYSTEM.md
*/
