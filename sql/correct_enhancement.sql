-- CORRECT WORKFLOW ENHANCEMENT
-- Now uses the correct column names from your actual database!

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

-- 2. Create template customization rules (simple table)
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

-- 3. Create project templates table with correct column names
CREATE TABLE IF NOT EXISTS project_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_template_id UUID NOT NULL, -- Matches your form_templates.id
    project_id UUID NOT NULL,       -- Matches your projects.id
    project_name TEXT NOT NULL,
    customized_content JSONB,
    deployment_rules JSONB,
    status TEXT DEFAULT 'draft',
    deployed_to_doc_control BOOLEAN DEFAULT false,
    deployed_at TIMESTAMP WITHOUT TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 4. Create deployment tracking
CREATE TABLE IF NOT EXISTS template_deployments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_template_id UUID,
    deployment_type TEXT NOT NULL DEFAULT 'to_doc_control',
    source_system TEXT NOT NULL DEFAULT '01300',
    target_system TEXT NOT NULL DEFAULT '00900',
    status TEXT DEFAULT 'pending',
    error_message TEXT,
    executed_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 5. Create agent system
CREATE TABLE IF NOT EXISTS agents_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_name TEXT NOT NULL,
    page_prefix TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_template_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_template_id UUID,
    agent_id UUID,
    integration_type TEXT NOT NULL,
    trigger_fields JSONB,
    agent_actions JSONB,
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 1,
    error_handling TEXT DEFAULT 'ignore'
);

-- 6. ADD FOREIGN KEY CONSTRAINTS USING CORRECT COLUMN NAMES
-- Use your table's actual column names: form_templates.id and projects.id

-- Add FK to form_templates using correct column name
ALTER TABLE project_templates
ADD CONSTRAINT fk_pt_form_template
FOREIGN KEY (form_template_id) REFERENCES form_templates(id) ON DELETE CASCADE;

-- Add FK to projects using correct column name
ALTER TABLE project_templates
ADD CONSTRAINT fk_pt_project
FOREIGN KEY (project_id) REFERENCES projects(id);

-- Add template deployment FK
ALTER TABLE template_deployments
ADD CONSTRAINT fk_td_pt
FOREIGN KEY (project_template_id) REFERENCES project_templates(id);

-- Add unique constraint
ALTER TABLE project_templates
ADD CONSTRAINT fk_pt_unique UNIQUE (project_id, form_template_id);

-- 7. Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_pt_status ON project_templates(status);
CREATE INDEX IF NOT EXISTS idx_pt_project ON project_templates(project_id);
CREATE INDEX IF NOT EXISTS idx_pt_template ON project_templates(form_template_id);
CREATE INDEX IF NOT EXISTS idx_pt_deployed ON project_templates(deployed_to_doc_control);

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
SELECT '🎉 CORRECT WORKFLOW ENHANCEMENT COMPLETED!' as result;
SELECT '✅ Enhanced projects table with correct column names' as step1;
SELECT '✅ Created project_templates with exact column mappings' as step2;
SELECT '✅ Added foreign keys using your existing table structure' as step3;
SELECT '✅ Ready for template workflow integration' as step4;
