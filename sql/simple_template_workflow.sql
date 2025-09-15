-- SIMPLE TEMPLATE WORKFLOW - No Dependencies on Existing Tables
-- This creates a completely independent template management system
-- Works around any existing table issues

BEGIN;

-- 1. Create organizations if it doesn't exist
CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create contributors if it doesn't exist
CREATE TABLE IF NOT EXISTS contributors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT,
    email TEXT,
    organization_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create agents_tracking if it doesn't exist
CREATE TABLE IF NOT EXISTS agents_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_name TEXT NOT NULL,
    page_prefix TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create NEW template management tables (no conflicts!)
CREATE TABLE template_management_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    template_schema JSONB,
    status TEXT DEFAULT 'draft',
    is_active BOOLEAN DEFAULT true,
    organization_id UUID,
    created_by UUID REFERENCES contributors(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Create projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    number TEXT,
    description TEXT,
    site_location TEXT,
    delivery_date DATE,
    status TEXT DEFAULT 'active',
    organization_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Create project templates linking table
CREATE TABLE project_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES template_management_templates(id),
    project_id UUID NOT NULL REFERENCES projects(id),
    project_name TEXT NOT NULL,
    customized_content JSONB,
    status TEXT DEFAULT 'draft',
    deployed_to_doc_control BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Create customization rules
CREATE TABLE template_customization_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_category TEXT NOT NULL,
    field_name TEXT NOT NULL,
    field_type TEXT NOT NULL,
    is_required BOOLEAN DEFAULT false,
    validation_rules JSONB,
    auto_populate_from TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Insert sample data to test the system works
INSERT INTO organizations (name) VALUES ('Construct AI Ltd') ON CONFLICT DO NOTHING;
INSERT INTO contributors (full_name, email, organization_id)
SELECT 'Default User', 'user@construct.ai', o.id
FROM organizations o LIMIT 1 ON CONFLICT DO NOTHING;

-- 9. Insert sample templates
INSERT INTO template_management_templates (name, description, category, status, is_active, template_schema, organization_id)
SELECT
    'Purchase Order Template',
    'Standard procurement template',
    'procurement',
    'approved',
    true,
    '{"template_info": {"name": "Purchase Order", "type": "purchase_order"}, "sections": [{"id": "header"}]}'::jsonb,
    o.id
FROM organizations o LIMIT 1 ON CONFLICT DO NOTHING;

-- 10. Insert sample customization rules
INSERT INTO template_customization_rules (template_category, field_name, field_type, is_required, auto_populate_from)
VALUES
('purchase_order', 'project_name', 'text', true, 'project.name'),
('purchase_order', 'project_number', 'text', true, 'project.number'),
('purchase_order', 'contractor_name', 'text', true, 'user.organization'),
('purchase_order', 'delivery_date', 'date', true, 'project.delivery_date');

COMMIT;

-- 11. Simple verification queries
SELECT '✅ Organizations created:' as check, COUNT(*) as count FROM organizations;
SELECT '✅ Templates created:' as check, COUNT(*) as count FROM template_management_templates;
SELECT '✅ Customization rules created:' as check, COUNT(*) as count FROM template_customization_rules;
SELECT '✅ Project templates available:' as check, COUNT(*) as count FROM project_templates;

SELECT '🎉 SIMPLE TEMPLATE WORKFLOW DEPLOYED SUCCESSFULLY!' as final_status;
