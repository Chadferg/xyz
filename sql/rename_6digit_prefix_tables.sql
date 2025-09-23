-- =======================================================
-- RENAME TABLES WITH 6-DIGIT PREFIXES
-- Remove first '0' from tables like a_002025_qs_vector → a_02025_qs_vector
-- =======================================================

-- Manual rename commands for known tables
ALTER TABLE IF EXISTS public.a_002025_qs_vector RENAME TO a_02025_qs_vector;
ALTER TABLE IF EXISTS public.a_002025_qs_data RENAME TO a_02025_qs_data;
ALTER TABLE IF EXISTS public.a_002025_invoice_processing RENAME TO a_02025_invoice_processing;

-- Check for success
SELECT 'Manual renames completed - checking results...' as status;

-- Validation query
SELECT
    CASE WHEN EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'a_02025_qs_vector') THEN '✅ Renamed successfully' ELSE '❌ Table not found' END as qs_vector_check,
    CASE WHEN EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'a_02025_qs_data') THEN '✅ Renamed successfully' ELSE '❌ Table not found' END as qs_data_check,
    CASE WHEN NOT EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'a_002025_qs_vector') THEN '✅ Old table removed' ELSE '❌ Old table still exists' END as old_table_check;

-- Find any other tables that might need renaming
SELECT tablename, 'Check if needs renaming' as action_needed
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename LIKE 'a_%'
  AND tablename ~ '^a_[0-9]{6}_.*'
ORDER BY tablename;

-- Completion message
SELECT '🎉 MANUAL RENAME COMPLETED!' as status,
       'Pattern: a_0XXXXX_ → a_XXXXX_ (first 0 removed)' as pattern_used;
