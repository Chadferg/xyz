-- Create projects table (basic version)
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'active',
    start_date DATE,
    end_date DATE,
    organisation_id UUID,
    company_id UUID,
    project_code VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert sample projects
INSERT INTO projects (name, description, status, project_code, organisation_id) VALUES
('Simandou Iron Ore Project', 'Large-scale iron ore mining project in Guinea', 'active', 'SIM-001', '90cd635a-380f-4586-a3b7-a09103b6df94'),
('Alpha1 Infrastructure Development', 'Infrastructure development for Alpha1 site', 'active', 'ALPHA1-001', '90cd635a-380f-4586-a3b7-a09103b6df94'),
('Port Development Project', 'Development of port facilities for ore export', 'planning', 'PORT-001', '90cd635a-380f-4586-a3b7-a09103b6df94'),
('Railway Construction Project', 'Construction of railway line for ore transport', 'planning', 'RAIL-001', '90cd635a-380f-4586-a3b7-a09103b6df94');
