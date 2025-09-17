-- Migration: Move HTML Forms to form_templates Table
-- This script inserts all your static HTML forms into the form_templates table
-- Using the actual schema with JSONB schema field - WITH EXPLICIT UUID GENERATION

-- Get organization ID (assuming you have at least one organization)
CREATE OR REPLACE FUNCTION get_default_organization_id()
RETURNS UUID AS $$
BEGIN
  -- Try to find an existing organization, if none exists, create a default one
  RETURN COALESCE(
    (SELECT id FROM organizations ORDER BY created_at DESC LIMIT 1),
    '00000000-0000-0000-0000-000000000001'::UUID
  );
END;
$$ LANGUAGE plpgsql;

-- Insert HTML Forms as templates with explicit UUID generation
INSERT INTO form_templates (
  id,
  name,
  description,
  schema,
  category,
  organization_id,
  version,
  created_at,
  updated_at,
  status,
  is_active
) VALUES
(
  gen_random_uuid(),
  'HSSE Supplier Evaluation Form',
  'Comprehensive supplier health, safety, security, and environment evaluation form',
  '{
    "form_source": "html",
    "path": "/client/src/pages/02400-safety/forms/02400-hsse-supplier-evaluation-form.html",
    "discipline": "Safety",
    "discipline_code": "02400",
    "fields_count": 12,
    "type": "assessment",
    "html_form": true
  }'::jsonb,
  'safety',
  get_default_organization_id(),
  1,
  NOW(),
  NOW(),
  'published',
  true
),
(
  gen_random_uuid(),
  'PPE Request Form',
  'Personal protective equipment request and approval form',
  '{
    "form_source": "html",
    "path": "/client/src/pages/02400-safety/forms/02400-ppe-request-form.html",
    "discipline": "Safety",
    "discipline_code": "02400",
    "fields_count": 8,
    "type": "request",
    "html_form": true
  }'::jsonb,
  'safety',
  get_default_organization_id(),
  1,
  NOW(),
  NOW(),
  'published',
  true
),
(
  gen_random_uuid(),
  'Hazard Reporting Form',
  'Safety hazard identification and reporting form',
  '{
    "form_source": "html",
    "path": "/client/src/pages/02400-safety/forms/02400-hazard-reporting-form.html",
    "discipline": "Safety",
    "discipline_code": "02400",
    "fields_count": 10,
    "type": "assessment",
    "html_form": true
  }'::jsonb,
  'safety',
  get_default_organization_id(),
  1,
  NOW(),
  NOW(),
  'published',
  true
),
(
  gen_random_uuid(),
  'Safety Training Registration Form',
  'Registration form for safety training programs',
  '{
    "form_source": "html",
    "path": "/client/src/pages/02400-safety/forms/02400-safety-training-registration-form.html",
    "discipline": "Safety",
    "discipline_code": "02400",
    "fields_count": 6,
    "type": "registration",
    "html_form": true
  }'::jsonb,
  'safety',
  get_default_organization_id(),
  1,
  NOW(),
  NOW(),
  'published',
  true
),
(
  gen_random_uuid(),
  'Incident Investigation Form',
  'Comprehensive incident investigation and reporting form',
  '{
    "form_source": "html",
    "path": "/client/src/pages/02400-safety/forms/02400-incident-investigation-form.html",
    "discipline": "Safety",
    "discipline_code": "02400",
    "fields_count": 15,
    "type": "assessment",
    "html_form": true
  }'::jsonb,
  'safety',
  get_default_organization_id(),
  1,
  NOW(),
  NOW(),
  'published',
  true
),
(
  gen_random_uuid(),
  'Safety Inspection Report Form',
  'Site safety inspection and compliance reporting form',
  '{
    "form_source": "html",
    "path": "/client/src/pages/02400-safety/forms/02400-safety-inspection-report-form.html",
    "discipline": "Safety",
    "discipline_code": "02400",
    "fields_count": 18,
    "type": "assessment",
    "html_form": true
  }'::jsonb,
  'safety',
  get_default_organization_id(),
  1,
  NOW(),
  NOW(),
  'published',
  true
),
(
  gen_random_uuid(),
  'Design Review Meeting Minutes Form',
  'Meeting minutes and action items for design reviews',
  '{
    "form_source": "html",
    "path": "/client/src/pages/00800-design/forms/00800-design-review-meeting-minutes-form.html",
    "discipline": "Design",
    "discipline_code": "00800",
    "fields_count": 14,
    "type": "assessment",
    "html_form": true
  }'::jsonb,
  'design',
  get_default_organization_id(),
  1,
  NOW(),
  NOW(),
  'published',
  true
),
(
  gen_random_uuid(),
  'Concept Approval Form',
  'Concept approval and review process form',
  '{
    "form_source": "html",
    "path": "/client/src/pages/00800-design/forms/00800-concept-approval-form.html",
    "discipline": "Design",
    "discipline_code": "00800",
    "fields_count": 9,
    "type": "approval",
    "html_form": true
  }'::jsonb,
  'design',
  get_default_organization_id(),
  1,
  NOW(),
  NOW(),
  'published',
  true
);

-- Completion message
SELECT 'HTML Forms Migration Complete!' as status,
       (SELECT COUNT(*) FROM form_templates WHERE schema->>'form_source' = 'html') as html_forms_count,
       (SELECT COUNT(*) FROM form_templates WHERE is_active = true) as total_active_forms;
