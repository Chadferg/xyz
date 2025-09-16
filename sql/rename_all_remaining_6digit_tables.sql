-- =======================================================
-- RENAME ALL REMAINING 6-DIGIT PREFIX TABLES
-- Remove first '0' from all a_0XXXXX tables → a_XXXXX tables
-- =======================================================

DO $$
DECLARE
    rename_commands text[] := ARRAY[
        -- Ethics and compliance tables
        'ALTER TABLE IF EXISTS public.a_001100_ethics_vector RENAME TO a_01100_ethics_vector;',
        'ALTER TABLE IF EXISTS public.a_001200_finance_vector RENAME TO a_01200_finance_vector;',
        'ALTER TABLE IF EXISTS public.a_001300_governance_vector RENAME TO a_01300_governance_vector;',
        'ALTER TABLE IF EXISTS public.a_001400_health_vector RENAME TO a_01400_health_vector;',
        'ALTER TABLE IF EXISTS public.a_001600_localcontent_vector RENAME TO a_01600_localcontent_vector;',
        'ALTER TABLE IF EXISTS public.a_001700_logistics_vector RENAME TO a_01700_logistics_vector;',
        'ALTER TABLE IF EXISTS public.a_001750_legal_vector RENAME TO a_01750_legal_vector;',
        'ALTER TABLE IF EXISTS public.a_001800_operations_vector RENAME TO a_01800_operations_vector;',

        -- Scheduling and IT tables
        'ALTER TABLE IF EXISTS public.a_002035_scheduling_vector RENAME TO a_02035_scheduling_vector;',
        'ALTER TABLE IF EXISTS public.a_002050_it_vector RENAME TO a_02050_it_vector;'
    ];

    cmd text;
    total_renamed integer := 0;
BEGIN
    RAISE NOTICE 'Starting batch rename of 6-digit prefix tables...';

    -- Execute each rename command
    FOREACH cmd IN ARRAY rename_commands
    LOOP
        BEGIN
            EXECUTE cmd;
            RAISE NOTICE 'Executed: %', cmd;
            total_renamed := total_renamed + 1;
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Failed to execute (%): %', cmd, SQLERRM;
        END;
    END LOOP;

    RAISE NOTICE '✅ Batch rename completed! % tables processed.', total_renamed;
END $$;

-- =======================================================
-- DYNAMIC RENAME FOR ANY MISSED 6-DIGIT TABLES
-- =======================================================

DO $$
DECLARE
    table_record RECORD;
    new_name TEXT;
    missed_count integer := 0;
BEGIN
    RAISE NOTICE 'Searching for any additional 6-digit prefix tables...';

    FOR table_record IN
        SELECT schemaname, tablename
        FROM pg_tables
        WHERE schemaname = 'public'
          AND tablename LIKE 'a_%'
          AND tablename ~ '^a_[0-9]{6}_.*'  -- exactly 6 digits after a_
    LOOP
        -- Skip tables we've already handled
        IF table_record.tablename NOT IN ('a_001100_ethics_vector', 'a_001200_finance_vector',
                                         'a_001300_governance_vector', 'a_001400_health_vector',
                                         'a_001600_localcontent_vector', 'a_001700_logistics_vector',
                                         'a_001750_legal_vector', 'a_001800_operations_vector',
                                         'a_002035_scheduling_vector', 'a_002050_it_vector') THEN

            -- Extract digits after 'a_' and keep original format
            new_name := 'a_' || SUBSTRING(table_record.tablename, 4);

            -- Execute the rename
            EXECUTE 'ALTER TABLE IF EXISTS public.' || table_record.tablename || ' RENAME TO ' || new_name;
            RAISE NOTICE 'Dynamically renamed: % → %', table_record.tablename, new_name;
            missed_count := missed_count + 1;
        END IF;
    END LOOP;

    IF missed_count > 0 THEN
        RAISE NOTICE '✅ Found and renamed % additional tables!', missed_count;
    ELSE
        RAISE NOTICE '✅ No additional tables found needing rename.';
    END IF;
END $$;

-- =======================================================
-- VALIDATION QUERIES
-- =======================================================

-- Check for any remaining 6-digit tables
SELECT
    COUNT(*) as remaining_6digit_tables,
    'Tables still needing rename (should be 0)' as status
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename ~ '^a_[0-9]{6}_.*';

-- Verify the renames worked
SELECT
    CASE WHEN EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'a_01100_ethics_vector') THEN '✅ Successfully renamed' ELSE '❌ Missing' END as ethics_vector,
    CASE WHEN EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'a_01200_finance_vector') THEN '✅ Successfully renamed' ELSE '❌ Missing' END as finance_vector,
    CASE WHEN EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'a_02035_scheduling_vector') THEN '✅ Successfully renamed' ELSE '❌ Missing' END as scheduling_vector,
    CASE WHEN EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'a_02050_it_vector') THEN '✅ Successfully renamed' ELSE '❌ Missing' END as it_vector;

-- Summary report
SELECT
    (SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public' AND tablename ~ '^a_[0-9]{5}_.*') as total_5_digit_tables,
    (SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public' AND tablename ~ '^a_[0-9]{6}_.*') as remaining_6_digit_tables,
    'Summary' as report_type;

-- Success message
SELECT '🎉 COMPREHENSIVE 6-DIGIT TABLE RENAMING COMPLETED!' as completion_status,
       'Pattern: a_0XXXXX_ → a_XXXXX_ (removed first 0)' as fix_applied,
       CASE
           WHEN (SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public' AND tablename ~ '^a_[0-9]{6}_.*') = 0
           THEN 'SUCCESS: All 6-digit tables renamed ✅'
           ELSE 'WARNING: Some tables may still need attention ⚠️'
       END as final_status;
