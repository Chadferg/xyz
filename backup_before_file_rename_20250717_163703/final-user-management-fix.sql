-- Final User Management Fix Script
-- Based on actual database inspection and CSV data

-- 1. Add missing columns to user_management table if they don't exist
ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active' 
CHECK (status IN ('active', 'inactive', 'suspended'));

ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();

ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id);

ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id);

-- 2. Add missing columns to role_definitions table if they don't exist
-- (Your table already has: id, role_name, permissions, created_at, updated_at)
ALTER TABLE role_definitions 
ADD COLUMN IF NOT EXISTS description TEXT;

ALTER TABLE role_definitions 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 3. Create user_role_assignments table if it doesn't exist
CREATE TABLE IF NOT EXISTS user_role_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role_name VARCHAR(50) NOT NULL REFERENCES role_definitions(role_name),
    company_id UUID,
    assigned_at TIMESTAMP DEFAULT NOW(),
    assigned_by UUID REFERENCES auth.users(id),
    is_active BOOLEAN DEFAULT true
);

-- 4. Create personnel_records table if it doesn't exist
CREATE TABLE IF NOT EXISTS personnel_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    employee_id VARCHAR(50) UNIQUE,
    department VARCHAR(100),
    position VARCHAR(100),
    hire_date DATE,
    termination_date DATE,
    manager_id UUID REFERENCES auth.users(id),
    salary DECIMAL(12,2),
    employment_type VARCHAR(50) DEFAULT 'full-time' CHECK (employment_type IN ('full-time', 'part-time', 'contract', 'intern')),
    location VARCHAR(100),
    phone VARCHAR(20),
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 5. Add standard user management roles (only if they don't exist)
-- Keep your existing roles: admin, 0300_admin_user, 0300_admin_viewer
INSERT INTO role_definitions (role_name, description, permissions, is_active) 
SELECT 'manager', 'Manager with elevated permissions', '{"read":["all"],"modal":["all"],"write":["all"],"button":["add","edit"]}'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM role_definitions WHERE role_name = 'manager');

INSERT INTO role_definitions (role_name, description, permissions, is_active) 
SELECT 'user', 'Standard user with basic permissions', '{"read":["all"],"modal":["view"],"write":["basic"],"button":["add"]}'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM role_definitions WHERE role_name = 'user');

INSERT INTO role_definitions (role_name, description, permissions, is_active) 
SELECT 'contractor', 'External contractor with limited access', '{"read":["assigned"],"modal":["view"]}'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM role_definitions WHERE role_name = 'contractor');

INSERT INTO role_definitions (role_name, description, permissions, is_active) 
SELECT 'viewer', 'Read-only access user', '{"read":["all"],"modal":["view"]}'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM role_definitions WHERE role_name = 'viewer');

-- 6. Update existing user_management records with status if missing
UPDATE user_management 
SET status = 'active' 
WHERE status IS NULL;

-- 7. Insert your real CSV users (only if they don't exist)
INSERT INTO user_management (user_id, email, status) 
SELECT '22564dd8-9bcb-41c3-acc5-569e87551fd1'::uuid, 'alistair.tennant@constructai.biz', 'active'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1');

INSERT INTO user_management (user_id, email, status) 
SELECT 'e71d98f5-2200-48ec-9862-3857b277b6a2'::uuid, 'tennantalistair@gmail.com', 'active'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = 'e71d98f5-2200-48ec-9862-3857b277b6a2');

-- 8. Add some dummy users for testing (only if they don't exist)
INSERT INTO user_management (user_id, email, status) 
SELECT '550e8400-e29b-41d4-a716-446655440003'::uuid, 'manager@project-one.com', 'active'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = '550e8400-e29b-41d4-a716-446655440003');

INSERT INTO user_management (user_id, email, status) 
SELECT '550e8400-e29b-41d4-a716-446655440004'::uuid, 'user@project-one.com', 'active'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = '550e8400-e29b-41d4-a716-446655440004');

INSERT INTO user_management (user_id, email, status) 
SELECT '550e8400-e29b-41d4-a716-446655440005'::uuid, 'contractor@epcm.com', 'active'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = '550e8400-e29b-41d4-a716-446655440005');

-- 9. Assign roles to users (only if they don't exist)
-- Your real users get admin role
INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT '22564dd8-9bcb-41c3-acc5-569e87551fd1'::uuid, 'admin', true
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1' AND role_name = 'admin');

INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT 'e71d98f5-2200-48ec-9862-3857b277b6a2'::uuid, 'admin', true
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = 'e71d98f5-2200-48ec-9862-3857b277b6a2' AND role_name = 'admin');

-- Dummy users get appropriate roles
INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT '550e8400-e29b-41d4-a716-446655440003'::uuid, 'manager', true
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = '550e8400-e29b-41d4-a716-446655440003' AND role_name = 'manager');

INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT '550e8400-e29b-41d4-a716-446655440004'::uuid, 'user', true
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = '550e8400-e29b-41d4-a716-446655440004' AND role_name = 'user');

INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT '550e8400-e29b-41d4-a716-446655440005'::uuid, 'contractor', true
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = '550e8400-e29b-41d4-a716-446655440005' AND role_name = 'contractor');

-- 10. Add personnel records (only if they don't exist)
INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT '22564dd8-9bcb-41c3-acc5-569e87551fd1'::uuid, 'EMP001', 'Administration', 'System Administrator', '2023-01-15', 'full-time'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1');

INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT 'e71d98f5-2200-48ec-9862-3857b277b6a2'::uuid, 'EMP002', 'Administration', 'Project Administrator', '2023-01-15', 'full-time'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = 'e71d98f5-2200-48ec-9862-3857b277b6a2');

INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT '550e8400-e29b-41d4-a716-446655440003'::uuid, 'EMP003', 'Operations', 'Operations Manager', '2023-02-01', 'full-time'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = '550e8400-e29b-41d4-a716-446655440003');

INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT '550e8400-e29b-41d4-a716-446655440004'::uuid, 'EMP004', 'Engineering', 'Engineer', '2023-03-15', 'full-time'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = '550e8400-e29b-41d4-a716-446655440004');

INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT '550e8400-e29b-41d4-a716-446655440005'::uuid, 'CON001', 'Construction', 'Site Supervisor', '2023-04-01', 'contract'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = '550e8400-e29b-41d4-a716-446655440005');

-- 11. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_management_user_id ON user_management(user_id);
CREATE INDEX IF NOT EXISTS idx_user_management_email ON user_management(email);
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_user_id ON user_role_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_role ON user_role_assignments(role_name);
CREATE INDEX IF NOT EXISTS idx_personnel_user_id ON personnel_records(user_id);
CREATE INDEX IF NOT EXISTS idx_personnel_employee_id ON personnel_records(employee_id);

-- 12. Verify the results
SELECT 
  'Final Results:' as info,
  um.email,
  um.status,
  ura.role_name,
  pr.employee_id,
  pr.department,
  pr.position
FROM user_management um
LEFT JOIN user_role_assignments ura ON um.user_id = ura.user_id AND ura.is_active = true
LEFT JOIN personnel_records pr ON um.user_id = pr.user_id
ORDER BY um.created_at;

-- 13. Show summary
SELECT 
  'Total Users' as metric,
  COUNT(*) as count
FROM user_management
UNION ALL
SELECT 
  'Active Users' as metric,
  COUNT(*) as count
FROM user_management 
WHERE status = 'active'
UNION ALL
SELECT 
  'Admin Users' as metric,
  COUNT(*) as count
FROM user_management um
JOIN user_role_assignments ura ON um.user_id = ura.user_id
WHERE ura.role_name = 'admin' AND ura.is_active = true
UNION ALL
SELECT 
  'Total Roles' as metric,
  COUNT(*) as count
FROM role_definitions;
