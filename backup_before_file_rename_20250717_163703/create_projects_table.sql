-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'active',
    start_date DATE,
    end_date DATE,
    organisation_id UUID REFERENCES organisations(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    project_code VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_projects_organisation_id ON projects(organisation_id);
CREATE INDEX IF NOT EXISTS idx_projects_company_id ON projects(company_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_name ON projects(name);
CREATE INDEX IF NOT EXISTS idx_projects_project_code ON projects(project_code);

-- Add unique constraint on project_code within organisation
CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_unique_code_org 
ON projects(project_code, organisation_id) 
WHERE project_code IS NOT NULL;

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_projects_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_projects_updated_at
    BEFORE UPDATE ON projects
    FOR EACH ROW
    EXECUTE FUNCTION update_projects_updated_at();

-- Insert sample projects
INSERT INTO projects (name, description, status, project_code, organisation_id, company_id) VALUES
('Simandou Iron Ore Project', 'Large-scale iron ore mining project in Guinea', 'active', 'SIM-001', 
 (SELECT id FROM organisations WHERE name = 'Organisations - EPCM' LIMIT 1),
 (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)),
('Alpha1 Infrastructure Development', 'Infrastructure development for Alpha1 site', 'active', 'ALPHA1-001',
 (SELECT id FROM organisations WHERE name = 'Organisations - EPCM' LIMIT 1),
 (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)),
('Port Development Project', 'Development of port facilities for ore export', 'planning', 'PORT-001',
 (SELECT id FROM organisations WHERE name = 'Organisations - EPCM' LIMIT 1),
 (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)),
('Railway Construction Project', 'Construction of railway line for ore transport', 'planning', 'RAIL-001',
 (SELECT id FROM organisations WHERE name = 'Organisations - EPCM' LIMIT 1),
 (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1));

-- Add comments for documentation
COMMENT ON TABLE projects IS 'Projects managed by the organization';
COMMENT ON COLUMN projects.id IS 'Unique identifier for the project';
COMMENT ON COLUMN projects.name IS 'Project name';
COMMENT ON COLUMN projects.description IS 'Detailed project description';
COMMENT ON COLUMN projects.status IS 'Project status (active, planning, on-hold, completed, cancelled)';
COMMENT ON COLUMN projects.project_code IS 'Unique project code within organization';
COMMENT ON COLUMN projects.organisation_id IS 'Reference to the organisation managing the project';
COMMENT ON COLUMN projects.company_id IS 'Reference to the company associated with the project';
