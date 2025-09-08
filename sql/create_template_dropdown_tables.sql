-- Create disciplines and template_categories tables for dropdowns
-- Run this in Supabase to populate the Template Creation page dropdowns

-- Note: Assume disciplines table is already created by the path generation script
-- The disciplines table should already exist with sample data from:
-- sql/create-missing-path-generation-tables.sql

-- NOTE: The disciplines table already exists with your preferred structure
-- We'll just ensure the policies exist for the template creation page

-- Enable RLS and create policies
ALTER TABLE disciplines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow read access to disciplines" ON disciplines FOR SELECT USING (true);
GRANT SELECT ON disciplines TO authenticated, anon;
-- Note: We can't create index on 'code' column as it doesn't exist in your disciplines table

-- Create template_categories table
CREATE TABLE IF NOT EXISTS template_categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    count INTEGER DEFAULT 0,
    category_type VARCHAR(50) DEFAULT 'governance',
    parent_category_id VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (parent_category_id) REFERENCES template_categories(id) ON DELETE SET NULL
);

-- Insert comprehensive categories data for governance templates
INSERT INTO template_categories (id, name, description, count, category_type) VALUES
-- Core Governance Categories
('contracts', 'Contracts', 'Contract agreement templates with approval workflows', 15, 'governance'),
('policies', 'Policies', 'Governance policy document templates', 8, 'governance'),
('approvals', 'Approval Matrices', 'Dynamic approval matrix templates', 12, 'governance'),
('reports', 'Reports', 'Governance reporting templates', 6, 'governance'),
('compliance', 'Compliance Documents', 'Regulatory compliance templates', 10, 'governance'),
('safety', 'Safety Documents', 'Health and safety templates', 5, 'governance'),
('quality', 'Quality Assurance', 'Quality control and assurance templates', 7, 'governance'),
('legal', 'Legal Documents', 'Legal and regulatory templates', 9, 'governance'),

-- Engineering Discipline Categories
('civil', 'Civil Engineering', 'Civil and structural engineering templates', 8, 'engineering'),
('mechanical', 'Mechanical Engineering', 'Mechanical systems and equipment templates', 6, 'engineering'),
('electrical', 'Electrical Engineering', 'Electrical systems and power templates', 10, 'engineering'),
('process', 'Process Engineering', 'Process and chemical engineering templates', 4, 'engineering'),
('architectural', 'Architectural', 'Architectural design and planning templates', 3, 'engineering'),

-- Operational Categories
('procedures', 'Procedures', 'Standard operating procedures', 12, 'operational'),
('forms', 'Forms', 'Data collection and request forms', 15, 'operational'),
('guidelines', 'Guidelines', 'Best practice and procedural guidelines', 8, 'operational'),
('checklists', 'Checklists', 'Inspection and compliance checklists', 9, 'operational'),
('handbooks', 'Handbooks', 'Comprehensive reference manuals', 4, 'operational'),

-- Management Categories
('risk', 'Risk Management', 'Risk assessment and management templates', 6, 'management'),
('audit', 'Audit Documents', 'Internal audit and review templates', 5, 'management'),
('performance', 'Performance Documents', 'Performance monitoring and reporting', 7, 'management'),
('training', 'Training Materials', 'Training programs and documentation', 8, 'training'),

-- Industry-Specific Categories
('construction', 'Construction', 'Construction-specific templates and procedures', 11, 'industry'),
('procurement', 'Procurement', 'Procurement and vendor management templates', 9, 'industry'),
('environmental', 'Environmental', 'Environmental protection and compliance', 6, 'industry'),
('hr', 'Human Resources', 'HR policies and employee-related templates', 7, 'hr'),
('finance', 'Finance', 'Financial documents and reporting templates', 5, 'finance')
ON CONFLICT (id) DO NOTHING;

-- Enable RLS and create policies for categories
ALTER TABLE template_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY template_categories_policy ON template_categories FOR ALL USING (auth.uid() IS NOT NULL);
GRANT SELECT, INSERT, UPDATE, DELETE ON template_categories TO authenticated;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_template_categories_type ON template_categories(category_type);
CREATE INDEX IF NOT EXISTS idx_template_categories_active ON template_categories(is_active);
