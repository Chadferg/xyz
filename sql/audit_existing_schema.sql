-- AUDIT EXISTING DATABASE SCHEMA
-- Check what's already in your database before deploying anything
-- Run this first to understand your current system

-- 1. Check what tables already exist
SELECT
    '📋 EXISTING TABLES IN DATABASE:' as audit,
    tablename as table_name,
    schemaname as schema
FROM pg_tables
WHERE tablename NOT LIKE 'pg_%'
ORDER BY tablename;

-- 2. Specifically check core tables
SELECT '✅ ORGANIZATIONS TABLE:' as check, EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = 'organizations'
    AND table_schema = 'public'
) as exists;

SELECT '✅ CONTRIBUTORS TABLE:' as check, EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = 'contributors'
    AND table_schema = 'public'
) as exists;

SELECT '✅ PROJECTS TABLE:' as check, EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = 'projects'
    AND table_schema = 'public'
) as exists;

-- 3. Check status column in form_templates if it exists
DO $$
DECLARE
    has_form_templates BOOLEAN := FALSE;
    has_status_column BOOLEAN := FALSE;
    has_is_active_column BOOLEAN := FALSE;
BEGIN
    -- Check if form_templates exists
    SELECT EXISTS (SELECT 1 FROM information_schema.tables
                  WHERE table_name = 'form_templates' AND table_schema = 'public')
    INTO has_form_templates;

    RAISE NOTICE 'Form_templates table exists: %', has_form_templates;

    IF has_form_templates THEN
        -- Check if status column exists
        SELECT EXISTS (SELECT 1 FROM information_schema.columns
                      WHERE table_name = 'form_templates'
                      AND column_name = 'status' AND table_schema = 'public')
        INTO has_status_column;

        -- Check if is_active column exists
        SELECT EXISTS (SELECT 1 FROM information_schema.columns
                      WHERE table_name = 'form_templates'
                      AND column_name = 'is_active' AND table_schema = 'public')
        INTO has_is_active_column;

        RAISE NOTICE 'Status column exists: %', has_status_column;
        RAISE NOTICE 'Is_active column exists: %', has_is_active_column;

        IF has_status_column AND has_is_active_column THEN
            RAISE NOTICE '✅ GREAT NEWS: form_templates table is already compatible!';
        ELSE
            RAISE NOTICE '⚠️  ISSUE FOUND: form_templates missing columns';
            RAISE EXCEPTION 'form_templates table needs columns added';
        END IF;
    END IF;
END $$;

-- 4. Show form_templates structure if it exists
SELECT '📊 FORM_TEMPLATES COLUMN STRUCTURE:' as audit,
       ordinal_position,
       column_name,
       data_type,
       is_nullable,
       column_default
FROM information_schema.columns
WHERE table_name = 'form_templates'
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 5. Show projects table structure if it exists
SELECT '📊 PROJECTS TABLE COLUMN STRUCTURE:' as audit,
       ordinal_position,
       column_name,
       data_type,
       is_nullable,
       column_default
FROM information_schema.columns
WHERE table_name = 'projects'
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 6. Count existing data
SELECT '🔍 EXISTING DATABASE CONTENT:' as audit;

-- Only query tables that might have data issue
DO $$
BEGIN
    -- Check form_templates safely
    IF EXISTS (SELECT 1 FROM information_schema.tables
              WHERE table_name = 'form_templates' AND table_schema = 'public') THEN
        RAISE NOTICE 'Form_templates table exists and can be accessed';
    END IF;

    -- Check projects safely
    IF EXISTS (SELECT 1 FROM information_schema.tables
              WHERE table_name = 'projects' AND table_schema = 'public') THEN
        RAISE NOTICE 'Projects table exists and can be accessed';
    END IF;
END $$;

SELECT '🎯 AUDIT COMPLETE: Run this to see your actual database structure!' as status;
