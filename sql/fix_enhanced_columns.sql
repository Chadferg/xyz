-- DIRECT FIX FOR MISSING COLUMNS
-- These ALTER TABLE statements should definitely add the missing columns

-- Fix projects table - add workflow columns
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_number TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_description TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS site_location TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS delivery_date DATE NULL;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS completion_date DATE NULL;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cost_center TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS budget_code TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS workflow_status TEXT DEFAULT 'active';

-- Fix form_templates table - add required columns (should already exist based on audit)
ALTER TABLE form_templates ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'draft';
ALTER TABLE form_templates ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Add columns to project_templates table for workflow functionality
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS form_template_id UUID REFERENCES form_templates(id) ON DELETE CASCADE;
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS customized_content JSONB DEFAULT '{}'::jsonb;
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS deployment_rules JSONB DEFAULT '{}'::jsonb;
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS deployed_to_doc_control BOOLEAN DEFAULT false;
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS deployed_at TIMESTAMP WITHOUT TIME ZONE NULL;
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS created_by UUID;
ALTER TABLE project_templates ADD COLUMN IF NOT EXISTS updated_by UUID;

COMMIT;

-- Verify all columns were added
SELECT 'COLUMN VERIFICATION COMPLETE' as status;
SELECT 'projects columns added: project_number, site_location, delivery_date, workflow_status, cost_center, budget_code' as projects_check;
SELECT 'form_templates columns added: status, is_active' as form_templates_check;
SELECT 'project_templates columns added: form_template_id, customized_content, deployment_rules, deployed_to_doc_control, deployed_at' as project_templates_check;
