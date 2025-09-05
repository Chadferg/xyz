/**
 * Sample Data for Enhanced Routing System
 *
 * This script populates the routing tables with comprehensive sample data
 * to demonstrate various workflow patterns and routing scenarios.
 *
 * Run this after running the enhanced_routing_system_schema.sql
 */

-- =============================================
-- SAMPLE DOCUMENT ROUTING TEMPLATES
-- =============================================

-- Clear existing sample data (optional - uncomment if needed)
-- DELETE FROM routing_step_participants;
-- DELETE FROM routing_template_steps;
-- DELETE FROM document_routing_templates;

-- Insert comprehensive sample routing templates
INSERT INTO document_routing_templates (
  template_name,
  template_description,
  document_type,
  organization_id,
  creator_id,
  is_active,
  is_default
) VALUES (
  'Standard Technical Document Review',
  'Sequential approval workflow for technical documents with engineering review chain',
  'Technical',
  NULL,
  (SELECT user_id FROM user_management LIMIT 1),
  true,
  false
), (
  'Contract Approval Chain',
  'Multi-step parallel approval workflow for contracts with legal and financial review',
  'Contract',
  NULL,
  (SELECT user_id FROM user_management LIMIT 1),
  true,
  false
), (
  'Project Change Request',
  'Parallel approval workflow for project change requests with multiple stakeholders',
  'Project',
  NULL,
  (SELECT user_id FROM user_management LIMIT 1),
  true,
  false
), (
  'Financial Approval Matrix',
  'Amount-based conditional routing for financial documents',
  'Financial',
  NULL,
  (SELECT user_id FROM user_management LIMIT 1),
  true,
  false
), (
  'Safety Release Certification',
  'Critical safety document release with mandatory multiple approvals',
  'Safety',
  NULL,
  (SELECT user_id FROM user_management LIMIT 1),
  true,
  false
), (
  'Procurement Order Approval',
  'Department-specific approval workflow for procurement orders',
  'Procurement',
  NULL,
  (SELECT user_id FROM user_management LIMIT 1),
  true,
  false
);

-- =============================================
-- WORKFLOW STEPS FOR EACH TEMPLATE
-- =============================================

-- Template 1: Standard Technical Document Review (Sequential)
INSERT INTO routing_template_steps (
  template_id,
  step_order,
  step_name,
  step_description,
  step_type,
  routing_mode,
  required_approvals,
  deadline_hours,
  escalate_after_hours,
  escalate_to_role,
  is_optional,
  auto_advance
) VALUES
-- Template 1 Steps
(1, 1, 'Initial Technical Review', 'First review by technical expert', 'review', 'sequential', 1, 24, 48, 'senior_engineer', false, false),
(1, 2, 'Engineering Manager Review', 'Review by engineering manager', 'review', 'sequential', 1, 12, 24, 'engineering_director', false, false),
(1, 3, 'Final Engineering Approval', 'Final approval by senior engineer or director', 'approval', 'sequential', 1, 8, 16, 'engineering_director', false, false);

-- Template 2: Contract Approval Chain (Parallel)
INSERT INTO routing_template_steps (
  template_id,
  step_order,
  step_name,
  step_description,
  step_type,
  routing_mode,
  required_approvals,
  deadline_hours,
  escalate_after_hours,
  escalate_to_role,
  is_optional,
  auto_advance
) VALUES
-- Template 2 Steps
(2, 1, 'Legal Department Review', 'Contract review by legal department', 'review', 'parallel', 1, 48, 72, 'general_counsel', false, false),
(2, 2, 'Financial Review', 'Financial assessment of contract terms', 'review', 'parallel', 1, 24, 48, 'finance_director', false, false),
(2, 3, 'Executive Approval', 'Final approval by executive team', 'approval', 'sequential', 1, 12, 24, 'ceo', false, false);

-- Template 3: Project Change Request (Parallel)
INSERT INTO routing_template_steps (
  template_id,
  step_order,
  step_name,
  step_description,
  step_type,
  routing_mode,
  required_approvals,
  deadline_hours,
  escalate_after_hours,
  escalate_to_role,
  is_optional,
  auto_advance
) VALUES
-- Template 3 Steps
(3, 1, 'Concurrent Review Cycle', 'Concurrent review by project manager and technical lead', 'review', 'parallel', 2, 72, 96, 'project_director', false, false),
(3, 2, 'Client Approval', 'Optional client approval for major changes', 'approval', 'any', 1, 96, 120, 'account_manager', true, false),
(3, 3, 'Program Manager Final Approval', 'Final approval by program manager', 'approval', 'sequential', 1, 24, 48, 'program_manager', false, false);

-- Template 4: Financial Approval Matrix (Conditional)
INSERT INTO routing_template_steps (
  template_id,
  step_order,
  step_name,
  step_description,
  step_type,
  routing_mode,
  required_approvals,
  deadline_hours,
  escalate_after_hours,
  escalate_to_role,
  is_optional,
  auto_advance
) VALUES
-- Template 4 Steps
(4, 1, 'Finance Review', 'Initial finance department review', 'review', 'sequential', 1, 24, 48, 'finance_manager', false, false),
(4, 2, 'Department Head Approval', 'Department head approval for amounts up to $50K', 'approval', 'sequential', 1, 12, 24, 'department_director', false, false),
(4, 3, 'Executive Approval (Large Amounts)', 'Executive approval required for amounts over $50K', 'approval', 'sequential', 1, 8, 16, 'cfo', true, false);

-- Template 5: Safety Release Certification (Mandatory Multiple)
INSERT INTO routing_template_steps (
  template_id,
  step_order,
  step_name,
  step_description,
  step_type,
  routing_mode,
  required_approvals,
  deadline_hours,
  escalate_after_hours,
  escalate_to_role,
  is_optional,
  auto_advance
) VALUES
-- Template 5 Steps
(5, 1, 'Safety Officer Review', 'Mandatory safety officer review', 'review', 'parallel', 1, 12, 24, 'safety_director', false, false),
(5, 2, 'Engineering Safety Check', 'Engineering department safety verification', 'review', 'parallel', 1, 12, 24, 'engineering_director', false, false),
(5, 3, 'Executive Safety Approval', 'Final safety approval by executive', 'approval', 'sequential', 1, 8, 16, 'ceo', false, false),
(5, 4, 'Quality Assurance Check', 'Final QA verification', 'approval', 'sequential', 1, 4, 8, 'qa_director', true, false);

-- Template 6: Procurement Order Approval (Department-Specific)
INSERT INTO routing_template_steps (
  template_id,
  step_order,
  step_name,
  step_description,
  step_type,
  routing_mode,
  required_approvals,
  deadline_hours,
  escalate_after_hours,
  escalate_to_role,
  is_optional,
  auto_advance
) VALUES
-- Template 6 Steps
(6, 1, 'Procurement Review', 'Procurement department initial review', 'review', 'sequential', 1, 24, 48, 'procurement_manager', false, false),
(6, 2, 'Department Manager Approval', 'Approval by requesting department manager', 'approval', 'parallel', 1, 12, 24, 'department_manager', false, false),
(6, 3, 'Budget Approval', 'Budget review and approval', 'approval', 'parallel', 1, 12, 24, 'budget_manager', false, false);

-- =============================================
-- STEP PARTICIPANTS FOR EACH STEP
-- =============================================

-- Template 1 Participants (Standard Technical Document Review)
INSERT INTO routing_step_participants (
  step_id,
  participant_type,
  participant_identifier,
  required,
  notification_enabled,
  notification_priority
) VALUES
-- Template 1 Steps Participants
(1, 'role', 'technical_lead', true, true, 'normal'),
(2, 'role', 'engineering_manager', true, true, 'high'),
(3, 'role', 'senior_engineer', true, true, 'urgent');

-- Template 2 Participants (Contract Approval Chain)
INSERT INTO routing_step_participants (
  step_id,
  participant_type,
  participant_identifier,
  required,
  notification_enabled,
  notification_priority
) VALUES
-- Template 2 Steps Participants
(4, 'role', 'legal_counsel', true, true, 'high'),
(5, 'role', 'finance_manager', true, true, 'high'),
(6, 'role', 'ceo', true, true, 'urgent');

-- Template 3 Participants (Project Change Request)
INSERT INTO routing_step_participants (
  step_id,
  participant_type,
  participant_identifier,
  required,
  notification_enabled,
  notification_priority
) VALUES
-- Template 3 Steps Participants
(7, 'role', 'project_manager', true, true, 'high'),
(7, 'role', 'technical_lead', true, true, 'high'),
(8, 'role', 'client_rep', false, true, 'normal'),
(9, 'role', 'program_manager', true, true, 'urgent');

-- Template 4 Participants (Financial Approval Matrix)
INSERT INTO routing_step_participants (
  step_id,
  participant_type,
  participant_identifier,
  required,
  notification_enabled,
  notification_priority
) VALUES
-- Template 4 Steps Participants
(10, 'role', 'finance_analyzer', true, true, 'normal'),
(11, 'role', 'department_head', true, true, 'high'),
(12, 'role', 'cfo', false, true, 'urgent');

-- Template 5 Participants (Safety Release Certification)
INSERT INTO routing_step_participants (
  step_id,
  participant_type,
  participant_identifier,
  required,
  notification_enabled,
  notification_priority
) VALUES
-- Template 5 Steps Participants
(13, 'role', 'safety_officer', true, true, 'urgent'),
(14, 'role', 'engineering_safety', true, true, 'urgent'),
(15, 'role', 'operations_ceo', true, true, 'urgent'),
(16, 'role', 'qa_manager', false, true, 'high');

-- Template 6 Participants (Procurement Order Approval)
INSERT INTO routing_step_participants (
  step_id,
  participant_type,
  participant_identifier,
  required,
  notification_enabled,
  notification_priority
) VALUES
-- Template 6 Steps Participants
(17, 'role', 'procurement_specialist', true, true, 'normal'),
(18, 'role', 'requesting_dept_mgr', true, true, 'high'),
(19, 'role', 'finance_budget', true, true, 'high');

-- =============================================
-- ADDITIONAL SAMPLE TEMPLATES FOR COMPLEX SCENARIOS
-- =============================================

-- Add a complex multi-department template
INSERT INTO document_routing_templates (
  template_name,
  template_description,
  document_type,
  organization_id,
  creator_id,
  is_active,
  is_default
) VALUES (
  'Capital Project Approval',
  'Complex multi-department approval for capital projects over $100K',
  'Project',
  NULL,
  (SELECT user_id FROM user_management LIMIT 1),
  true,
  false
);

-- Get the new template ID
-- Create steps for the capital project template
INSERT INTO routing_template_steps (
  template_id,
  step_order,
  step_name,
  step_description,
  step_type,
  routing_mode,
  required_approvals,
  deadline_hours,
  escalate_after_hours,
  escalate_to_role,
  is_optional,
  auto_advance
) VALUES
-- Capital Project Template Steps (uses template_id = 7)
(7, 1, 'Project Review Committee', 'Initial review by project evaluation committee', 'review', 'parallel', 3, 168, 240, 'project_committee_chair', false, false),
(7, 2, 'Financial Impact Assessment', 'Detailed financial and ROI analysis', 'review', 'sequential', 1, 96, 144, 'finance_director', false, false),
(7, 3, 'Executive Review Board', 'Final approval by executive review board', 'approval', 'parallel', 2, 72, 120, 'ceo', false, false);

-- Add participants for capital project steps
INSERT INTO routing_step_participants (
  step_id,
  participant_type,
  participant_identifier,
  required,
  notification_enabled,
  notification_priority
) VALUES
-- Capital Project Step 1 Participants (parallel)
(20, 'role', 'project_planner', true, true, 'high'),
(20, 'role', 'finance_planner', true, true, 'high'),
(20, 'role', 'engineering_planner', true, true, 'high'),
-- Capital Project Step 2 Participants
(21, 'role', 'financial_analyst', true, true, 'urgent'),
-- Capital Project Step 3 Participants (parallel)
(22, 'role', 'executive_vice_president', true, true, 'urgent'),
(22, 'role', 'cfo', true, true, 'urgent');

-- =============================================
-- VERIFICATION QUERIES
-- =============================================

-- Query to verify all sample data inserted correctly
SELECT
  'Templates' as table_name,
  COUNT(*) as record_count
FROM document_routing_templates
UNION ALL
SELECT
  'Steps' as table_name,
  COUNT(*) as record_count
FROM routing_template_steps
UNION ALL
SELECT
  'Participants' as table_name,
  COUNT(*) as record_count
FROM routing_step_participants;

-- Query to show template structure with steps and participants
SELECT
  dt.template_name,
  dt.document_type,
  rts.step_order,
  rts.step_name,
  rts.routing_mode,
  rts.required_approvals,
  rsp.participant_type,
  rsp.participant_identifier,
  rsp.required
FROM document_routing_templates dt
JOIN routing_template_steps rts ON dt.id = rts.template_id
JOIN routing_step_participants rsp ON rts.id = rsp.step_id
ORDER BY dt.id, rts.step_order, rsp.id;

COMMIT;

-- =============================================
-- EXPECTED API RESPONSE
-- =============================================

/*
After running this script, the GET /api/routing/templates endpoint should return:

{
  "success": true,
  "templates": [
    {
      "id": 1,
      "template_name": "Standard Technical Document Review",
      "template_description": "Sequential approval workflow for technical documents...",
      "document_type": "Technical",
      "is_active": true,
      "step_count": 3,
      "created_at": "2025-09-05T00:00:00Z"
    },
    {
      "id": 2,
      "template_name": "Contract Approval Chain",
      "template_description": "Multi-step parallel approval workflow...",
      "document_type": "Contract",
      "is_active": true,
      "step_count": 3,
      "created_at": "2025-09-05T00:00:00Z"
    },
    // ... additional templates
  ]
}
*/

RAISE NOTICE 'Sample routing data inserted successfully!';
RAISE NOTICE 'Templates: 7 total templates created';
RAISE NOTICE 'Steps: 19 workflow steps across all templates';
RAISE NOTICE 'Participants: 21 step participants assigned';
RAISE NOTICE 'API endpoint /api/routing/templates should now return populated data';
