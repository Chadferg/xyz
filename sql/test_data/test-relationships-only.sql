-- Test if relationships are working
-- The error shows relationships already exist, so let's just test them

-- 1. Show current foreign key relationships
SELECT 
    'Current foreign key relationships:' as info,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    tc.constraint_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND tc.table_schema = 'public'
AND tc.table_name IN ('user_role_assignments', 'personnel_records')
ORDER BY tc.table_name;

-- 2. Test the exact query that userManagementService uses
SELECT 'Testing userManagementService query:' as info;
SELECT 
  um.*,
  ura.id as role_assignment_id,
  ura.role_name,
  ura.company_id,
  ura.is_active as role_active,
  pr.employee_id,
  pr.department,
  pr.position,
  pr.hire_date,
  pr.employment_type
FROM user_management um
LEFT JOIN user_role_assignments ura ON um.user_id = ura.user_id AND ura.is_active = true
LEFT JOIN personnel_records pr ON um.user_id = pr.user_id
ORDER BY um.created_at DESC;

-- 3. Show table structures
SELECT 'user_management columns:' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'user_management' 
AND table_schema = 'public'
ORDER BY ordinal_position;

SELECT 'user_role_assignments columns:' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'user_role_assignments' 
AND table_schema = 'public'
ORDER BY ordinal_position;

SELECT 'personnel_records columns:' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'personnel_records' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 4. Check if the issue is with the Supabase query syntax
-- Test the exact Supabase select syntax
SELECT 'Testing Supabase-style query:' as info;
-- This simulates what Supabase does internally
SELECT 
  um.*,
  json_agg(
    DISTINCT jsonb_build_object(
      'id', ura.id,
      'role_name', ura.role_name,
      'company_id', ura.company_id,
      'is_active', ura.is_active
    )
  ) FILTER (WHERE ura.id IS NOT NULL) as user_role_assignments,
  json_agg(
    DISTINCT jsonb_build_object(
      'employee_id', pr.employee_id,
      'department', pr.department,
      'position', pr.position,
      'hire_date', pr.hire_date,
      'employment_type', pr.employment_type
    )
  ) FILTER (WHERE pr.id IS NOT NULL) as personnel_records
FROM user_management um
LEFT JOIN user_role_assignments ura ON um.user_id = ura.user_id
LEFT JOIN personnel_records pr ON um.user_id = pr.user_id
GROUP BY um.user_id, um.email, um.status, um.created_at, um.updated_at, um.created_by, um.updated_by
ORDER BY um.created_at DESC;
