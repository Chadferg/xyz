-- UPDATED WORKFLOW ENHANCEMENT
-- Works with existing project_templates table structure

BEGIN;

-- 1. Add workflow columns to your existing projects table
-- Your projects table has id column, adding workflow fields
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_number TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_description TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS site_location TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS delivery_date DATE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS completion_date DATE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cost_center TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS budget_code TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS workflow_status TEXT DEFAULT 'active';

-- 2. Add status column to form_templates if it doesn't exist (should already be there from fix)
ALTER TABLE form_templates ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'draft';
ALTER TABLE form_templates ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 3. Create template customization rules (simple table)
CREATE TABLE IF NOT EXISTS template_customization_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_category TEXT NOT NULL,
    customization_type TEXT NOT NULL,
    field_name TEXT NOT NULL,
    field_type TEXT NOT NULL,
    is_required BOOLEAN DEFAULT false,
    validation_rules JSONB,
    auto_populate_from TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 4. Add columns to existing project_templates table for workflow integration
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS form_template_id UUID REFERENCES form_templates(id) ON DELETE CASCADE;
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS customized_content JSONB;
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS deployment_rules JSONB;
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS deployed_to_doc_control BOOLEAN DEFAULT false;
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS deployed_at TIMESTAMP WITHOUT TIME ZONE;

-- 5. Create deployment tracking table
CREATE TABLE IF NOT EXISTS template_deployments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_template_id UUID REFERENCES project_templates(id) ON DELETE CASCADE,
    deployment_type TEXT NOT NULL DEFAULT 'to_doc_control',
    source_system TEXT NOT NULL DEFAULT '01300',
    target_system TEXT NOT NULL DEFAULT '00900',
    status TEXT DEFAULT 'pending',
    error_message TEXT,
    executed_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 6. Create agent system tables
CREATE TABLE IF NOT EXISTS agents_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_name TEXT NOT NULL,
    page_prefix TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_template_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_template_id UUID REFERENCES form_templates(id) ON DELETE CASCADE,
    agent_id UUID REFERENCES agents_tracking(id) ON DELETE CASCADE,
    integration_type TEXT NOT NULL,
    trigger_fields JSONB,
    agent_actions JSONB,
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 1,
    error_handling TEXT DEFAULT 'ignore'
);

-- 7. Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_pt_status ON project_templates(status);
CREATE INDEX IF NOT EXISTS idx_pt_project ON project_templates(project_id);
CREATE INDEX IF NOT EXISTS idx_pt_form_template ON project_templates(form_template_id);
CREATE INDEX IF NOT EXISTS idx_pt_deployed ON project_templates(deployed_to_doc_control);
CREATE INDEX IF NOT EXISTS idx_td_status ON template_deployments(status);
CREATE INDEX IF NOT EXISTS idx_td_project_template ON template_deployments(project_template_id);

-- 8. Insert your customization rules
INSERT INTO template_customization_rules (template_category, customization_type, field_name, field_type, is_required, auto_populate_from)
VALUES
('purchase_order', 'header', 'project_name', 'text', true, 'project.name'),
('purchase_order', 'header', 'project_number', 'text', true, 'project.project_number'),
('purchase_order', 'header', 'contractor_name', 'text', true, 'organization.name'),
('purchase_order', 'header', 'site_location', 'text', false, 'project.site_location'),
('work_order', 'header', 'project_name', 'text', true, 'project.name'),
('work_order', 'header', 'site_location', 'text', true, 'project.site_location')
ON CONFLICT DO NOTHING;

COMMIT;

-- 9. Success confirmation
SELECT '🎉 UPDATED WORKFLOW ENHANCEMENT COMPLETED!' as result;
SELECT '✅ Enhanced projects table with workflow columns' as step1;
SELECT '✅ Added form_template_id to existing project_templates' as step2;
SELECT '✅ Created template customization rules' as step3;
SELECT '✅ Created deployment tracking system' as step4;
SELECT '✅ Created agent integration framework' as step5;
SELECT '✅ Added performance indexes' as step6;
SELECT '✅ Ready for template workflow integration' as step7;
