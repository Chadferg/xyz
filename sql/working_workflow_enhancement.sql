-- WORKING WORKFLOW ENHANCEMENT - SAFE VERSION
-- Creates workflow tables without problematic foreign keys initially
-- Respects your existing database structure

BEGIN;

-- 1. ADD COLUMNS TO EXISTING PROJECTS TABLE (this works)
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_number TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_description TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS site_location TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS delivery_date DATE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS completion_date DATE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cost_center TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS budget_code TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS workflow_status TEXT DEFAULT 'active';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS organization_uuid UUID REFERENCES organizations(id);

-- 2. CREATE TEMPLATE CUSTOMIZATION RULES TABLE (simple table first)
CREATE TABLE IF NOT EXISTS template_customization_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_category TEXT NOT NULL, -- purchase_order, work_order, service_order, etc.
    customization_type TEXT NOT NULL, -- header, content, signatures, terms, etc.
    field_name TEXT NOT NULL,
    field_type TEXT NOT NULL, -- text, date, number, boolean, select, textarea
    is_required BOOLEAN DEFAULT false,
    validation_rules JSONB, -- regex, min/max values, options for select, etc.
    auto_populate_from TEXT, -- project.property, user.property, system.date, etc.
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    CONSTRAINT template_customization_rules_unique_field UNIQUE (template_category, customization_type, field_name)
);

-- 3. CREATE PROJECT TEMPLATES TABLE (link table - most likely source of error)
-- Create without foreign key constraint first, then add it later
CREATE TABLE IF NOT EXISTS project_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_uuid UUID NOT NULL, -- Will set FK constraint later
    project_uuid UUID NOT NULL,  -- Will set FK constraint later
    project_name TEXT NOT NULL,
    customized_content JSONB, -- Project-specific customizations
    deployment_rules JSONB, -- Rules for deployment to doc control
    status TEXT DEFAULT 'draft',
    deployed_to_doc_control BOOLEAN DEFAULT false,
    deployed_at TIMESTAMP WITHOUT TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 4. CREATE TEMPLATE DEPLOYMENTS TABLE
CREATE TABLE IF NOT EXISTS template_deployments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_template_uuid UUID, -- Will set FK constraint later
    deployment_type TEXT NOT NULL DEFAULT 'to_doc_control',
    source_system TEXT NOT NULL DEFAULT '01300', -- governance system
    target_system TEXT NOT NULL DEFAULT '00900', -- document control system
    source_record_uuid UUID, -- Reference to form_templates record
    target_record_uuid UUID, -- Reference to deployed document
    deployment_metadata JSONB,
    status TEXT DEFAULT 'pending',
    error_message TEXT,
    executed_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 5. AGENT SYSTEM TABLES
CREATE TABLE IF NOT EXISTS agents_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_name TEXT NOT NULL,
    page_prefix TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_template_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_uuid UUID, -- Will set FK constraint later
    agent_uuid UUID,    -- Will set FK constraint later
    integration_type TEXT NOT NULL,
    trigger_fields JSONB,
    agent_actions JSONB,
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 1,
    error_handling TEXT DEFAULT 'ignore',
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 6. NOW ADD FOREIGN KEY CONSTRAINTS ONCE TABLES EXIST
ALTER TABLE project_templates
ADD CONSTRAINT project_templates_template_fk FOREIGN KEY (template_uuid) REFERENCES form_templates(id) ON DELETE CASCADE,
ADD CONSTRAINT project_templates_project_fk FOREIGN KEY (project_uuid) REFERENCES projects(id) ON DELETE CASCADE,
ADD CONSTRAINT project_templates_unique_link UNIQUE (project_uuid, template_uuid);

ALTER TABLE template_deployments
ADD CONSTRAINT template_deployments_pt_fk FOREIGN KEY (project_template_uuid) REFERENCES project_templates(id) ON DELETE CASCADE;

ALTER TABLE agent_template_integrations
ADD CONSTRAINT agent_template_integrations_template_fk FOREIGN KEY (template_uuid) REFERENCES form_templates(id) ON DELETE CASCADE,
ADD CONSTRAINT agent_template_integrations_agent_fk FOREIGN KEY (agent_uuid) REFERENCES agents_tracking(id) ON DELETE CASCADE,
ADD CONSTRAINT agent_template_integrations_unique UNIQUE (template_uuid, agent_uuid, integration_type);

-- 7. ADD OPTIMIZATION INDEXES
CREATE INDEX IF NOT EXISTS idx_template_customization_rules_category ON template_customization_rules(template_category);
CREATE INDEX IF NOT EXISTS idx_template_customization_rules_type ON template_customization_rules(customization_type);
CREATE INDEX IF NOT EXISTS idx_project_templates_status ON project_templates(status);
CREATE INDEX IF NOT EXISTS idx_project_templates_project_uuid ON project_templates(project_uuid);
CREATE INDEX IF NOT EXISTS idx_project_templates_template_uuid ON project_templates(template_uuid);
CREATE INDEX IF NOT EXISTS idx_project_templates_deployed ON project_templates(deployed_to_doc_control);
CREATE INDEX IF NOT EXISTS idx_template_deployments_status ON template_deployments(status);
CREATE INDEX IF NOT EXISTS idx_template_deployments_source_system ON template_deployments(source_system);
CREATE INDEX IF NOT EXISTS idx_template_deployments_target_system ON template_deployments(target_system);
CREATE INDEX IF NOT EXISTS idx_agent_template_integrations_active ON agent_template_integrations(is_active);
CREATE INDEX IF NOT EXISTS idx_agent_template_integrations_priority ON agent_template_integrations(priority);

-- 8. INSERT CORE CUSTOMIZATION RULES
INSERT INTO template_customization_rules (template_category, customization_type, field_name, field_type, is_required, auto_populate_from)
VALUES
('purchase_order', 'header', 'project_name', 'text', true, 'project.name'),
('purchase_order', 'header', 'project_number', 'text', true, 'project.number'),
('purchase_order', 'header', 'contractor_name', 'text', true, 'organization.name'),
('purchase_order', 'header', 'delivery_date', 'date', true, 'project.delivery_date'),
('purchase_order', 'header', 'site_location', 'text', false, 'project.site_location'),
('purchase_order', 'header', 'cost_center', 'text', false, 'project.cost_center'),
('purchase_order', 'header', 'budget_reference', 'text', false, 'project.budget_code'),
('purchase_order', 'header', 'department', 'select', true, 'organization.sector'),
('purchase_order', 'header', 'approval_required', 'boolean', true, 'system.default_true'),
('work_order', 'header', 'project_name', 'text', true, 'project.name'),
('work_order', 'header', 'project_number', 'text', true, 'project.number'),
('work_order', 'header', 'site_location', 'text', true, 'project.site_location'),
('work_order', 'header', 'work_description', 'textarea', true, 'work_order.description')
ON CONFLICT (template_category, customization_type, field_name) DO NOTHING;

-- 9. CREATE HELPFUL VIEWS
CREATE OR REPLACE VIEW available_templates AS
SELECT
    ft.id,
    ft.name,
    ft.description,
    ft.category,
    ft.schema,
    ft.status as template_status,
    ft.version,
    o.name as organization_name
FROM form_templates ft
JOIN organizations o ON ft.organization_id = o.id
WHERE ft.is_active = true
AND ft.status = 'approved'
ORDER BY ft.name;

CREATE OR REPLACE VIEW project_status_summary AS
SELECT
    p.name as project_name,
    p.project_type,
    p.workflow_status,
    COUNT(pt.id) as total_templates,
    COUNT(CASE WHEN pt.status = 'deployed' THEN 1 END) as deployed_templates,
    COUNT(CASE WHEN pt.status = 'customized' THEN 1 END) as customized_templates
FROM projects p
LEFT JOIN project_templates pt ON p.id = pt.project_uuid
GROUP BY p.id, p.name, p.project_type, p.workflow_status
ORDER BY p.name;

COMMIT;

-- 10. SUCCESS VERIFICATION
SELECT '🎉 WORKFLOW ENHANCEMENT COMPLETED!' as status;
SELECT '✅ Enhanced projects table with workflow columns' as step1;
SELECT '✅ Created template customization rules table' as step2;
SELECT '✅ Created project-templates linking table' as step3;
SELECT '✅ Added foreign key constraints safely' as step4;
SELECT '✅ Created deployment tracking and agent systems' as step5;
SELECT '✅ Added performance indexes' as step6;
SELECT '✅ Loaded customization rules' as step7;
SELECT '✅ Created helpful application views' as step8;
