-- =====================================================
-- 01_create_project_phase_assignments.sql
-- Creates junction table for project-phase relationships
-- Part of hierarchy migration: org/project/phase/table
-- =====================================================

-- Drop existing table if it exists (clean slate for dev)
DROP TABLE IF EXISTS project_phase_assignments CASCADE;

-- Create project-phase junction table
CREATE TABLE project_phase_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    phase_id UUID REFERENCES project_phases(id) ON DELETE CASCADE,
    custom_name VARCHAR(255), -- Org-specific terminology override
    is_active BOOLEAN DEFAULT true,
    start_date DATE,
    end_date DATE,
    sort_order INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(project_id, phase_id)
);

-- Create indexes for performance
CREATE INDEX idx_project_phase_assignments_project_id ON project_phase_assignments(project_id);
CREATE INDEX idx_project_phase_assignments_phase_id ON project_phase_assignments(phase_id);
CREATE INDEX idx_project_phase_assignments_active ON project_phase_assignments(is_active);

-- Enable Row Level Security
ALTER TABLE project_phase_assignments ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view project phase assignments for their active entities" 
ON project_phase_assignments
FOR SELECT
TO authenticated
USING (
    project_id IN (
        SELECT project_id FROM active_entities WHERE user_id = auth.uid()
    )
);

CREATE POLICY "Admins can manage all project phase assignments" 
ON project_phase_assignments
FOR ALL
TO authenticated
USING (
    EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin')
);

-- Development mode policy (NULL user_id)
CREATE POLICY "Allow development mode operations on project phase assignments" 
ON project_phase_assignments
FOR ALL
TO anon
USING (true);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_project_phase_assignments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_project_phase_assignments_updated_at
BEFORE UPDATE ON project_phase_assignments
FOR EACH ROW
EXECUTE FUNCTION update_project_phase_assignments_updated_at();

-- Validation query
SELECT 'project_phase_assignments table created successfully' as status;

-- Show table structure (Supabase compatible)
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'project_phase_assignments' 
ORDER BY ordinal_position;
