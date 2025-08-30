-- =====================================================
-- MASTER SQL EXECUTION SEQUENCE (CLEAN VERSION)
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

-- Creates test users in user_management table for foreign key references
-- Dependencies: user_management table must exist (part of your schema)
-- Expected Result: 9 test users (7 employees + 2 managers/approvers)

\i sql/populate_user_management_test_data.sql

-- =====================================================
-- STEP 1: CREATE PETTY CASH SYSTEM
-- =====================================================

-- Creates the petty_cash table with constraints and RLS policies
-- Dependencies: None (requires existing auth.users table)
-- Expected Result: 1 table, indexes, triggers, RLS policies

\i sql/create_petty_cash_table.sql

-- =====================================================
-- STEP 1A: FIX PETTY CASH FOREIGN KEY CONSTRAINTS (IF NEEDED)
-- =====================================================

-- Fixes foreign key constraints that may point to wrong table
-- Dependencies: Step 1 must be completed successfully
-- Expected Result: Correct foreign key constraints pointing to user_management table
-- Note: Only run this if you get foreign key constraint errors

\i sql/fix_petty_cash_user_constraints.sql

-- =====================================================
-- STEP 2: POPULATE PETTY CASH TEST DATA
-- =====================================================

-- Populates petty cash table with 20 realistic test records
-- Dependencies: Steps 1 and 1A must be completed successfully
-- Expected Result: 20 petty cash requests with various statuses

\i sql/populate_petty_cash_test_data.sql

-- =====================================================
-- STEP 3: CREATE ENTERPRISE APPROVAL SYSTEM
-- =====================================================

-- Creates 7-table enterprise approval system schema
-- Dependencies: None (requires existing auth.users table)
-- Expected Result: 7 tables, multiple indexes, triggers, RLS policies

\i sql/create_approval_system_tables.sql

-- =====================================================
-- STEP 4: POPULATE ENTERPRISE APPROVAL TEST DATA
-- =====================================================

-- Populates approval system with comprehensive test workflows
-- Dependencies: Step 3 must be completed successfully
-- Expected Result: Multiple workflow templates, instances, steps, etc.

\i sql/populate_approval_system_test_data.sql

-- =====================================================
-- STEP 5: LEGACY SYSTEM INTEGRATION EXTENSIONS
-- =====================================================

-- Adds legacy system integration support to existing tables
-- Dependencies: Steps 1-4 must be completed successfully
-- Expected Result: Legacy system columns, tables, triggers, views

\i sql/legacy_system_extensions.sql

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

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
-- COMPLETION STATUS
-- =====================================================

SELECT 
    'Database setup complete!' as status,
    'Both Petty Cash and Enterprise Approval systems ready for testing' as message,
    NOW() as completed_at;
