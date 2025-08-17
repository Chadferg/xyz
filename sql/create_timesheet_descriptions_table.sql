-- Create timesheet descriptions and codes table
CREATE TABLE IF NOT EXISTS timesheet_descriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_timesheet_descriptions_project_id ON timesheet_descriptions(project_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_descriptions_code ON timesheet_descriptions(code);
CREATE INDEX IF NOT EXISTS idx_timesheet_descriptions_category ON timesheet_descriptions(category);
CREATE INDEX IF NOT EXISTS idx_timesheet_descriptions_is_active ON timesheet_descriptions(is_active);

-- Add unique constraint on code within project
CREATE UNIQUE INDEX IF NOT EXISTS idx_timesheet_descriptions_unique_code_project 
ON timesheet_descriptions(code, project_id) 
WHERE code IS NOT NULL;

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_timesheet_descriptions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_timesheet_descriptions_updated_at
    BEFORE UPDATE ON timesheet_descriptions
    FOR EACH ROW
    EXECUTE FUNCTION update_timesheet_descriptions_updated_at();

-- Insert sample timesheet descriptions (only if projects exist)
-- Use a more flexible approach that works with any project table structure
DO $$
DECLARE
    project_count INTEGER;
    first_project_id UUID;
BEGIN
    -- Check if projects table exists and has data
    SELECT COUNT(*) INTO project_count FROM projects WHERE project_type IS NOT NULL;
    
    IF project_count > 0 THEN
        -- Get the first project with a project_type
        SELECT id INTO first_project_id FROM projects WHERE project_type IS NOT NULL LIMIT 1;
        
        -- Insert sample descriptions for the first project
        INSERT INTO timesheet_descriptions (project_id, code, description, category)
        VALUES 
            (first_project_id, 'ENG-001', 'Engineering Design Review', 'Engineering'),
            (first_project_id, 'ENG-002', 'Structural Analysis', 'Engineering'),
            (first_project_id, 'CON-001', 'Site Supervision', 'Construction'),
            (first_project_id, 'PRO-001', 'Project Management', 'Project Management')
        ON CONFLICT DO NOTHING;
    END IF;
END $$;

-- Add comments for documentation
COMMENT ON TABLE timesheet_descriptions IS 'Timesheet task descriptions and codes per project';
COMMENT ON COLUMN timesheet_descriptions.id IS 'Unique identifier for the description';
COMMENT ON COLUMN timesheet_descriptions.project_id IS 'Reference to the project';
COMMENT ON COLUMN timesheet_descriptions.code IS 'Task code for timesheet entry';
COMMENT ON COLUMN timesheet_descriptions.description IS 'Detailed task description';
COMMENT ON COLUMN timesheet_descriptions.category IS 'Task category for grouping';
COMMENT ON COLUMN timesheet_descriptions.is_active IS 'Whether the description is active for use';
