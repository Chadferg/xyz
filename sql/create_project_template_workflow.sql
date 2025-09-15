-- Project Template Workflow Database Schema
-- Supports the workflow: Governance → Template Creation → Project Customization → Document Control Deployment

-- FORCE Column Fix: Execute directly (no DO block, no exceptions)
DO $$
BEGIN
    -- Force add status column
    EXECUTE 'ALTER TABLE form_templates ADD COLUMN IF NOT EXISTS status TEXT DEFAULT ''draft''';
    RAISE NOTICE 'STATUS COLUMN: Added or already exists';

    -- Force add is_active column
    EXECUTE 'ALTER TABLE form_templates ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true';
    RAISE NOTICE 'IS_ACTIVE COLUMN: Added or already exists';
END $$;

-- IMMEDIATE VERIFICATION: This will fail if columns don't exist
SELECT 'COLUMN VERIFICATION: Running test query...' as status_message;
SELECT COUNT(*) FROM form_templates WHERE status IS NOT NULL OR status IS NULL;

-- Create projects table if it doesn't exist
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    number TEXT,
    description TEXT,
    site_location TEXT,
    delivery_date DATE,
    start_date DATE,
    completion_date DATE,
    cost_center TEXT,
    budget_code TEXT,
    status TEXT DEFAULT 'active', -- active, completed, cancelled
    organization_id UUID NOT NULL, -- References organizations table
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for projects table
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_organization ON projects(organization_id);

-- Table 1: project_templates - Links templates to specific projects with customizations
CREATE TABLE IF NOT EXISTS project_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES form_templates(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    project_name TEXT NOT NULL,
    project_number TEXT,
    customized_content JSONB, -- Stores project-specific customizations
    customization_rules JSONB, -- Rules for what can be customized
    status TEXT DEFAULT 'draft', -- draft, customized, deployed, active, archived
    deployed_to_doc_control BOOLEAN DEFAULT false,
    deployed_at TIMESTAMP WITH TIME ZONE,
    deployed_by UUID REFERENCES contributors(id),
    created_by UUID REFERENCES contributors(id),
    updated_by UUID REFERENCES contributors(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    CONSTRAINT project_templates_unique_project_template UNIQUE (project_id, template_id)
);

-- Indexes for project_templates table
CREATE INDEX IF NOT EXISTS idx_project_templates_status ON project_templates(status);
CREATE INDEX IF NOT EXISTS idx_project_templates_project_id ON project_templates(project_id);
CREATE INDEX IF NOT EXISTS idx_project_templates_template_id ON project_templates(template_id);
CREATE INDEX IF NOT EXISTS idx_project_templates_deployed ON project_templates(deployed_to_doc_control);
CREATE INDEX IF NOT EXISTS idx_project_templates_created_at ON project_templates(created_at DESC);

-- Table 2: template_customization_rules - Defines what can be customized per template type
CREATE TABLE IF NOT EXISTS template_customization_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_category TEXT NOT NULL, -- purchase_order, work_order, service_order, etc.
    customization_type TEXT NOT NULL, -- header, content, signatures, terms, etc.
    field_name TEXT NOT NULL,
    field_type TEXT NOT NULL, -- text, date, number, boolean, select, textarea
    is_required BOOLEAN DEFAULT false,
    validation_rules JSONB, -- regex, min/max values, options for select, etc.
    auto_populate_from TEXT, -- project.property, user.property, system.date, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    CONSTRAINT template_customization_rules_unique_field UNIQUE (template_category, customization_type, field_name)
);

-- Indexes for template_customization_rules table
CREATE INDEX IF NOT EXISTS idx_template_customization_rules_category ON template_customization_rules(template_category);
CREATE INDEX IF NOT EXISTS idx_template_customization_rules_type ON template_customization_rules(customization_type);

-- Table 3: template_deployments - Tracks deployment history and status
CREATE TABLE IF NOT EXISTS template_deployments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_template_id UUID NOT NULL REFERENCES project_templates(id) ON DELETE CASCADE,
    deployment_type TEXT NOT NULL, -- to_doc_control, to_project, rollback, etc.
    source_system TEXT NOT NULL DEFAULT '01300', -- governance system
    target_system TEXT NOT NULL DEFAULT '00900', -- document control system
    source_record_id UUID, -- Reference to record in governance system
    target_record_id UUID, -- Reference to record created in target system
    deployment_metadata JSONB, -- Additional deployment information
    status TEXT DEFAULT 'pending', -- pending, processing, completed, failed
    error_message TEXT, -- Error details if deployment failed
    executed_by UUID REFERENCES contributors(id),
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    CONSTRAINT template_deployments_source_target_record UNIQUE (source_record_id, target_record_id)
);

-- Indexes for template_deployments table
CREATE INDEX IF NOT EXISTS idx_template_deployments_project_template_id ON template_deployments(project_template_id);
CREATE INDEX IF NOT EXISTS idx_template_deployments_status ON template_deployments(status);
CREATE INDEX IF NOT EXISTS idx_template_deployments_executed_at ON template_deployments(executed_at DESC);
CREATE INDEX IF NOT EXISTS idx_template_deployments_target_system ON template_deployments(target_system);

-- Table 4: agent_template_integrations - Links HTML templates to AI agents for auto-completion
CREATE TABLE IF NOT EXISTS agent_template_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID REFERENCES form_templates(id) ON DELETE CASCADE,
    agent_id UUID REFERENCES agents_tracking(id) ON DELETE CASCADE,
    integration_type TEXT NOT NULL, -- auto_fill, validation, suggestions, etc.
    trigger_fields JSONB, -- Which template fields trigger agent actions
    agent_actions JSONB, -- What the agent should do based on field values
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 1, -- Execution order for multiple agents
    error_handling TEXT DEFAULT 'ignore', -- ignore, stop, retry
    created_by UUID REFERENCES contributors(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    CONSTRAINT agent_template_integrations_unique_template_agent UNIQUE (template_id, agent_id, integration_type)
);

-- Indexes for agent_template_integrations table
CREATE INDEX IF NOT EXISTS idx_agent_template_integrations_template_id ON agent_template_integrations(template_id);
CREATE INDEX IF NOT EXISTS idx_agent_template_integrations_agent_id ON agent_template_integrations(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_template_integrations_active ON agent_template_integrations(is_active);
CREATE INDEX IF NOT EXISTS idx_agent_template_integrations_priority ON agent_template_integrations(priority);

-- Table 5: template_field_mappings - Maps HTML elements to data sources
CREATE TABLE IF NOT EXISTS template_field_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_template_id UUID REFERENCES project_templates(id) ON DELETE CASCADE,
    html_element_id TEXT NOT NULL, -- HTML element identifier
    template_field_name TEXT NOT NULL, -- Field name in template structure
    data_source_type TEXT NOT NULL, -- user_input, database, agent, system, project_data
    data_source_path TEXT, -- Path to data source (e.g., projects.name, users.email)
    agent_id UUID REFERENCES agents_tracking(id), -- Associated agent if data_source_type = 'agent'
    transformation_rules JSONB, -- Data transformation rules
    validation_rules JSONB, -- Field validation rules
    is_required BOOLEAN DEFAULT false,
    default_value TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    CONSTRAINT template_field_mappings_unique_element UNIQUE (project_template_id, html_element_id)
);

-- Indexes for template_field_mappings table
CREATE INDEX IF NOT EXISTS idx_template_field_mappings_template_id ON template_field_mappings(project_template_id);
CREATE INDEX IF NOT EXISTS idx_template_field_mappings_agent_id ON template_field_mappings(agent_id);
CREATE INDEX IF NOT EXISTS idx_template_field_mappings_data_source ON template_field_mappings(data_source_type);

-- Insert default customization rules for procurement templates
-- Insert some basic approved templates into form_templates (for testing the workflow)
-- Note: This is OPTIONAL - you can add your own approved templates through the governance system
INSERT INTO form_templates (name, description, category, schema, organization_id, is_active)
SELECT
    'Purchase Order Template',
    'Standard procurement template for purchase orders',
    'procurement',
    '{
      "template_info": {
        "name": "Purchase Order Template",
        "type": "purchase_order",
        "description": "Standard procurement template"
      },
      "sections": [{"id": "header", "title": "Header Section"}, {"id": "terms", "title": "Terms"}]
    }'::jsonb,
    o.id,
    true
FROM organizations o
WHERE o.name ILIKE '%construct%' OR o.id = '00000000-0000-0000-0000-000000000001'
LIMIT 1
ON CONFLICT DO NOTHING;

-- Update any templates without status to have status='approved' (making them available for workflow)
UPDATE form_templates
SET status = 'approved'
WHERE status IS NULL OR status = 'draft'
AND is_active = true;

-- Insert default customization rules for procurement templates
-- Clear any bulk operations that might cause issues
-- (Note: The template status update has been moved to after view creation)
INSERT INTO template_customization_rules (template_category, customization_type, field_name, field_type, is_required, auto_populate_from, validation_rules) VALUES
-- Purchase Order Header Customizations
('purchase_order', 'header', 'project_name', 'text', true, 'project.name', '{"min_length": 2, "max_length": 100}'::jsonb),
('purchase_order', 'header', 'project_number', 'text', true, 'project.number', '{"pattern": "^[A-Z0-9-]+$", "max_length": 20}'::jsonb),
('purchase_order', 'header', 'contractor_name', 'text', true, 'user.organization', '{"min_length": 2}'::jsonb),
('purchase_order', 'header', 'contractor_address', 'textarea', true, 'user.organization_address', '{}'::jsonb),
('purchase_order', 'header', 'delivery_date', 'date', true, 'project.delivery_date', '{"future_date": true}'::jsonb),
('purchase_order', 'terms', 'payment_terms', 'textarea', true, 'system.standard_terms', '{"min_length": 50}'::jsonb),
('purchase_order', 'terms', 'warranty_period', 'select', true, null, '{"options": ["6 months", "12 months", "18 months", "24 months", "36 months"]}'::jsonb),
('purchase_order', 'terms', 'insurance_requirements', 'textarea', false, null, '{"min_length": 20}'::jsonb),
('purchase_order', 'terms', 'submittal_requirements', 'textarea', false, null, '{"min_length": 20}'::jsonb),
('purchase_order', 'terms', 'quality_requirements', 'textarea', false, null, '{"min_length": 20}'::jsonb),

-- Work Order Header Customizations
('work_order', 'header', 'site_location', 'text', true, 'project.site_location', '{"min_length": 5}'::jsonb),
('work_order', 'header', 'work_description', 'textarea', true, 'work_order.description', '{"min_length": 50, "max_length": 1000}'::jsonb),
('work_order', 'header', 'start_date', 'date', true, 'project.start_date', '{"future_date": false}'::jsonb),
('work_order', 'header', 'completion_date', 'date', true, 'project.completion_date', '{"after_start_date": true}'::jsonb),
('work_order', 'header', 'work_hours', 'number', false, 'work_order.estimated_hours', '{"min": 1, "max": 1000}'::jsonb),

-- Service Order Header Customizations
('service_order', 'header', 'service_provider', 'text', true, 'contractor.name', '{"min_length": 2}'::jsonb),
('service_order', 'header', 'service_category', 'select', true, null, '{"options": ["Engineering", "Consulting", "Training", "Maintenance", "Inspection"]}'::jsonb),
('service_order', 'header', 'service_level', 'select', true, null, '{"options": ["Basic", "Standard", "Premium", "Enterprise"]}'::jsonb),
('service_order', 'header', 'contract_period', 'number', true, null, '{"min": 1, "max": 60}'::jsonb), -- months

-- Signature Fields
('all_categories', 'signatures', 'authorized_signature', 'boolean', true, null, '{}'::jsonb),
('all_categories', 'signatures', 'project_manager_name', 'text', true, 'user.full_name', '{"min_length": 2}'::jsonb),
('all_categories', 'signatures', 'project_manager_position', 'text', true, 'user.position', '{"min_length": 3}'::jsonb),
('all_categories', 'signatures', 'approved_date', 'date', true, 'system.current_date', '{}'::jsonb),

-- Common Fields
('all_categories', 'header', 'department', 'select', true, 'user.department', '{"options": ["Procurement", "Engineering", "Construction", "Finance", "Legal", "HR"]}'::jsonb),
('all_categories', 'header', 'cost_center', 'text', true, 'project.cost_center', '{"pattern": "^[A-Z]{2}-[0-9]{4}$"}'::jsonb),
('all_categories', 'header', 'budget_reference', 'text', false, 'project.budget_code', '{"pattern": "^[A-Z]{3}[0-9]{6}$"}'::jsonb),
('all_categories', 'header', 'approval_required', 'boolean', true, 'system.threshold_check', '{}'::jsonb)
ON CONFLICT (template_category, customization_type, field_name) DO NOTHING;

-- Create views for easier querying
CREATE OR REPLACE VIEW deployed_project_templates AS
SELECT
    pt.*,
    ft.name as template_name,
    ft.category as template_category,
    td.target_record_id as doc_control_id,
    td.executed_at as deployment_date,
    c.full_name as deployed_by_name
FROM project_templates pt
JOIN form_templates ft ON pt.template_id = ft.id
LEFT JOIN template_deployments td ON pt.id = td.project_template_id AND td.status = 'completed'
LEFT JOIN contributors c ON td.executed_by = c.id
WHERE pt.deployed_to_doc_control = true;

CREATE OR REPLACE VIEW template_agent_links AS
SELECT
    ft.name as template_name,
    at.agent_name,
    ati.integration_type,
    ati.trigger_fields,
    ati.agent_actions,
    ati.priority,
    at.page_prefix as page,
    ati.is_active
FROM agent_template_integrations ati
JOIN form_templates ft ON ati.template_id = ft.id
JOIN agents_tracking at ON ati.agent_id = at.id
WHERE ati.is_active = true
ORDER BY ati.priority ASC;

-- Function to validate customization rules
CREATE OR REPLACE FUNCTION validate_template_customization(
    p_template_category TEXT,
    p_customization_data JSONB
) RETURNS TABLE(
    field_name TEXT,
    is_valid BOOLEAN,
    error_message TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        cr.field_name,
        CASE
            WHEN cr.is_required AND (p_customization_data->>cr.field_name IS NULL OR p_customization_data->>cr.field_name = '') THEN false
            WHEN cr.field_type = 'date' AND NOT (p_customization_data->>cr.field_name ~ '^\d{4}-\d{2}-\d{2}$') THEN false
            WHEN cr.field_type = 'number' AND NOT (p_customization_data->>cr.field_name ~ '^\d+(\.\d+)?$') THEN false
            ELSE true
        END as is_valid,
        CASE
            WHEN cr.is_required AND (p_customization_data->>cr.field_name IS NULL OR p_customization_data->>cr.field_name = '') THEN 'Required field is missing or empty'
            WHEN cr.field_type = 'date' AND NOT (p_customization_data->>cr.field_name ~ '^\d{4}-\d{2}-\d{2}$') THEN 'Invalid date format (expected YYYY-MM-DD)'
            WHEN cr.field_type = 'number' AND NOT (p_customization_data->>cr.field_name ~ '^\d+(\.\d+)?$') THEN 'Invalid number format'
            ELSE NULL
        END as error_message
    FROM template_customization_rules cr
    WHERE cr.template_category = p_template_category
       OR cr.template_category = 'all_categories';
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to auto-populate template fields based on rules
CREATE OR REPLACE FUNCTION auto_populate_template_fields(
    p_template_category TEXT,
    p_project_data JSONB,
    p_user_data JSONB
) RETURNS TABLE(
    field_name TEXT,
    field_value TEXT,
    populated_from TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        cr.field_name,
        CASE
            WHEN cr.auto_populate_from = 'project.name' THEN p_project_data->>'name'
            WHEN cr.auto_populate_from = 'project.number' THEN p_project_data->>'number'
            WHEN cr.auto_populate_from = 'project.site_location' THEN p_project_data->>'site_location'
            WHEN cr.auto_populate_from = 'project.delivery_date' THEN p_project_data->>'delivery_date'
            WHEN cr.auto_populate_from = 'project.start_date' THEN p_project_data->>'start_date'
            WHEN cr.auto_populate_from = 'project.completion_date' THEN p_project_data->>'completion_date'
            WHEN cr.auto_populate_from = 'project.cost_center' THEN p_project_data->>'cost_center'
            WHEN cr.auto_populate_from = 'project.budget_code' THEN p_project_data->>'budget_code'
            WHEN cr.auto_populate_from = 'user.organization' THEN p_user_data->>'organization'
            WHEN cr.auto_populate_from = 'user.organization_address' THEN p_user_data->>'organization_address'
            WHEN cr.auto_populate_from = 'user.full_name' THEN p_user_data->>'full_name'
            WHEN cr.auto_populate_from = 'user.position' THEN p_user_data->>'position'
            WHEN cr.auto_populate_from = 'user.department' THEN p_user_data->>'department'
            WHEN cr.auto_populate_from = 'system.current_date' THEN TO_CHAR(CURRENT_DATE, 'YYYY-MM-DD')
            WHEN cr.auto_populate_from = 'system.standard_terms' THEN 'Standard payment terms apply. Net 30 days from invoice date.'
            WHEN cr.auto_populate_from = 'system.threshold_check' THEN 'true'
            ELSE NULL
        END as field_value,
        cr.auto_populate_from as populated_from
    FROM template_customization_rules cr
    WHERE cr.template_category = p_template_category
       OR cr.template_category = 'all_categories';
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Enable Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_deployments ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (customize based on your user authentication)
-- Projects table - organization-based access
CREATE POLICY projects_access ON projects
FOR ALL USING (organization_id = auth.jwt()->>'organization_id');

-- Project templates - access based on related project
CREATE POLICY project_templates_access ON project_templates
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM projects p
        WHERE p.id = project_templates.project_id
        AND p.organization_id = auth.jwt()->>'organization_id'
    )
);

-- Template customization rules - public read access
CREATE POLICY template_customization_rules_access ON template_customization_rules
FOR SELECT USING (true);

-- Template deployments - access based on related project
CREATE POLICY template_deployments_access ON template_deployments
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM project_templates pt
        JOIN projects p ON pt.project_id = p.id
        WHERE pt.id = template_deployments.project_template_id
        AND p.organization_id = auth.jwt()->>'organization_id'
    )
);

-- Agent template integrations - organization-based or all access
CREATE POLICY agent_template_integrations_access ON agent_template_integrations
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM form_templates ft
        WHERE ft.id = agent_template_integrations.template_id
        AND ft.organization_id = auth.jwt()->>'organization_id'
    )
);

-- Template field mappings - access based on related project
CREATE POLICY template_field_mappings_access ON template_field_mappings
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM project_templates pt
        JOIN projects p ON pt.project_id = p.id
        WHERE pt.id = template_field_mappings.project_template_id
        AND p.organization_id = auth.jwt()->>'organization_id'
    )
);

-- Comments for documentation
COMMENT ON TABLE project_templates IS 'Links master templates to projects with customizations';
COMMENT ON TABLE template_customization_rules IS 'Defines customization rules for different template categories';
COMMENT ON TABLE template_deployments IS 'Tracks template deployment history from governance to document control';
COMMENT ON TABLE agent_template_integrations IS 'Links HTML templates to AI agents for auto-completion';
COMMENT ON TABLE template_field_mappings IS 'Maps HTML template fields to data sources';
COMMENT ON VIEW deployed_project_templates IS 'View of successfully deployed project templates';
COMMENT ON VIEW template_agent_links IS 'View of agent-template integrations';
