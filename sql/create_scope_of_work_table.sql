-- Create the scope_of_work table for procurement scope management
CREATE TABLE IF NOT EXISTS scope_of_work (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    project_id UUID REFERENCES projects(id),
    status VARCHAR(50) DEFAULT 'draft',
    priority VARCHAR(20) DEFAULT 'medium',
    estimated_cost DECIMAL(12,2),
    target_completion_date DATE,
    assigned_to UUID REFERENCES user_management(user_id),
    scope_type VARCHAR(50) NOT NULL DEFAULT 'purchase_order',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_scope_of_work_project ON scope_of_work(project_id);
CREATE INDEX IF NOT EXISTS idx_scope_of_work_assigned_to ON scope_of_work(assigned_to);
CREATE INDEX IF NOT EXISTS idx_scope_of_work_status ON scope_of_work(status);
CREATE INDEX IF NOT EXISTS idx_scope_of_work_type ON scope_of_work(scope_type);
CREATE INDEX IF NOT EXISTS idx_scope_of_work_priority ON scope_of_work(priority);
CREATE INDEX IF NOT EXISTS idx_scope_of_work_created_at ON scope_of_work(created_at);

-- Add RLS policies
ALTER TABLE scope_of_work ENABLE ROW LEVEL SECURITY;

-- Policy for user data access
CREATE POLICY "Users can view their own scope of work" ON scope_of_work
    FOR ALL USING (auth.uid() = assigned_to);

CREATE POLICY "Users can view scope of work for their projects" ON scope_of_work
    FOR SELECT USING (
        EXISTS (
            SELECT 1 
            FROM projects p 
            WHERE p.id = scope_of_work.project_id 
            AND EXISTS (
                SELECT 1 
                FROM user_role_assignments ura
                WHERE ura.user_id = auth.uid() 
                AND ura.company_id::text = p.company_id::text
                AND ura.is_active = true
            )
        )
    );

-- Additional policy for admins to view all scope of work
CREATE POLICY "Admins can view all scope of work" ON scope_of_work
    FOR SELECT USING (
        EXISTS (
            SELECT 1 
            FROM user_role_assignments ura
            WHERE ura.user_id = auth.uid() 
            AND ura.role_name = 'admin'
            AND ura.is_active = true
        )
    );

-- Grant permissions
GRANT ALL ON scope_of_work TO authenticated;

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_scope_of_work_updated_at 
    BEFORE UPDATE ON scope_of_work 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
