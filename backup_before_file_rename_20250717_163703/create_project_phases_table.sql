-- Create project_phases table
CREATE TABLE IF NOT EXISTS project_phases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    phase_code VARCHAR(50),
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_project_phases_name ON project_phases(name);
CREATE INDEX IF NOT EXISTS idx_project_phases_phase_code ON project_phases(phase_code);
CREATE INDEX IF NOT EXISTS idx_project_phases_sort_order ON project_phases(sort_order);
CREATE INDEX IF NOT EXISTS idx_project_phases_is_active ON project_phases(is_active);

-- Add unique constraint on phase_code
CREATE UNIQUE INDEX IF NOT EXISTS idx_project_phases_unique_code 
ON project_phases(phase_code) 
WHERE phase_code IS NOT NULL;

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_project_phases_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_project_phases_updated_at
    BEFORE UPDATE ON project_phases
    FOR EACH ROW
    EXECUTE FUNCTION update_project_phases_updated_at();

-- Insert standard project phases
INSERT INTO project_phases (name, description, phase_code, sort_order, is_active) VALUES
('Feasibility Study', 'Initial project feasibility and viability assessment', 'FEASIBILITY', 10, true),
('Pre-FEED', 'Pre-Front End Engineering Design phase', 'PRE-FEED', 20, true),
('FEED', 'Front End Engineering Design phase', 'FEED', 30, true),
('Detailed Design', 'Detailed engineering and design phase', 'DETAILED-DESIGN', 40, true),
('Procurement', 'Equipment and materials procurement phase', 'PROCUREMENT', 50, true),
('Construction', 'Construction and installation phase', 'CONSTRUCTION', 60, true),
('Pre-Commissioning', 'Pre-commissioning and testing phase', 'PRE-COMMISSIONING', 70, true),
('Commissioning', 'Commissioning and startup phase', 'COMMISSIONING', 80, true),
('Operations', 'Operational phase', 'OPERATIONS', 90, true),
('Maintenance', 'Maintenance and support phase', 'MAINTENANCE', 100, true),
('Decommissioning', 'End-of-life decommissioning phase', 'DECOMMISSIONING', 110, true),
('Planning', 'General planning phase', 'PLANNING', 5, true),
('Design', 'General design phase', 'DESIGN', 35, true),
('Implementation', 'General implementation phase', 'IMPLEMENTATION', 65, true),
('Closure', 'Project closure phase', 'CLOSURE', 120, true);

-- Add comments for documentation
COMMENT ON TABLE project_phases IS 'Standard project phases used across all projects';
COMMENT ON COLUMN project_phases.id IS 'Unique identifier for the project phase';
COMMENT ON COLUMN project_phases.name IS 'Human-readable name of the project phase';
COMMENT ON COLUMN project_phases.description IS 'Detailed description of the project phase';
COMMENT ON COLUMN project_phases.phase_code IS 'Unique code for the project phase';
COMMENT ON COLUMN project_phases.sort_order IS 'Order in which phases should be displayed/executed';
COMMENT ON COLUMN project_phases.is_active IS 'Whether this phase is currently active/available for use';
