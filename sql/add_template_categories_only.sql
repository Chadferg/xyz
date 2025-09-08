-- Add template categories only (runs after table setup)
-- This script only adds the comprehensive categories to existing tables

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

-- Verify that the expected number of categories were inserted
SELECT COUNT(*) as total_categories FROM template_categories;
