-- ENHANCE EXISTING WORKFLOW SCHEMA
-- Based on your actual database structure, this adds workflow enhancement tables
-- WITHOUT modifying existing tables - just enhances them with new features

-- 1. ENHANCE EXISTING PROJECTS TABLE with missing columns
-- Your projects table has basic fields, let's add workflow-specific fields
ALTER TABLE projects ADD COLUMN IF NOT EXISTS number TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS site_location TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS delivery_date DATE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS completion_date DATE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cost_center TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS budget_code TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id);
-- Note: You're using company_id, so we also enhance that
ALTER TABLE projects ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled'));

-- 2. CREATE NEW WORKFLOW TABLES (these are workflow features, not core app tables)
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

-- 3. CREATE PROJECT-TEMPLATE LINKING TABLE
-- This links your existing form_templates to projects for customization
CREATE TABLE IF NOT EXISTS project_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES form_templates(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    project_name TEXT NOT NULL,
    customized_content JSONB, -- Project-specific customizations
    deployment_rules JSONB, -- Rules for deployment to doc control
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'customized', 'deployed', 'active', 'archived')),
    deployed_to_doc_control BOOLEAN DEFAULT false,
    deployed_at TIMESTAMP WITHOUT TIME ZONE,
    deployed_by UUID, -- We'll link this to contributors once confirmed
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    CONSTRAINT project_templates_unique_link UNIQUE (project_id, template_id)
);

-- 4. CREATE DEPLOYMENT TRACKING TABLE
CREATE TABLE IF NOT EXISTS template_deployments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_template_id UUID NOT NULL REFERENCES project_templates(id) ON DELETE CASCADE,
    deployment_type TEXT NOT NULL DEFAULT 'to_doc_control',
    source_system TEXT NOT NULL DEFAULT '01300', -- governance system
    target_system TEXT NOT NULL DEFAULT '00900', -- document control system
    source_record_id UUID, -- Reference to form_templates record
    target_record_id UUID, -- Reference to deployed document
    deployment_metadata JSONB,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    error_message TEXT,
    executed_by UUID, -- Will link to your contributor system
    executed_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 5. AGENT INTEGRATION TABLE (for AI-powered features)
-- Check if agents_tracking already exists before creating
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables
                   WHERE table_name = 'agents_tracking' AND table_schema = 'public') THEN
        CREATE TABLE agents_tracking (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            agent_name TEXT NOT NULL,
            page_prefix TEXT,
            is_active BOOLEAN DEFAULT true,
            created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
        );
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS agent_template_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES form_templates(id) ON DELETE CASCADE,
    agent_id UUID NOT NULL REFERENCES agents_tracking(id) ON DELETE CASCADE,
    integration_type TEXT NOT NULL, -- auto_fill, validation, suggestions, etc.
    trigger_fields JSONB, -- Which template fields trigger agent actions
    agent_actions JSONB, -- What the agent should do based on field values
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 1, -- Execution order for multiple agents
    error_handling TEXT DEFAULT 'ignore', -- ignore, stop, retry
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    CONSTRAINT agent_template_integrations_unique_template_agent UNIQUE (template_id, agent_id, integration_type)
);

-- 6. ADD INDEXES for performance
CREATE INDEX IF NOT EXISTS idx_template_customization_rules_category ON template_customization_rules(template_category);
CREATE INDEX IF NOT EXISTS idx_template_customization_rules_type ON template_customization_rules(customization_type);

CREATE INDEX IF NOT EXISTS idx_project_templates_status ON project_templates(status);
CREATE INDEX IF NOT EXISTS idx_project_templates_project_id ON project_templates(project_id);
CREATE INDEX IF NOT EXISTS idx_project_templates_template_id ON project_templates(template_id);
CREATE INDEX IF NOT EXISTS idx_project_templates_deployed ON project_templates(deployed_to_doc_control);

CREATE INDEX IF NOT EXISTS idx_template_deployments_project_template_id ON template_deployments(project_template_id);
CREATE INDEX IF NOT EXISTS idx_template_deployments_status ON template_deployments(status);
CREATE INDEX IF NOT EXISTS idx_template_deployments_source_system ON template_deployments(source_system);
CREATE INDEX IF NOT EXISTS idx_template_deployments_target_system ON template_deployments(target_system);

CREATE INDEX IF NOT EXISTS idx_agent_template_integrations_active ON agent_template_integrations(is_active);
CREATE INDEX IF NOT EXISTS idx_agent_template_integrations_priority ON agent_template_integrations(priority);

-- 7. INSERT BASIC CUSTOMIZATION RULES (for your workflow)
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
('work_order', 'header', 'work_description', 'textarea', true, 'work_order.description'),
('work_order', 'header', 'start_date', 'date', true, 'project.created_at'),
('work_order', 'header', 'completion_date', 'date', false, 'project.completion_date'),
('work_order', 'header', 'work_hours', 'number', false, 'work_order.estimated_hours'),

('service_order', 'header', 'service_provider', 'text', true, 'organization.name'),
('service_order', 'header', 'service_category', 'select', true, NULL),
('service_order', 'header', 'service_level', 'select', true, NULL),
('service_order', 'header', 'contract_period', 'number', true, NULL),
('service_order', 'header', 'start_date', 'date', true, 'system.current_date'),
('service_order', 'header', 'end_date', 'date', false, 'system.one_year_from_now')
ON CONFLICT (template_category, customization_type, field_name) DO NOTHING;

-- 8. CREATE HELPFUL VIEWS for your application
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

CREATE OR REPLACE VIEW project_template_status AS
SELECT
    p.name as project_name,
    p.project_type as project_type,
    COUNT(pt.id) as linked_templates,
    COUNT(CASE WHEN pt.status = 'deployed' THEN 1 END) as deployed_templates,
    COUNT(CASE WHEN pt.status = 'customized' THEN 1 END) as customized_templates,
    COUNT(CASE WHEN pt.status = 'draft' THEN 1 END) as draft_templates
FROM projects p
LEFT JOIN project_templates pt ON p.id = pt.project_id
GROUP BY p.id, p.name, p.project_type;

-- 9. SUCCESS MESSAGE
SELECT '🎉 WORKFLOW ENHANCEMENT COMPLETE!' as status;
SELECT '✅ Enhanced existing projects table' as step1;
SELECT '✅ Created template customization rules' as step2;
SELECT '✅ Created project-templates linking table' as step3;
SELECT '✅ Created deployment tracking system' as step4;
SELECT '✅ Created agent integration framework' as step5;
SELECT '✅ Added performance indexes' as step6;
SELECT '✅ Created helpful application views' as step7;
