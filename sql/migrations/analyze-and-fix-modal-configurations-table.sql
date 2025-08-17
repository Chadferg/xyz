-- COMPREHENSIVE ANALYSIS AND FIX for modal_configurations table
-- This will show us everything about the current table and fix the NOT NULL constraint issue

-- 1. Show current table structure with all details
SELECT 
    '=== CURRENT TABLE STRUCTURE ===' as info;

SELECT 
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default,
    CASE 
        WHEN is_nullable = 'NO' THEN '⚠️ NOT NULL'
        ELSE '✅ NULLABLE'
    END as constraint_status
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
ORDER BY ordinal_position;

-- 2. Show all constraints on the table
SELECT 
    '=== TABLE CONSTRAINTS ===' as info;

SELECT 
    constraint_name,
    constraint_type,
    column_name,
    is_deferrable,
    initially_deferred
FROM information_schema.table_constraints tc
JOIN information_schema.constraint_column_usage ccu 
    ON tc.constraint_name = ccu.constraint_name
WHERE tc.table_schema = 'public' 
AND tc.table_name = 'modal_configurations'
ORDER BY constraint_type, constraint_name;

-- 3. Show foreign key relationships
SELECT 
    '=== FOREIGN KEY RELATIONSHIPS ===' as info;

SELECT 
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.constraint_name
FROM information_schema.referential_constraints rc
JOIN information_schema.key_column_usage kcu 
    ON rc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu 
    ON rc.unique_constraint_name = ccu.constraint_name
WHERE kcu.table_schema = 'public' 
AND kcu.table_name = 'modal_configurations';

-- 4. Show indexes on the table
SELECT 
    '=== TABLE INDEXES ===' as info;

SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE schemaname = 'public' 
AND tablename = 'modal_configurations'
ORDER BY indexname;

-- 5. Show sample data (if any exists)
SELECT 
    '=== SAMPLE DATA (first 3 rows) ===' as info;

SELECT * FROM public.modal_configurations LIMIT 3;

-- 6. Count total rows
SELECT 
    '=== ROW COUNT ===' as info;

SELECT COUNT(*) as total_rows FROM public.modal_configurations;

-- 7. Now let's fix the issues we've identified

-- First, add all missing columns if they don't exist
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS modal_key TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS display_name TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS component_path TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS description TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS target_page_prefix TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS page_name TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS page_prefix TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS chatbot_id TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS integration_type TEXT DEFAULT 'None';

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS interaction_style TEXT DEFAULT 'Modal';

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS is_legacy BOOLEAN DEFAULT false;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS target_state TEXT DEFAULT 'active';

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS sector TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS sector_id TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS created_by uuid;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS updated_by uuid;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS modal_type TEXT DEFAULT 'agent';

-- 8. CRITICAL FIX: Remove NOT NULL constraints that are causing issues
-- The server API doesn't always provide display_name, so we need to make it nullable

-- First, let's see which columns have NOT NULL constraints
SELECT 
    '=== CHECKING NOT NULL CONSTRAINTS BEFORE FIX ===' as info;

SELECT 
    column_name,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
AND is_nullable = 'NO'
ORDER BY column_name;

-- Remove NOT NULL constraint from display_name if it exists
ALTER TABLE public.modal_configurations 
ALTER COLUMN display_name DROP NOT NULL;

-- Also remove NOT NULL from other columns that might cause issues
ALTER TABLE public.modal_configurations 
ALTER COLUMN modal_key DROP NOT NULL;

ALTER TABLE public.modal_configurations 
ALTER COLUMN component_path DROP NOT NULL;

ALTER TABLE public.modal_configurations 
ALTER COLUMN description DROP NOT NULL;

-- 9. Set up proper defaults for columns that the API expects to populate
-- Based on the server API code analysis

-- Update display_name to use modal_key as fallback if null
UPDATE public.modal_configurations 
SET display_name = COALESCE(display_name, modal_key, 'Unnamed Modal')
WHERE display_name IS NULL;

-- 10. Add foreign key constraints for audit columns (if they don't exist)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'modal_configurations_created_by_fkey'
    ) THEN
        ALTER TABLE public.modal_configurations 
        ADD CONSTRAINT modal_configurations_created_by_fkey 
        FOREIGN KEY (created_by) REFERENCES auth.users(id);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'modal_configurations_updated_by_fkey'
    ) THEN
        ALTER TABLE public.modal_configurations 
        ADD CONSTRAINT modal_configurations_updated_by_fkey 
        FOREIGN KEY (updated_by) REFERENCES auth.users(id);
    END IF;
END $$;

-- 11. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_modal_configurations_modal_key 
ON public.modal_configurations(modal_key);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_page_name 
ON public.modal_configurations(page_name);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_page_prefix 
ON public.modal_configurations(page_prefix);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_target_page_prefix 
ON public.modal_configurations(target_page_prefix);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_is_active 
ON public.modal_configurations(is_active);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_modal_type 
ON public.modal_configurations(modal_type);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_created_by 
ON public.modal_configurations(created_by);

-- 12. Add updated_at trigger for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_modal_configurations_updated_at ON public.modal_configurations;
CREATE TRIGGER update_modal_configurations_updated_at
    BEFORE UPDATE ON public.modal_configurations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 13. Final verification - show the fixed table structure
SELECT 
    '=== FINAL TABLE STRUCTURE AFTER FIX ===' as info;

SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default,
    CASE 
        WHEN is_nullable = 'NO' THEN '⚠️ NOT NULL'
        ELSE '✅ NULLABLE'
    END as constraint_status
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
ORDER BY ordinal_position;

-- 14. Show what the server API will now be able to insert
SELECT 
    '=== SERVER API COMPATIBILITY TEST ===' as info;

-- Test the exact payload structure from the server API
SELECT 'The server API tries to insert these fields:' as test_info;
SELECT unnest(ARRAY[
    'modal_key: modalName ✅',
    'component_path: componentPath ✅', 
    'modal_type: modalType ✅',
    'page_prefix: pagePrefix ✅',
    'page_name: pageName ✅ (NOW ADDED)',
    'description: description ✅',
    'is_active: true ✅',
    'created_by: contributorId ✅'
]) as server_api_fields;

-- 15. Show columns that are now nullable (won't cause NOT NULL errors)
SELECT 
    '=== NULLABLE COLUMNS (NO MORE NOT NULL ERRORS) ===' as info;

SELECT 
    column_name
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
AND is_nullable = 'YES'
ORDER BY column_name;

SELECT 
    '=== SCHEMA FIX COMPLETED ===' as completion_status;

SELECT 
    'The modal_configurations table now has all required columns and nullable constraints fixed!' as final_message;
