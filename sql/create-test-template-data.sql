-- Create comprehensive test data for template creation page
-- Run this in Supabase SQL Editor to populate test data

-- First, ensure we have the template_categories table with proper data
INSERT INTO template_categories (id, name, description, count, category_type) VALUES
-- Core Governance Categories
('contracts', 'Contracts', 'Contract agreement templates with approval workflows', 0, 'governance'),
('policies', 'Policies', 'Governance policy document templates', 0, 'governance'),
('approvals', 'Approval Matrices', 'Dynamic approval matrix templates', 0, 'governance'),
('reports', 'Reports', 'Governance reporting templates', 0, 'governance'),
('compliance', 'Compliance Documents', 'Regulatory compliance templates', 0, 'governance'),
('safety', 'Safety Documents', 'Health and safety templates', 0, 'governance'),
('quality', 'Quality Assurance', 'Quality control and assurance templates', 0, 'governance'),
('legal', 'Legal Documents', 'Legal and regulatory templates', 0, 'governance'),

-- Engineering Discipline Categories
('civil', 'Civil Engineering', 'Civil and structural engineering templates', 0, 'engineering'),
('mechanical', 'Mechanical Engineering', 'Mechanical systems and equipment templates', 0, 'engineering'),
('electrical', 'Electrical Engineering', 'Electrical systems and power templates', 0, 'engineering'),
('process', 'Process Engineering', 'Process and chemical engineering templates', 0, 'engineering'),
('architectural', 'Architectural', 'Architectural design and planning templates', 0, 'engineering'),

-- Operational Categories
('procedures', 'Procedures', 'Standard operating procedures', 0, 'operational'),
('forms', 'Forms', 'Data collection and request forms', 0, 'operational'),
('guidelines', 'Guidelines', 'Best practice and procedural guidelines', 0, 'operational'),
('checklists', 'Checklists', 'Inspection and compliance checklists', 0, 'operational'),
('handbooks', 'Handbooks', 'Comprehensive reference manuals', 0, 'operational'),

-- Management Categories
('risk', 'Risk Management', 'Risk assessment and management templates', 0, 'management'),
('audit', 'Audit Documents', 'Internal audit and review templates', 0, 'management'),
('performance', 'Performance Documents', 'Performance monitoring and reporting', 0, 'management'),
('training', 'Training Materials', 'Training programs and documentation', 0, 'training'),

-- Industry-Specific Categories
('construction', 'Construction', 'Construction-specific templates and procedures', 0, 'industry'),
('procurement', 'Procurement', 'Procurement and vendor management templates', 0, 'industry'),
('environmental', 'Environmental', 'Environmental protection and compliance', 0, 'industry'),
('hr', 'Human Resources', 'HR policies and employee-related templates', 0, 'hr'),
('finance', 'Finance', 'Financial documents and reporting templates', 0, 'finance')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    category_type = EXCLUDED.category_type;

-- Create sample governance document templates (at least 1 per category)
INSERT INTO governance_document_templates (
    name, 
    description, 
    category, 
    template_type, 
    content, 
    fields, 
    settings, 
    status, 
    usage_count,
    organization_id,
    created_by
) VALUES
-- Core Governance Templates
('Project Initiation Document', 'Sample contract template for project initiation', 'contracts', 'document', '<div><h2>Project Initiation Document</h2><p>Template for initiating new projects</p></div>', '[{"name": "Project Title", "type": "text", "required": true}, {"name": "Project Manager", "type": "text", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 15, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Safety Policy Manual', 'Comprehensive safety policy guidelines', 'policies', 'policy', '<div><h2>Safety Policy Manual</h2><p>Safety policies and procedures</p></div>', '[{"name": "Policy Title", "type": "text", "required": true}, {"name": "Effective Date", "type": "date", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 8, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Purchase Order Approval Matrix', 'Approval workflow for purchase orders', 'approvals', 'matrix', '<div><h2>Purchase Order Approval Matrix</h2><p>Approval requirements by amount</p></div>', '[{"name": "Amount Range", "type": "text", "required": true}, {"name": "Approver", "type": "text", "required": true}]', '{"allow_comments": false, "require_approval": false}', 'active', 12, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Weekly Progress Report', 'Standard weekly project progress reporting', 'reports', 'document', '<div><h2>Weekly Progress Report</h2><p>Weekly project status updates</p></div>', '[{"name": "Week Ending", "type": "date", "required": true}, {"name": "Progress Summary", "type": "textarea", "required": true}]', '{"allow_comments": true, "require_approval": false}', 'active', 25, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Environmental Compliance Checklist', 'Environmental regulation compliance verification', 'compliance', 'document', '<div><h2>Environmental Compliance Checklist</h2><p>Environmental regulation checklist</p></div>', '[{"name": "Regulation", "type": "text", "required": true}, {"name": "Compliant", "type": "checkbox", "required": true}]', '{"allow_comments": false, "require_approval": false}', 'active', 6, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Health & Safety Inspection Form', 'Site safety inspection documentation', 'safety', 'form', '<div><h2>Health & Safety Inspection Form</h2><p>Safety inspection checklists</p></div>', '[{"name": "Inspection Date", "type": "date", "required": true}, {"name": "Inspector", "type": "text", "required": true}]', '{"allow_comments": true, "require_approval": false}', 'active', 18, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Quality Control Checklist', 'Quality assurance verification forms', 'quality', 'checklists', '<div><h2>Quality Control Checklist</h2><p>Quality control verification</p></div>', '[{"name": "Quality Standard", "type": "text", "required": true}, {"name": "Met", "type": "checkbox", "required": true}]', '{"allow_comments": false, "require_approval": false}', 'active', 9, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Legal Compliance Review', 'Legal requirement compliance assessment', 'legal', 'document', '<div><h2>Legal Compliance Review</h2><p>Legal compliance documentation</p></div>', '[{"name": "Law/Regulation", "type": "text", "required": true}, {"name": "Compliant", "type": "checkbox", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 7, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),

-- Engineering Discipline Templates
('Structural Design Standards', 'Civil engineering design specifications', 'civil', 'policies', '<div><h2>Structural Design Standards</h2><p>Structural engineering standards</p></div>', '[{"name": "Standard Name", "type": "text", "required": true}, {"name": "Version", "type": "text", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 5, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Mechanical Equipment Specs', 'Mechanical equipment specifications', 'mechanical', 'document', '<div><h2>Mechanical Equipment Specs</h2><p>Equipment specifications and requirements</p></div>', '[{"name": "Equipment Name", "type": "text", "required": true}, {"name": "Specifications", "type": "textarea", "required": true}]', '{"allow_comments": false, "require_approval": false}', 'active', 8, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Electrical Installation Guide', 'Electrical system installation procedures', 'electrical', 'guidelines', '<div><h2>Electrical Installation Guide</h2><p>Electrical installation procedures</p></div>', '[{"name": "System", "type": "text", "required": true}, {"name": "Installation Steps", "type": "textarea", "required": true}]', '{"allow_comments": true, "require_approval": false}', 'active', 12, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Process Flow Diagram Template', 'Standard process flow diagram format', 'process', 'document', '<div><h2>Process Flow Diagram Template</h2><p>Process flow diagram templates</p></div>', '[{"name": "Process Name", "type": "text", "required": true}, {"name": "Flow Steps", "type": "textarea", "required": true}]', '{"allow_comments": false, "require_approval": false}', 'active', 4, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Architectural Drawing Standards', 'Architectural design standards and guidelines', 'architectural', 'policies', '<div><h2>Architectural Drawing Standards</h2><p>Architectural design standards</p></div>', '[{"name": "Standard", "type": "text", "required": true}, {"name": "Requirements", "type": "textarea", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 3, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),

-- Operational Templates
('Standard Operating Procedure', 'General standard operating procedures', 'procedures', 'document', '<div><h2>Standard Operating Procedure</h2><p>Standard operating procedures</p></div>', '[{"name": "Procedure Name", "type": "text", "required": true}, {"name": "Steps", "type": "textarea", "required": true}]', '{"allow_comments": true, "require_approval": false}', 'active', 20, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Resource Request Form', 'Standard resource allocation request form', 'forms', 'form', '<div><h2>Resource Request Form</h2><p>Resource request documentation</p></div>', '[{"name": "Resource Type", "type": "text", "required": true}, {"name": "Quantity", "type": "number", "required": true}]', '{"allow_comments": false, "require_approval": true}', 'active', 15, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Best Practices Guide', 'Industry best practices documentation', 'guidelines', 'document', '<div><h2>Best Practices Guide</h2><p>Industry best practices</p></div>', '[{"name": "Practice Area", "type": "text", "required": true}, {"name": "Guidelines", "type": "textarea", "required": true}]', '{"allow_comments": true, "require_approval": false}', 'active', 10, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Site Inspection Checklist', 'Comprehensive site inspection checklist', 'checklists', 'checklists', '<div><h2>Site Inspection Checklist</h2><p>Site inspection verification</p></div>', '[{"name": "Inspection Area", "type": "text", "required": true}, {"name": "Items Checked", "type": "textarea", "required": true}]', '{"allow_comments": false, "require_approval": false}', 'active', 14, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Operations Manual', 'Comprehensive operations reference manual', 'handbooks', 'document', '<div><h2>Operations Manual</h2><p>Operations reference documentation</p></div>', '[{"name": "Section", "type": "text", "required": true}, {"name": "Content", "type": "textarea", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 6, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),

-- Management Templates
('Risk Assessment Matrix', 'Project risk identification and mitigation', 'risk', 'matrix', '<div><h2>Risk Assessment Matrix</h2><p>Risk assessment and mitigation</p></div>', '[{"name": "Risk", "type": "text", "required": true}, {"name": "Probability", "type": "text", "required": true}, {"name": "Impact", "type": "text", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 9, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Internal Audit Report', 'Standard internal audit reporting format', 'audit', 'reports', '<div><h2>Internal Audit Report</h2><p>Internal audit findings</p></div>', '[{"name": "Audit Area", "type": "text", "required": true}, {"name": "Findings", "type": "textarea", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 7, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Performance Dashboard', 'Project performance tracking dashboard', 'performance', 'reports', '<div><h2>Performance Dashboard</h2><p>Performance metrics tracking</p></div>', '[{"name": "Metric", "type": "text", "required": true}, {"name": "Target", "type": "text", "required": true}, {"name": "Actual", "type": "text", "required": true}]', '{"allow_comments": false, "require_approval": false}', 'active', 11, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Training Completion Certificate', 'Employee training completion documentation', 'training', 'document', '<div><h2>Training Completion Certificate</h2><p>Training completion records</p></div>', '[{"name": "Training Course", "type": "text", "required": true}, {"name": "Employee", "type": "text", "required": true}, {"name": "Completion Date", "type": "date", "required": true}]', '{"allow_comments": false, "require_approval": false}', 'active', 22, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),

-- Industry-Specific Templates
('Construction Schedule Template', 'Standard construction project scheduling', 'construction', 'document', '<div><h2>Construction Schedule Template</h2><p>Construction project scheduling</p></div>', '[{"name": "Activity", "type": "text", "required": true}, {"name": "Start Date", "type": "date", "required": true}, {"name": "End Date", "type": "date", "required": true}]', '{"allow_comments": true, "require_approval": false}', 'active', 13, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Vendor Evaluation Form', 'Supplier and vendor evaluation criteria', 'procurement', 'form', '<div><h2>Vendor Evaluation Form</h2><p>Vendor evaluation and selection</p></div>', '[{"name": "Vendor Name", "type": "text", "required": true}, {"name": "Evaluation Criteria", "type": "textarea", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 8, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Environmental Impact Assessment', 'Environmental impact evaluation report', 'environmental', 'document', '<div><h2>Environmental Impact Assessment</h2><p>Environmental impact evaluation</p></div>', '[{"name": "Impact Area", "type": "text", "required": true}, {"name": "Assessment", "type": "textarea", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 5, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Employee Handbook', 'Comprehensive employee policies and procedures', 'hr', 'document', '<div><h2>Employee Handbook</h2><p>Employee policies and procedures</p></div>', '[{"name": "Policy Section", "type": "text", "required": true}, {"name": "Content", "type": "textarea", "required": true}]', '{"allow_comments": true, "require_approval": true}', 'active', 9, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001'),
('Budget Tracking Sheet', 'Financial budget monitoring and tracking', 'finance', 'document', '<div><h2>Budget Tracking Sheet</h2><p>Financial budget tracking</p></div>', '[{"name": "Budget Category", "type": "text", "required": true}, {"name": "Allocated", "type": "number", "required": true}, {"name": "Spent", "type": "number", "required": true}]', '{"allow_comments": false, "require_approval": false}', 'active', 16, '90cd635a-380f-4586-a3b7-a09103b6df94', 'test-user-001')
ON CONFLICT DO NOTHING;

-- Update category counts based on actual template counts
UPDATE template_categories 
SET count = (
    SELECT COUNT(*) 
    FROM governance_document_templates 
    WHERE governance_document_templates.category = template_categories.id
);

-- Verify the data was inserted
SELECT COUNT(*) as total_templates FROM governance_document_templates;
SELECT category, COUNT(*) as category_count FROM governance_document_templates GROUP BY category ORDER BY category;
SELECT COUNT(*) as total_categories FROM template_categories WHERE count > 0;
