-- Add missing columns to existing user_role_assignments table
ALTER TABLE user_role_assignments 
ADD COLUMN IF NOT EXISTS company_id UUID,
ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMP DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS assigned_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Update existing records to have is_active = true
UPDATE user_role_assignments SET is_active = true WHERE is_active IS NULL;

-- Create user_management table if it doesn't exist
CREATE TABLE IF NOT EXISTS user_management (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Create personnel_records table if it doesn't exist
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

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_management_user_id ON user_management(user_id);
CREATE INDEX IF NOT EXISTS idx_user_management_email ON user_management(email);
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_user_id ON user_role_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_role ON user_role_assignments(role_name);
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_company ON user_role_assignments(company_id);
CREATE INDEX IF NOT EXISTS idx_personnel_user_id ON personnel_records(user_id);
CREATE INDEX IF NOT EXISTS idx_personnel_manager_id ON personnel_records(manager_id);
CREATE INDEX IF NOT EXISTS idx_personnel_employee_id ON personnel_records(employee_id);

-- Enable RLS
ALTER TABLE user_management ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE personnel_records ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view all user management records" ON user_management;
DROP POLICY IF EXISTS "Only admins can insert user management records" ON user_management;
DROP POLICY IF EXISTS "Only admins can update user management records" ON user_management;
DROP POLICY IF EXISTS "Users can view all role assignments" ON user_role_assignments;
DROP POLICY IF EXISTS "Only admins can manage role assignments" ON user_role_assignments;
DROP POLICY IF EXISTS "Users can view their own personnel records" ON personnel_records;
DROP POLICY IF EXISTS "Managers can view their team's personnel records" ON personnel_records;
DROP POLICY IF EXISTS "Admins can view all personnel records" ON personnel_records;
DROP POLICY IF EXISTS "Only admins can manage personnel records" ON personnel_records;

-- Create policies for user_management
CREATE POLICY "Users can view all user management records" ON user_management
    FOR SELECT USING (true);

CREATE POLICY "Only admins can insert user management records" ON user_management
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_role_assignments 
            WHERE user_id = auth.uid() AND role_name = 'admin' AND is_active = true
        )
    );

CREATE POLICY "Only admins can update user management records" ON user_management
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM user_role_assignments 
            WHERE user_id = auth.uid() AND role_name = 'admin' AND is_active = true
        )
    );

-- Create policies for user_role_assignments
CREATE POLICY "Users can view all role assignments" ON user_role_assignments
    FOR SELECT USING (true);

CREATE POLICY "Only admins can manage role assignments" ON user_role_assignments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_role_assignments 
            WHERE user_id = auth.uid() AND role_name = 'admin' AND is_active = true
        )
    );

-- Create policies for personnel_records
CREATE POLICY "Users can view their own personnel records" ON personnel_records
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Managers can view their team's personnel records" ON personnel_records
    FOR SELECT USING (manager_id = auth.uid());

CREATE POLICY "Admins can view all personnel records" ON personnel_records
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_role_assignments 
            WHERE user_id = auth.uid() AND role_name = 'admin' AND is_active = true
        )
    );

CREATE POLICY "Only admins can manage personnel records" ON personnel_records
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_role_assignments 
            WHERE user_id = auth.uid() AND role_name = 'admin' AND is_active = true
        )
    );

-- Create trigger functions for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
DROP TRIGGER IF EXISTS update_user_management_updated_at ON user_management;
CREATE TRIGGER update_user_management_updated_at BEFORE UPDATE ON user_management
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_personnel_records_updated_at ON personnel_records;
CREATE TRIGGER update_personnel_records_updated_at BEFORE UPDATE ON personnel_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
