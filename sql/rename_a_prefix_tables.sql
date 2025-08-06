-- Rename all tables prefixed with "a_" to "a_0" preserving the trailing description
DO $$
DECLARE
    table_record RECORD;
    new_table_name TEXT;
BEGIN
    -- Loop through all tables with the "a_" prefix
    FOR table_record IN
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name LIKE 'a\_%' ESCAPE '\'
    LOOP
        -- Construct new table name by replacing "a_" with "a_0"
        new_table_name := 'a_0' || substring(table_record.table_name from 3);
        
        -- Execute the rename operation
        EXECUTE format('ALTER TABLE %I RENAME TO %I', 
            table_record.table_name, new_table_name);
    END LOOP;
END $$;
