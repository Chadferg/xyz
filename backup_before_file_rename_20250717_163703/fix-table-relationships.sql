-- Fix table relationships for Supabase schema cache
-- This will establish proper foreign key relationships that Supabase can recognize

-- 1. Add a proper foreign key relationship between user_management and user_role_assignments
-- This will help Supabase understand the relationship

-- Drop the existing foreign key if it exists and recreate it properly
ALTER TABLE user_role_assignments 
DROP CONSTRAINT IF EXISTS user_role_assignments_user_id_fkey;

-- Add the foreign key constraint that references user_management
ALTER TABLE user_role_assignments 
ADD CONSTRAINT user_role_assignments_user_management_fkey 
FOREIGN KEY (user_id) REFERENCES user_management(user_id) ON DELETE CASCADE;

-- 3. Do the same for personnel_records
ALTER TABLE personnel_records 
DROP CONSTRAINT IF EXISTS personnel_records_user_id_fkey;

ALTER TABLE personnel_records 
ADD CONSTRAINT personnel_records_user_management_fkey 
FOREIGN KEY (user_id) REFERENCES user_management(user_id) ON DELETE CASCADE;

-- 4. Make sure user_management has a proper primary key
ALTER TABLE user_management 
DROP CONSTRAINT IF EXISTS user_management_pkey;

ALTER TABLE user_management 
ADD CONSTRAINT user_management_pkey PRIMARY KEY (user_id);

-- 5. Create a unique constraint on user_management.user_id if it doesn't exist
CREATE UNIQUE INDEX IF NOT EXISTS user_management_user_id_unique 
ON user_management(user_id);

-- 6. Verify the relationships
SELECT 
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

-- 7. Test the relationship with a simple query
SELECT 'Testing relationship:' as info;
SELECT 
  um.email,
  um.status,
  ura.role_name
FROM user_management um
LEFT JOIN user_role_assignments ura ON um.user_id = ura.user_id
WHERE ura.is_active = true
LIMIT 3;
