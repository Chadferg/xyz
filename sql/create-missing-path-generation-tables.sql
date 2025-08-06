-- Create missing tables for path generation functionality
-- These tables are referenced by the path generation page

-- Create project_phases table (for project-stage component)
CREATE TABLE IF NOT EXISTS project_phases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    stage VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create disciplines table (for discipline-name component)
CREATE TABLE IF NOT EXISTS disciplines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(10) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure companies table exists with proper structure
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(10),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure organisations table exists with proper structure
CREATE TABLE IF NOT EXISTS organisations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(10),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure projects table exists with proper structure
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    number VARCHAR(50),
    description TEXT,
    company_id UUID REFERENCES companies(id),
    organisation_id UUID REFERENCES organisations(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert sample data for project phases
INSERT INTO project_phases (name, stage, description) VALUES
('Feasibility Study', 'FS', 'Initial project feasibility assessment'),
('Pre-FEED', 'PF', 'Pre-Front End Engineering Design'),
('FEED', 'FE', 'Front End Engineering Design'),
('Detailed Design', 'DD', 'Detailed engineering design phase'),
('Construction', 'CO', 'Construction phase'),
('Commissioning', 'CM', 'Commissioning and startup'),
('Operations', 'OP', 'Operational phase')
ON CONFLICT DO NOTHING;

-- Insert sample data for disciplines
INSERT INTO disciplines (name, code, description) VALUES
('Civil Engineering', '00850', 'Civil and structural engineering'),
('Mechanical Engineering', '00870', 'Mechanical systems and equipment'),
('Electrical Engineering', '00860', 'Electrical systems and power'),
('Chemical Engineering', '00835', 'Process and chemical engineering'),
('Architectural', '00825', 'Architectural design and planning'),
('Document Control', '00900', 'Document management and control'),
('Contracts Post Award', '00435', 'Post-award contract management'),
('Information Technology', '02050', 'IT systems and infrastructure'),
('Quality Assurance', '02200', 'Quality assurance and control'),
('Safety', '02400', 'Health, safety and environmental')
ON CONFLICT (code) DO NOTHING;

-- Insert sample data for companies
INSERT INTO companies (name, code, description) VALUES
('Simandou Iron Ore Project', 'SIM', 'Main project company'),
('Rio Tinto', 'RT', 'Mining company'),
('Chalco Iron Ore Holdings', 'CIO', 'Chinese partner'),
('Winning Consortium Simandou', 'WCS', 'Joint venture partner')
ON CONFLICT DO NOTHING;

-- Insert sample data for organisations
INSERT INTO organisations (name, code, description) VALUES
('Engineering', 'ENG', 'Engineering department'),
('Construction', 'CON', 'Construction department'),
('Operations', 'OPS', 'Operations department'),
('Commercial', 'COM', 'Commercial department'),
('Legal', 'LEG', 'Legal department'),
('Finance', 'FIN', 'Finance department'),
('HSE', 'HSE', 'Health, Safety & Environment'),
('IT', 'IT', 'Information Technology'),
('HR', 'HR', 'Human Resources'),
('Procurement', 'PRO', 'Procurement department')
ON CONFLICT DO NOTHING;

-- Insert sample projects
INSERT INTO projects (name, number, description, company_id, organisation_id) VALUES
('Simandou Blocks 3&4 Development', 'SIM-001', 'Main iron ore development project', 
 (SELECT id FROM companies WHERE code = 'SIM' LIMIT 1),
 (SELECT id FROM organisations WHERE code = 'ENG' LIMIT 1)),
('Infrastructure Development', 'SIM-002', 'Supporting infrastructure project',
 (SELECT id FROM companies WHERE code = 'SIM' LIMIT 1),
 (SELECT id FROM organisations WHERE code = 'CON' LIMIT 1)),
('Port Facilities', 'SIM-003', 'Port and marine facilities',
 (SELECT id FROM companies WHERE code = 'SIM' LIMIT 1),
 (SELECT id FROM organisations WHERE code = 'ENG' LIMIT 1))
ON CONFLICT DO NOTHING;

-- Enable RLS on all tables
ALTER TABLE project_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE disciplines ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Create policies to allow read access
CREATE POLICY "Allow read access to project_phases" ON project_phases FOR SELECT USING (true);
CREATE POLICY "Allow read access to disciplines" ON disciplines FOR SELECT USING (true);
CREATE POLICY "Allow read access to companies" ON companies FOR SELECT USING (true);
CREATE POLICY "Allow read access to organisations" ON organisations FOR SELECT USING (true);
CREATE POLICY "Allow read access to projects" ON projects FOR SELECT USING (true);

-- Grant permissions
GRANT SELECT ON project_phases TO authenticated, anon;
GRANT SELECT ON disciplines TO authenticated, anon;
GRANT SELECT ON companies TO authenticated, anon;
GRANT SELECT ON organisations TO authenticated, anon;
GRANT SELECT ON projects TO authenticated, anon;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_project_phases_stage ON project_phases(stage);
CREATE INDEX IF NOT EXISTS idx_disciplines_code ON disciplines(code);
CREATE INDEX IF NOT EXISTS idx_companies_code ON companies(code);
CREATE INDEX IF NOT EXISTS idx_organisations_code ON organisations(code);
CREATE INDEX IF NOT EXISTS idx_projects_number ON projects(number);
CREATE INDEX IF NOT EXISTS idx_projects_company ON projects(company_id);
CREATE INDEX IF NOT EXISTS idx_projects_organisation ON projects(organisation_id);
