-- ============================================================================
-- COMPANY DUPLICATE CLEANUP SCRIPT
-- ============================================================================
-- This script identifies and removes duplicate company records before UUID migration.
-- It keeps the oldest record for each company name and merges references.
-- 
-- Run Date: 2025-03-07
-- Purpose: Clean up duplicate companies before UUID migration
-- ============================================================================

-- Start transaction for rollback capability
BEGIN;

-- ============================================================================
-- PHASE 1: IDENTIFY DUPLICATES
-- ============================================================================

-- Create temporary table to track duplicates and decisions
CREATE TEMP TABLE company_duplicates AS
SELECT 
    name,
    COUNT(*) as duplicate_count,
    MIN(created_at) as earliest_created,
    array_agg(id ORDER BY created_at) as all_ids,
    (array_agg(id ORDER BY created_at))[1] as keep_id
FROM companies
GROUP BY name
HAVING COUNT(*) > 1;

-- Display duplicate analysis
SELECT 
    'DUPLICATE ANALYSIS' as status,
    name,
    duplicate_count,
    earliest_created,
    keep_id as id_to_keep
FROM company_duplicates
ORDER BY name;

-- ============================================================================
-- PHASE 2: UPDATE FOREIGN KEY REFERENCES
-- ============================================================================

-- Update document_types_by_discipline to point to the kept company record
-- Cast UUID to INTEGER since document_types_by_discipline.company_id is INTEGER
UPDATE document_types_by_discipline 
SET company_id = cd.keep_id::text::integer
FROM company_duplicates cd
WHERE document_types_by_discipline.company_id::text = ANY(
    SELECT unnest(cd.all_ids[2:])::text
)
AND document_types_by_discipline.company_id::text != cd.keep_id::text;

-- Update user_profiles if it exists and has company references
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles' AND table_schema = 'public') THEN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_profiles' AND column_name = 'company_id' AND table_schema = 'public') THEN
            UPDATE user_profiles 
            SET company_id = cd.keep_id
            FROM company_duplicates cd
            WHERE user_profiles.company_id = ANY(cd.all_ids[2:])
            AND user_profiles.company_id != cd.keep_id;
        END IF;
    END IF;
END $$;

-- Update any other tables that might reference companies
-- Add more UPDATE statements here if you discover other tables with company_id references

-- ============================================================================
-- PHASE 3: REMOVE DUPLICATE COMPANY RECORDS
-- ============================================================================

-- Delete duplicate company records (keep only the oldest one for each name)
DELETE FROM companies 
WHERE id IN (
    SELECT unnest(all_ids[2:]) 
    FROM company_duplicates
);

-- ============================================================================
-- PHASE 4: VALIDATION
-- ============================================================================

-- Verify no duplicates remain
SELECT 
    'CLEANUP VALIDATION' as status,
    name,
    COUNT(*) as remaining_count,
    CASE 
        WHEN COUNT(*) = 1 THEN '✓ CLEANED'
        ELSE '✗ STILL DUPLICATED'
    END as cleanup_status
FROM companies
GROUP BY name
HAVING COUNT(*) > 1;

-- Show final company count
SELECT 
    'FINAL COMPANY COUNT' as status,
    COUNT(*) as total_companies,
    COUNT(DISTINCT name) as unique_company_names,
    CASE 
        WHEN COUNT(*) = COUNT(DISTINCT name) THEN '✓ NO DUPLICATES'
        ELSE '✗ DUPLICATES REMAIN'
    END as duplicate_status
FROM companies;

-- Show cleanup summary
SELECT 
    'CLEANUP SUMMARY' as status,
    cd.name,
    cd.duplicate_count as original_duplicates,
    1 as remaining_records,
    cd.duplicate_count - 1 as records_removed,
    cd.keep_id as kept_company_id
FROM company_duplicates cd
ORDER BY cd.name;

-- Verify foreign key integrity
SELECT 
    'FOREIGN KEY INTEGRITY' as status,
    'document_types_by_discipline' as table_name,
    COUNT(*) as total_records,
    COUNT(c.id) as valid_company_references,
    COUNT(*) - COUNT(c.id) as orphaned_records
FROM document_types_by_discipline dt
LEFT JOIN companies c ON dt.company_id::text = c.id::text;

-- ============================================================================
-- COMPLETION
-- ============================================================================

-- Display completion message
SELECT 
    'DUPLICATE CLEANUP COMPLETED' as status,
    NOW() as completion_time,
    'Companies table cleaned - ready for UUID migration' as summary;

-- Commit the cleanup
COMMIT;

-- ============================================================================
-- NEXT STEPS
-- ============================================================================

SELECT 
    'NEXT STEPS' as section,
    '1. Verify cleanup results above show no remaining duplicates' as step_1,
    '2. Run sql/backup_before_migration_simple.sql to create fresh backup' as step_2,
    '3. Run sql/execute_uuid_migration.sql to proceed with UUID migration' as step_3,
    '4. Test application functionality after migration' as step_4;
