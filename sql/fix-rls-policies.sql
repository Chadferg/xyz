-- Fix RLS policies that are causing infinite recursion
-- This will disable problematic policies and create simple ones

-- 1. Disable all existing RLS policies on user management tables
DROP POLICY IF EXISTS "Users can view own data" ON user_management;
DROP POLICY IF EXISTS "Users can update own data" ON user_management;
DROP POLICY IF EXISTS "Admins can view all data" ON user_management;
DROP POLICY IF EXISTS "Admins can manage all data" ON user_management;

DROP POLICY IF EXISTS "Users can view own roles" ON user_role_assignments;
DROP POLICY IF EXISTS "Users can view roles" ON user_role_assignments;
DROP POLICY IF EXISTS "Admins can manage roles" ON user_role_assignments;
DROP POLICY IF EXISTS "Enable read access for all users" ON user_role_assignments;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON user_role_assignments;
DROP POLICY IF EXISTS "Enable update for users based on email" ON user_role_assignments;

DROP POLICY IF EXISTS "Users can view own personnel" ON personnel_records;
DROP POLICY IF EXISTS "Admins can manage personnel" ON personnel_records;
DROP POLICY IF EXISTS "Enable read access for all users" ON personnel_records;

-- 2. Temporarily disable RLS to allow access
ALTER TABLE user_management DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_role_assignments DISABLE ROW LEVEL SECURITY;
ALTER TABLE personnel_records DISABLE ROW LEVEL SECURITY;

-- 3. Create simple, non-recursive policies
ALTER TABLE user_management ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE personnel_records ENABLE ROW LEVEL SECURITY;

-- 4. Create basic policies that don't cause recursion
-- Allow authenticated users to read all user management data
CREATE POLICY "Allow authenticated read" ON user_management
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated insert" ON user_management
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update" ON user_management
    FOR UPDATE USING (auth.role() = 'authenticated');

-- Allow authenticated users to read all role assignments
CREATE POLICY "Allow authenticated read" ON user_role_assignments
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated insert" ON user_role_assignments
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update" ON user_role_assignments
    FOR UPDATE USING (auth.role() = 'authenticated');

-- Allow authenticated users to read all personnel records
CREATE POLICY "Allow authenticated read" ON personnel_records
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated insert" ON personnel_records
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update" ON personnel_records
    FOR UPDATE USING (auth.role() = 'authenticated');

-- 5. Test that we can now query the tables
SELECT 'Testing user_management access:' as info;
SELECT COUNT(*) as user_count FROM user_management;

SELECT 'Testing user_role_assignments access:' as info;
SELECT COUNT(*) as role_count FROM user_role_assignments;

SELECT 'Testing personnel_records access:' as info;
SELECT COUNT(*) as personnel_count FROM personnel_records;

-- 6. Test the full query that the service uses
SELECT 'Testing full query:' as info;
SELECT 
  um.user_id,
  um.email,
  um.status,
  COUNT(ura.id) as role_count,
  COUNT(pr.id) as personnel_count
FROM user_management um
LEFT JOIN user_role_assignments ura ON um.user_id = ura.user_id AND ura.is_active = true
LEFT JOIN personnel_records pr ON um.user_id = pr.user_id
GROUP BY um.user_id, um.email, um.status
ORDER BY um.created_at DESC;
