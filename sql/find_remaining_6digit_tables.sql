-- =======================================================
-- FIND ALL REMAINING 6-DIGIT PREFIX TABLES
-- These tables still need the first '0' removed from their prefix
-- =======================================================

SELECT 
    schemaname,
    tablename,
    'NEEDS RENAME' as action_required
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename ~ '^a_[0-9]{6}_.*'  -- exactly 6 digits after a_
ORDER BY tablename;

-- Count how many tables still need renaming
SELECT 
    COUNT(*) as tables_needing_rename,
    '6-digit prefix tables remaining' as description
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename ~ '^a_[0-9]{6}_.*';

-- Show some examples of what the renames would look like
SELECT 
    tablename as current_name,
    REPLACE(tablename, 'a_0', 'a_') as proposed_new_name,
    'Rename example' as action
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename ~ '^a_[0-9]{6}_.*'
LIMIT 10;
