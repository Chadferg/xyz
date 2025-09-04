-- Check what tables and columns exist in the current Supabase database
SELECT
    schemaname,
    tablename,
    tableowner
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Check specific columns in existing tables
SELECT
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name IN (
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
)
ORDER BY table_name, ordinal_position;

-- Check if a_00900_doccontrol_documents exists
SELECT EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_name = 'a_00900_doccontrol_documents'
    AND table_schema = 'public'
);

-- Check if documents table exists
SELECT EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_name = 'documents'
    AND table_schema = 'public'
);
