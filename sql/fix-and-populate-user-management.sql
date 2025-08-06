-- Fix and Populate User Management Tables
-- This script adds missing columns to existing tables, then populates them with real + dummy data

-- First, add missing columns to the existing user_management table
ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active' 
CHECK (status IN ('active', 'inactive', 'suspended'));

ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();

ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id);

ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id);

-- Ensure other tables exist with correct structure
-- First create role_definitions table if it doesn't exist
CREATE TABLE IF NOT EXISTS role_definitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_name VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Add missing columns to existing role_definitions table
ALTER TABLE role_definitions 
ADD COLUMN IF NOT EXISTS description TEXT;

ALTER TABLE role_definitions 
ADD COLUMN IF NOT EXISTS permissions JSONB;

ALTER TABLE role_definitions 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Insert role definitions first (only if they don't exist)
INSERT INTO role_definitions (role_name, description, permissions, is_active) 
SELECT 'admin', 'System Administrator with full access', '{"all": true}'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM role_definitions WHERE role_name = 'admin');

INSERT INTO role_definitions (role_name, description, permissions, is_active) 
SELECT 'manager', 'Manager with elevated permissions', '{"read": true, "write": true, "manage_users": true}'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM role_definitions WHERE role_name = 'manager');

INSERT INTO role_definitions (role_name, description, permissions, is_active) 
SELECT 'user', 'Standard user with basic permissions', '{"read": true, "write": true}'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM role_definitions WHERE role_name = 'user');

INSERT INTO role_definitions (role_name, description, permissions, is_active) 
SELECT 'contractor', 'External contractor with limited access', '{"read": true}'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM role_definitions WHERE role_name = 'contractor');

INSERT INTO role_definitions (role_name, description, permissions, is_active) 
SELECT 'viewer', 'Read-only access user', '{"read": true}'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM role_definitions WHERE role_name = 'viewer');

CREATE TABLE IF NOT EXISTS user_role_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role_name VARCHAR(50) NOT NULL REFERENCES role_definitions(role_name),
    company_id UUID,
    assigned_at TIMESTAMP DEFAULT NOW(),
    assigned_by UUID REFERENCES auth.users(id),
    is_active BOOLEAN DEFAULT true
);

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

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_user_management_user_id ON user_management(user_id);
CREATE INDEX IF NOT EXISTS idx_user_management_email ON user_management(email);
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_user_id ON user_role_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_role ON user_role_assignments(role_name);
CREATE INDEX IF NOT EXISTS idx_personnel_user_id ON personnel_records(user_id);
CREATE INDEX IF NOT EXISTS idx_personnel_employee_id ON personnel_records(employee_id);

-- Now populate the tables with data
-- Insert user management records (only if they don't exist)
INSERT INTO user_management (user_id, email, status) 
SELECT '22564dd8-9bcb-41c3-acc5-569e87551fd1', 'alistair.tennant@constructai.biz', 'active'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1');

INSERT INTO user_management (user_id, email, status) 
SELECT 'e71d98f5-2200-48ec-9862-3857b277b6a2', 'tennantalistair@gmail.com', 'active'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = 'e71d98f5-2200-48ec-9862-3857b277b6a2');

INSERT INTO user_management (user_id, email, status) 
SELECT '550e8400-e29b-41d4-a716-446655440003', 'manager@project-one.com', 'active'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = '550e8400-e29b-41d4-a716-446655440003');

INSERT INTO user_management (user_id, email, status) 
SELECT '550e8400-e29b-41d4-a716-446655440004', 'user@project-one.com', 'active'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = '550e8400-e29b-41d4-a716-446655440004');

INSERT INTO user_management (user_id, email, status) 
SELECT '550e8400-e29b-41d4-a716-446655440005', 'contractor@epcm.com', 'active'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = '550e8400-e29b-41d4-a716-446655440005');

INSERT INTO user_management (user_id, email, status) 
SELECT '550e8400-e29b-41d4-a716-446655440006', 'inactive@project-one.com', 'inactive'
WHERE NOT EXISTS (SELECT 1 FROM user_management WHERE user_id = '550e8400-e29b-41d4-a716-446655440006');

-- Insert role assignments (only if they don't exist)
INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT '22564dd8-9bcb-41c3-acc5-569e87551fd1', 'admin', true
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1' AND role_name = 'admin');

INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT 'e71d98f5-2200-48ec-9862-3857b277b6a2', 'admin', true
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = 'e71d98f5-2200-48ec-9862-3857b277b6a2' AND role_name = 'admin');

INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT '550e8400-e29b-41d4-a716-446655440003', 'manager', true
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = '550e8400-e29b-41d4-a716-446655440003' AND role_name = 'manager');

INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT '550e8400-e29b-41d4-a716-446655440004', 'user', true
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = '550e8400-e29b-41d4-a716-446655440004' AND role_name = 'user');

INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT '550e8400-e29b-41d4-a716-446655440005', 'contractor', true
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = '550e8400-e29b-41d4-a716-446655440005' AND role_name = 'contractor');

INSERT INTO user_role_assignments (user_id, role_name, is_active) 
SELECT '550e8400-e29b-41d4-a716-446655440006', 'user', false
WHERE NOT EXISTS (SELECT 1 FROM user_role_assignments WHERE user_id = '550e8400-e29b-41d4-a716-446655440006' AND role_name = 'user');

-- Insert personnel records (only if they don't exist)
INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT '22564dd8-9bcb-41c3-acc5-569e87551fd1', 'EMP001', 'Administration', 'System Administrator', '2023-01-15', 'full-time'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1');

INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT 'e71d98f5-2200-48ec-9862-3857b277b6a2', 'EMP002', 'Administration', 'Project Administrator', '2023-01-15', 'full-time'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = 'e71d98f5-2200-48ec-9862-3857b277b6a2');

INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT '550e8400-e29b-41d4-a716-446655440003', 'EMP003', 'Operations', 'Operations Manager', '2023-02-01', 'full-time'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = '550e8400-e29b-41d4-a716-446655440003');

INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT '550e8400-e29b-41d4-a716-446655440004', 'EMP004', 'Engineering', 'Engineer', '2023-03-15', 'full-time'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = '550e8400-e29b-41d4-a716-446655440004');

INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT '550e8400-e29b-41d4-a716-446655440005', 'CON001', 'Construction', 'Site Supervisor', '2023-04-01', 'contract'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = '550e8400-e29b-41d4-a716-446655440005');

INSERT INTO personnel_records (user_id, employee_id, department, position, hire_date, employment_type) 
SELECT '550e8400-e29b-41d4-a716-446655440006', 'EMP005', 'Finance', 'Accountant', '2023-01-01', 'full-time'
WHERE NOT EXISTS (SELECT 1 FROM personnel_records WHERE user_id = '550e8400-e29b-41d4-a716-446655440006');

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
