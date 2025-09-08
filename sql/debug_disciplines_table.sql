-- Debug disciplines table to see what's actually in it
SELECT COUNT(*) as total_disciplines FROM disciplines;

-- Show sample disciplines
SELECT id, name, code FROM disciplines LIMIT 5;

-- Check if there are any records
SELECT
    CASE WHEN EXISTS(SELECT 1 FROM disciplines) THEN 'Records exist' ELSE 'No records found' END as records_check;

-- Show the full structure
SELECT * FROM disciplines LIMIT 10;
