-- Simple table structure check
-- This will show us exactly what exists and what we need to fix

-- 1. Check if tables exist
SELECT 
    'Tables that exist:' as info,
    table_name
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('user_management', 'role_definitions', 'user_role_assignments', 'personnel_records');

-- 2. Show user_management table structure
SELECT 
    'user_management columns:' as info,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_management' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 3. Show role_definitions table structure  
SELECT 
    'role_definitions columns:' as info,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'role_definitions' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 4. Show current data counts
SELECT 'Data counts:' as info;
SELECT 'user_management' as table_name, COUNT(*) as records FROM user_management;
SELECT 'role_definitions' as table_name, COUNT(*) as records FROM role_definitions;

-- 5. Show sample data from user_management
SELECT 'user_management sample:' as info;
SELECT * FROM user_management LIMIT 2;

-- 6. Show sample data from role_definitions
SELECT 'role_definitions sample:' as info;
SELECT * FROM role_definitions LIMIT 3;
