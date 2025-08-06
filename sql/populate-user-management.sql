-- Populate User Management Tables with Real + Dummy Data
-- This script adds the CSV users plus additional dummy users for testing

-- Insert user management records
INSERT INTO user_management (user_id, email, status) VALUES
-- Real users from CSV
('22564dd8-9bcb-41c3-acc5-569e87551fd1', 'alistair.tennant@constructai.biz', 'active'),
('e71d98f5-2200-48ec-9862-3857b277b6a2', 'tennantalistair@gmail.com', 'active'),
-- Additional dummy users for testing
('550e8400-e29b-41d4-a716-446655440003', 'manager@project-one.com', 'active'),
('550e8400-e29b-41d4-a716-446655440004', 'user@project-one.com', 'active'),
('550e8400-e29b-41d4-a716-446655440005', 'contractor@epcm.com', 'active'),
('550e8400-e29b-41d4-a716-446655440006', 'inactive@project-one.com', 'inactive')
ON CONFLICT (user_id) DO UPDATE SET
  email = EXCLUDED.email,
  status = EXCLUDED.status,
  updated_at = NOW();

-- Insert role assignments
INSERT INTO user_role_assignments (user_id, role_name, is_active) VALUES
-- Real users - both admin
('22564dd8-9bcb-41c3-acc5-569e87551fd1', 'admin', true),
('e71d98f5-2200-48ec-9862-3857b277b6a2', 'admin', true),
-- Additional dummy users
('550e8400-e29b-41d4-a716-446655440003', 'manager', true),
('550e8400-e29b-41d4-a716-446655440004', 'user', true),
('550e8400-e29b-41d4-a716-446655440005', 'contractor', true),
('550e8400-e29b-41d4-a716-446655440006', 'user', false)
ON CONFLICT (user_id, role_name) DO UPDATE SET
  is_active = EXCLUDED.is_active,
  assigned_at = NOW();

-- Insert personnel records
INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) VALUES
('22564dd8-9bcb-41c3-acc5-569e87551fd1', 'EMP001', 'Administration', 'System Administrator', '2023-01-15', 'full-time'),
('e71d98f5-2200-48ec-9862-3857b277b6a2', 'EMP002', 'Administration', 'Project Administrator', '2023-01-15', 'full-time'),
('550e8400-e29b-41d4-a716-446655440003', 'EMP003', 'Operations', 'Operations Manager', '2023-02-01', 'full-time'),
('550e8400-e29b-41d4-a716-446655440004', 'EMP004', 'Engineering', 'Engineer', '2023-03-15', 'full-time'),
('550e8400-e29b-41d4-a716-446655440005', 'CON001', 'Construction', 'Site Supervisor', '2023-04-01', 'contract'),
('550e8400-e29b-41d4-a716-446655440006', 'EMP005', 'Finance', 'Accountant', '2023-01-01', 'full-time')
ON CONFLICT (user_id) DO UPDATE SET
  employee_id = EXCLUDED.employee_id,
  department = EXCLUDED.department,
  position = EXCLUDED.position,
  hire_date = EXCLUDED.hire_date,
  employment_type = EXCLUDED.employment_type,
  updated_at = NOW();

-- Verify the data
SELECT 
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

-- Show summary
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
WHERE ura.role_name = 'admin' AND ura.is_active = true;
