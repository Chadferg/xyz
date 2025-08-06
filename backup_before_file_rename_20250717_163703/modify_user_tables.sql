-- Change user_role_assignments.id to UUID
ALTER TABLE user_role_assignments 
ALTER COLUMN id TYPE UUID USING gen_random_uuid();

-- Create personnel_records table
CREATE TABLE personnel_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    employee_id VARCHAR(50),
    department VARCHAR(100),
    position VARCHAR(100),
    hire_date DATE,
    termination_date DATE,
    manager_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_personnel_user_id ON personnel_records(user_id);
CREATE INDEX idx_personnel_manager_id ON personnel_records(manager_id);
