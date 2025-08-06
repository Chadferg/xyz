-- Completely disable RLS for user management tables
-- This is a development-only solution to bypass the infinite recursion issue

-- 1. Drop ALL policies on user management tables
DO $$ 
DECLARE
    pol RECORD;
BEGIN
    -- Drop all policies on user_management
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'user_management' LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || pol.policyname || '" ON user_management';
    END LOOP;
    
    -- Drop all policies on user_role_assignments
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'user_role_assignments' LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || pol.policyname || '" ON user_role_assignments';
    END LOOP;
    
    -- Drop all policies on personnel_records
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'personnel_records' LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || pol.policyname || '" ON personnel_records';
    END LOOP;
END $$;

-- 2. Completely disable RLS on all user management tables
ALTER TABLE user_management DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_role_assignments DISABLE ROW LEVEL SECURITY;
ALTER TABLE personnel_records DISABLE ROW LEVEL SECURITY;

-- 3. Verify RLS is disabled
SELECT 
    schemaname,
    tablename,
    rowsecurity,
    CASE 
        WHEN rowsecurity THEN 'RLS ENABLED' 
        ELSE 'RLS DISABLED' 
    END as status
FROM pg_tables 
WHERE tablename IN ('user_management', 'user_role_assignments', 'personnel_records')
AND schemaname = 'public';

-- 4. Test that queries work without any restrictions
SELECT 'Testing unrestricted access:' as info;

SELECT 'user_management count:' as table_name, COUNT(*) as records FROM user_management;
SELECT 'user_role_assignments count:' as table_name, COUNT(*) as records FROM user_role_assignments;
SELECT 'personnel_records count:' as table_name, COUNT(*) as records FROM personnel_records;

-- 5. Test the exact query pattern the service uses
SELECT 'Testing service query pattern:' as info;
SELECT 
  um.user_id,
  um.email,
  um.status,
  um.created_at
FROM user_management um
ORDER BY um.created_at DESC;

SELECT 'Testing role assignments query:' as info;
SELECT 
  ura.user_id,
  ura.role_name,
  ura.is_active
FROM user_role_assignments ura
WHERE ura.is_active = true;

SELECT 'Testing personnel records query:' as info;
SELECT 
  pr.user_id,
  pr.employee_id,
  pr.department,
  pr.position
FROM personnel_records pr;
