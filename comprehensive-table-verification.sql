-- COMPREHENSIVE TABLE VERIFICATION FOR MODAL CREATION WORKFLOW
-- This will check ALL tables involved in the modal creation process and verify completeness

-- ===================================================================
-- PART 1: IDENTIFY ALL TABLES INVOLVED IN MODAL CREATION
-- ===================================================================

SELECT '=== IDENTIFYING ALL TABLES IN MODAL CREATION WORKFLOW ===' as section;

-- Based on server API analysis, these tables are involved:
-- 1. modal_configurations - stores modal config
-- 2. contributor_assignments - tracks assignments
-- 3. contributors - contributor data
-- 4. pages - page information
-- 5. agents_tracking - agent names
-- 6. auth.users - authentication (if used)

-- ===================================================================
-- PART 2: CHECK EACH TABLE STRUCTURE
-- ===================================================================

-- 1. Check modal_configurations table
SELECT '=== MODAL_CONFIGURATIONS TABLE ===' as section;

SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = 'modal_configurations'
        ) THEN '✅ modal_configurations EXISTS'
        ELSE '❌ modal_configurations MISSING'
    END as table_status;

SELECT 
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default,
    CASE 
        WHEN column_name IN ('modal_key', 'component_path', 'modal_type', 'page_prefix', 'page_name', 'description', 'is_active', 'created_by') 
        THEN '🎯 REQUIRED BY SERVER API'
        ELSE '📋 ADDITIONAL COLUMN'
    END as api_requirement
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
ORDER BY ordinal_position;

-- Check for NOT NULL constraints that might cause issues
SELECT 'Columns with NOT NULL constraints:' as constraint_check;
SELECT 
    column_name,
    is_nullable,
    CASE 
        WHEN is_nullable = 'NO' AND column_name NOT IN ('id', 'created_at', 'updated_at') 
        THEN '⚠️ POTENTIAL ISSUE - Server API might not provide this'
        WHEN is_nullable = 'NO' 
        THEN '✅ OK - System generated'
        ELSE '✅ NULLABLE'
    END as constraint_status
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
AND is_nullable = 'NO';

-- Check foreign key constraints
SELECT 'Foreign key constraints:' as fk_check;
SELECT 
    kcu.column_name as local_column,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.constraint_name,
    CASE 
        WHEN ccu.table_name = 'users' AND ccu.table_schema = 'auth' 
        THEN '⚠️ POTENTIAL ISSUE - Contributors.id ≠ auth.users.id'
        ELSE '✅ OK'
    END as fk_status
FROM information_schema.referential_constraints rc
JOIN information_schema.key_column_usage kcu 
    ON rc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu 
    ON rc.unique_constraint_name = ccu.constraint_name
WHERE kcu.table_schema = 'public' 
AND kcu.table_name = 'modal_configurations';

-- 2. Check contributor_assignments table
SELECT '=== CONTRIBUTOR_ASSIGNMENTS TABLE ===' as section;

SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = 'contributor_assignments'
        ) THEN '✅ contributor_assignments EXISTS'
        ELSE '❌ contributor_assignments MISSING'
    END as table_status;

SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default,
    CASE 
        WHEN column_name IN ('contributor_id', 'modal_configuration_id', 'branch_name', 'status', 'assigned_at', 'github_branch_url', 'auto_generated_files') 
        THEN '🎯 REQUIRED BY SERVER API'
        ELSE '📋 ADDITIONAL COLUMN'
    END as api_requirement
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'contributor_assignments'
ORDER BY ordinal_position;

-- 3. Check contributors table
SELECT '=== CONTRIBUTORS TABLE ===' as section;

SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = 'contributors'
        ) THEN '✅ contributors EXISTS'
        ELSE '❌ contributors MISSING'
    END as table_status;

SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'contributors'
ORDER BY ordinal_position;

-- Show sample contributors data
SELECT 'Sample contributors:' as sample_data;
SELECT id, name, github_username FROM public.contributors LIMIT 3;

-- 4. Check pages table
SELECT '=== PAGES TABLE ===' as section;

SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = 'pages'
        ) THEN '✅ pages EXISTS'
        ELSE '❌ pages MISSING'
    END as table_status;

SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'pages'
ORDER BY ordinal_position;

-- 5. Check agents_tracking table
SELECT '=== AGENTS_TRACKING TABLE ===' as section;

SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = 'agents_tracking'
        ) THEN '✅ agents_tracking EXISTS'
        ELSE '❌ agents_tracking MISSING'
    END as table_status;

-- 6. Check auth.users table
SELECT '=== AUTH.USERS TABLE ===' as section;

SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'auth' AND table_name = 'users'
        ) THEN '✅ auth.users EXISTS'
        ELSE '❌ auth.users MISSING'
    END as table_status;

-- ===================================================================
-- PART 3: VERIFY SERVER API REQUIREMENTS
-- ===================================================================

SELECT '=== SERVER API REQUIREMENTS VERIFICATION ===' as section;

-- Check if modal_configurations has all required columns for server API
SELECT 'modal_configurations - Required columns check:' as api_check;

WITH required_columns AS (
    SELECT unnest(ARRAY['modal_key', 'component_path', 'modal_type', 'page_prefix', 'page_name', 'description', 'is_active', 'created_by']) as required_column
),
existing_columns AS (
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'modal_configurations'
)
SELECT 
    rc.required_column,
    CASE 
        WHEN ec.column_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM required_columns rc
LEFT JOIN existing_columns ec ON rc.required_column = ec.column_name
ORDER BY rc.required_column;

-- Check if contributor_assignments has all required columns for server API
SELECT 'contributor_assignments - Required columns check:' as api_check2;

WITH required_columns AS (
    SELECT unnest(ARRAY['contributor_id', 'modal_configuration_id', 'branch_name', 'status', 'assigned_at', 'github_branch_url', 'auto_generated_files']) as required_column
),
existing_columns AS (
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'contributor_assignments'
)
SELECT 
    rc.required_column,
    CASE 
        WHEN ec.column_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM required_columns rc
LEFT JOIN existing_columns ec ON rc.required_column = ec.column_name
ORDER BY rc.required_column;

-- ===================================================================
-- PART 4: IDENTIFY POTENTIAL ISSUES
-- ===================================================================

SELECT '=== POTENTIAL ISSUES ANALYSIS ===' as section;

-- Check for problematic NOT NULL constraints
SELECT 'Problematic NOT NULL constraints:' as issue_check;
SELECT 
    table_name,
    column_name,
    'NOT NULL constraint may cause server API insert to fail' as issue
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name IN ('modal_configurations', 'contributor_assignments')
AND is_nullable = 'NO'
AND column_name NOT IN ('id', 'created_at', 'updated_at')
AND column_name IN ('display_name', 'modal_key', 'component_path', 'description', 'page_name', 'page_prefix');

-- Check for foreign key constraints to auth.users
SELECT 'Problematic foreign key constraints:' as fk_issue_check;
SELECT 
    kcu.table_name,
    kcu.column_name as local_column,
    ccu.table_name AS foreign_table_name,
    'Foreign key to auth.users may fail if contributor.id ≠ auth.users.id' as issue
FROM information_schema.referential_constraints rc
JOIN information_schema.key_column_usage kcu 
    ON rc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu 
    ON rc.unique_constraint_name = ccu.constraint_name
WHERE kcu.table_schema = 'public' 
AND kcu.table_name IN ('modal_configurations', 'contributor_assignments')
AND ccu.table_name = 'users' 
AND ccu.table_schema = 'auth';

-- ===================================================================
-- PART 5: CONFIDENCE ASSESSMENT
-- ===================================================================

SELECT '=== CONFIDENCE ASSESSMENT ===' as section;

-- Count missing required columns
WITH modal_config_required AS (
    SELECT COUNT(*) as total_required FROM (
        SELECT unnest(ARRAY['modal_key', 'component_path', 'modal_type', 'page_prefix', 'page_name', 'description', 'is_active', 'created_by']) as col
    ) t
),
modal_config_existing AS (
    SELECT COUNT(*) as total_existing FROM (
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'modal_configurations'
        AND column_name IN ('modal_key', 'component_path', 'modal_type', 'page_prefix', 'page_name', 'description', 'is_active', 'created_by')
    ) t
),
assignments_required AS (
    SELECT COUNT(*) as total_required FROM (
        SELECT unnest(ARRAY['contributor_id', 'modal_configuration_id', 'branch_name', 'status', 'assigned_at', 'github_branch_url', 'auto_generated_files']) as col
    ) t
),
assignments_existing AS (
    SELECT COUNT(*) as total_existing FROM (
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'contributor_assignments'
        AND column_name IN ('contributor_id', 'modal_configuration_id', 'branch_name', 'status', 'assigned_at', 'github_branch_url', 'auto_generated_files')
    ) t
)
SELECT 
    'modal_configurations' as table_name,
    mcr.total_required,
    mce.total_existing,
    CASE 
        WHEN mce.total_existing = mcr.total_required THEN '✅ COMPLETE'
        ELSE '❌ INCOMPLETE'
    END as status,
    ROUND((mce.total_existing::numeric / mcr.total_required::numeric) * 100, 1) as completeness_percentage
FROM modal_config_required mcr, modal_config_existing mce

UNION ALL

SELECT 
    'contributor_assignments' as table_name,
    ar.total_required,
    ae.total_existing,
    CASE 
        WHEN ae.total_existing = ar.total_required THEN '✅ COMPLETE'
        ELSE '❌ INCOMPLETE'
    END as status,
    ROUND((ae.total_existing::numeric / ar.total_required::numeric) * 100, 1) as completeness_percentage
FROM assignments_required ar, assignments_existing ae;

-- Final confidence assessment
SELECT '=== FINAL CONFIDENCE LEVEL ===' as final_section;

SELECT 
    CASE 
        WHEN (
            SELECT COUNT(*) FROM information_schema.columns 
            WHERE table_schema = 'public' 
            AND table_name = 'modal_configurations'
            AND column_name IN ('modal_key', 'component_path', 'modal_type', 'page_prefix', 'page_name', 'description', 'is_active', 'created_by')
        ) = 8
        AND (
            SELECT COUNT(*) FROM information_schema.columns 
            WHERE table_schema = 'public' 
            AND table_name = 'contributor_assignments'
            AND column_name IN ('contributor_id', 'modal_configuration_id', 'branch_name', 'status', 'assigned_at', 'github_branch_url', 'auto_generated_files')
        ) = 7
        AND (
            SELECT COUNT(*) FROM information_schema.columns 
            WHERE table_schema = 'public' 
            AND table_name IN ('modal_configurations', 'contributor_assignments')
            AND is_nullable = 'NO'
            AND column_name IN ('display_name', 'modal_key', 'component_path', 'description', 'page_name', 'page_prefix')
        ) = 0
        THEN '🎯 HIGH CONFIDENCE (95%+) - All required columns exist, no problematic constraints'
        ELSE '⚠️ MEDIUM/LOW CONFIDENCE - Issues remain'
    END as confidence_level;

SELECT 'Run fix-all-modal-related-tables.sql if confidence is not HIGH' as recommendation;
