/**
 * Enhanced Routing System Database Schema
 * Extends existing approval workflows with comprehensive document routing capabilities
 *
 * Features:
 * - Advanced workflow templates and dynamic routing rules
 * - Multi-department collaboration workflows
 * - Parallel and sequential routing with escalation
 * - Document tracking and notification system
 * - Integrates with existing approval system
 */

-- =============================================
-- ENHANCED ROUTING SYSTEM TABLES
-- =============================================

-- Document routing templates (reusable workflow patterns)
CREATE TABLE IF NOT EXISTS document_routing_templates (
  id BIGSERIAL PRIMARY KEY,
  template_name VARCHAR(200) NOT NULL,
  template_description TEXT,
  document_type VARCHAR(100), -- Technical, Contract, Financial, etc.
  organization_id BIGINT,
  creator_id UUID REFERENCES user_management(user_id),
  is_active BOOLEAN DEFAULT true,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual steps in routing templates
CREATE TABLE IF NOT EXISTS routing_template_steps (
  id BIGSERIAL PRIMARY KEY,
  template_id BIGINT REFERENCES document_routing_templates(id) ON DELETE CASCADE,
  step_order INTEGER NOT NULL,
  step_name VARCHAR(200) NOT NULL,
  step_description TEXT,
  step_type VARCHAR(50) NOT NULL, -- approval, review, signing, collaboration
  routing_mode VARCHAR(20) NOT NULL DEFAULT 'sequential', -- sequential, parallel, any
  required_approvals INTEGER DEFAULT 1, -- for parallel mode, how many approvers needed
  deadline_hours INTEGER, -- SLA deadline for this step
  escalate_after_hours INTEGER, -- auto-escalation after delay
  escalate_to_role VARCHAR(100), -- role to escalate to
  is_optional BOOLEAN DEFAULT false,
  auto_advance BOOLEAN DEFAULT false, -- advance without manual action
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Approvers/reviewers assigned per template step
CREATE TABLE IF NOT EXISTS routing_step_participants (
  id BIGSERIAL PRIMARY KEY,
  step_id BIGINT REFERENCES routing_template_steps(id) ON DELETE CASCADE,
  participant_type VARCHAR(20) NOT NULL, -- role, user, department
  participant_identifier VARCHAR(200), -- role_name, user_id, dept_name
  required BOOLEAN DEFAULT true,
  notification_enabled BOOLEAN DEFAULT true,
  notification_priority VARCHAR(20) DEFAULT 'normal', -- low, normal, high, urgent
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Active document routing workflows (instances of templates)
CREATE TABLE IF NOT EXISTS document_routing_workflows (
  id BIGSERIAL PRIMARY KEY,
  document_id UUID REFERENCES a_00900_doccontrol_documents(id),
  version_id BIGINT REFERENCES a_00900_doccontrol_document_versions(id),
  template_id BIGINT REFERENCES document_routing_templates(id),
  workflow_name VARCHAR(300),
  workflow_status VARCHAR(50) DEFAULT 'active', -- active, completed, cancelled, paused
  current_step_order INTEGER DEFAULT 1,
  initiated_by UUID REFERENCES user_management(user_id),
  deadline TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual routing steps in active workflows
CREATE TABLE IF NOT EXISTS workflow_routing_steps (
  id BIGSERIAL PRIMARY KEY,
  workflow_id BIGINT REFERENCES document_routing_workflows(id) ON DELETE CASCADE,
  step_id BIGINT REFERENCES routing_template_steps(id),
  step_order INTEGER NOT NULL,
  step_name VARCHAR(200) NOT NULL,
  step_status VARCHAR(50) DEFAULT 'pending', -- pending, active, completed, skipped, failed
  routing_mode VARCHAR(20) DEFAULT 'sequential',
  required_actions INTEGER DEFAULT 1,
  completed_actions INTEGER DEFAULT 0,
  deadline TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  esculated_at TIMESTAMPTZ,
  escalated_to VARCHAR(200),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual actions within routing steps
CREATE TABLE IF NOT EXISTS routing_step_actions (
  id BIGSERIAL PRIMARY KEY,
  routing_step_id BIGINT REFERENCES workflow_routing_steps(id) ON DELETE CASCADE,
  participant_id UUID REFERENCES user_management(user_id),
  participant_role VARCHAR(100),
  action_type VARCHAR(50) NOT NULL, -- approve, reject, review, forward, escalate
  action_status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed
  action_comment TEXT,
  action_data JSONB, -- additional action-specific data
  deadline TIMESTAMPTZ,
  reminded_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Document routing history for complete audit trail
CREATE TABLE IF NOT EXISTS document_routing_history (
  id BIGSERIAL PRIMARY KEY,
  workflow_id BIGINT REFERENCES document_routing_workflows(id) ON DELETE CASCADE,
  document_id UUID REFERENCES a_00900_doccontrol_documents(id),
  version_id BIGINT REFERENCES a_00900_doccontrol_document_versions(id),
  action_type VARCHAR(100) NOT NULL,
  action_description TEXT,
  actor_id UUID REFERENCES user_management(user_id),
  actor_role VARCHAR(100),
  old_status VARCHAR(50),
  new_status VARCHAR(50),
  step_name VARCHAR(200),
  action_metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notification queue for routing system
CREATE TABLE IF NOT EXISTS routing_notifications (
  id BIGSERIAL PRIMARY KEY,
  workflow_id BIGINT REFERENCES document_routing_workflows(id) ON DELETE CASCADE,
  routing_step_id BIGINT REFERENCES workflow_routing_steps(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES user_management(user_id),
  recipient_role VARCHAR(100),
  notification_type VARCHAR(50) NOT NULL, -- action_required, deadline, escalation, reminder
  notification_priority VARCHAR(20) DEFAULT 'normal',
  subject VARCHAR(300),
  message TEXT,
  notification_data JSONB,
  sent BOOLEAN DEFAULT false,
  sent_at TIMESTAMPTZ,
  read_at TIMESTAMPTZ,
  response_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ENHANCED ROUTING SYSTEM INDEXES
-- =============================================

-- Performance indexes for active workflow queries
CREATE INDEX IF NOT EXISTS idx_routing_workflows_status ON document_routing_workflows(workflow_status);
CREATE INDEX IF NOT EXISTS idx_routing_workflows_document ON document_routing_workflows(document_id);
CREATE INDEX IF NOT EXISTS idx_routing_workflows_template ON document_routing_workflows(template_id);
CREATE INDEX IF NOT EXISTS idx_routing_workflows_deadline ON document_routing_workflows(deadline);
CREATE INDEX IF NOT EXISTS idx_routing_workflows_current_step ON document_routing_workflows(current_step_order);

-- Step performance indexes
CREATE INDEX IF NOT EXISTS idx_workflow_steps_workflow ON workflow_routing_steps(workflow_id);
CREATE INDEX IF NOT EXISTS idx_workflow_steps_status ON workflow_routing_steps(step_status);
CREATE INDEX IF NOT EXISTS idx_workflow_steps_deadline ON workflow_routing_steps(deadline);

-- Action tracking indexes
CREATE INDEX IF NOT EXISTS idx_routing_actions_step ON routing_step_actions(routing_step_id);
CREATE INDEX IF NOT EXISTS idx_routing_actions_participant ON routing_step_actions(participant_id);
CREATE INDEX IF NOT EXISTS idx_routing_actions_status ON routing_step_actions(action_status);

-- History and audit indexes
CREATE INDEX IF NOT EXISTS idx_routing_history_workflow ON document_routing_history(workflow_id);
CREATE INDEX IF NOT EXISTS idx_routing_history_document ON document_routing_history(document_id);
CREATE INDEX IF NOT EXISTS idx_routing_history_actor ON document_routing_history(actor_id);
CREATE INDEX IF NOT EXISTS idx_routing_history_created ON document_routing_history(created_at);

-- Notification management indexes
CREATE INDEX IF NOT EXISTS idx_routing_notifications_recipient ON routing_notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_routing_notifications_sent ON routing_notifications(sent);
CREATE INDEX IF NOT EXISTS idx_routing_notifications_created ON routing_notifications(created_at);

-- Template usage indexes
CREATE INDEX IF NOT EXISTS idx_routing_template_steps_template ON routing_template_steps(template_id);
CREATE INDEX IF NOT EXISTS idx_routing_step_participants_step ON routing_step_participants(step_id);

-- =============================================
-- ENHANCED ROUTING SYSTEM FUNCTIONS
-- =============================================

-- Function to initiate a new routing workflow
CREATE OR REPLACE FUNCTION fn_routing_initiate_workflow(
  p_document_id UUID,
  p_version_id BIGINT,
  p_template_id BIGINT,
  p_initiator_id UUID,
  p_workflow_name VARCHAR(300) DEFAULT NULL,
  p_deadline TIMESTAMPTZ DEFAULT NULL
)
RETURNS BIGINT AS $$
DECLARE
  v_workflow_id BIGINT;
  v_step_record RECORD;
BEGIN
  -- Create workflow record
  INSERT INTO document_routing_workflows (
    document_id,
    version_id,
    template_id,
    workflow_name,
    workflow_status,
    current_step_order,
    initiated_by,
    deadline,
    created_at,
    updated_at
  ) VALUES (
    p_document_id,
    p_version_id,
    p_template_id,
    COALESCE(p_workflow_name, 'Document Routing Workflow'),
    'active',
    1,
    p_initiator_id,
    p_deadline,
    NOW(),
    NOW()
  ) RETURNING id INTO v_workflow_id;

  -- Log initiation action
  INSERT INTO document_routing_history (
    workflow_id,
    document_id,
    version_id,
    action_type,
    action_description,
    actor_id,
    old_status,
    new_status,
    step_name,
    action_metadata,
    created_at
  ) VALUES (
    v_workflow_id,
    p_document_id,
    p_version_id,
    'workflow_initiated',
    'Routing workflow initiated',
    p_initiator_id,
    NULL,
    'active',
    'Workflow Start',
    jsonb_build_object(
      'template_id', p_template_id,
      'deadline', p_deadline
    ),
    NOW()
  );

  -- Copy template steps to active workflow steps
  INSERT INTO workflow_routing_steps (
    workflow_id,
    step_id,
    step_order,
    step_name,
    step_status,
    routing_mode,
    required_actions,
    deadline,
    created_at
  )
  SELECT
    v_workflow_id,
    rts.id,
    rts.step_order,
    rts.step_name,
    CASE WHEN rts.step_order = 1 THEN 'active' ELSE 'pending' END,
    rts.routing_mode,
    COALESCE(rsp.required_count, rts.required_approvals, 1),
    CASE
      WHEN rts.deadline_hours IS NOT NULL THEN NOW() + INTERVAL '1 hour' * rts.deadline_hours
      WHEN p_deadline IS NOT NULL THEN p_deadline
      ELSE NULL
    END,
    NOW()
  FROM routing_template_steps rts
  LEFT JOIN (
    SELECT step_id, COUNT(*) as required_count
    FROM routing_step_participants
    WHERE required = true
    GROUP BY step_id
  ) rsp ON rsp.step_id = rts.id
  WHERE rts.template_id = p_template_id
  ORDER BY rts.step_order;

  -- Create actions for first step
  INSERT INTO routing_step_actions (
    routing_step_id,
    participant_id,
    participant_role,
    action_type,
    action_status,
    deadline,
    created_at
  )
  SELECT
    wrs.id,
    CASE
      WHEN rsp.participant_type = 'user' THEN rsp.participant_identifier::UUID
      ELSE NULL
    END,
    CASE
      WHEN rsp.participant_type = 'role' THEN rsp.participant_identifier
      ELSE NULL
    END,
    'review', -- Default action type
    'pending',
    wrs.deadline,
    NOW()
  FROM workflow_routing_steps wrs
  JOIN routing_step_participants rsp ON rsp.step_id = wrs.step_id
  WHERE wrs.workflow_id = v_workflow_id
  AND wrs.step_order = 1
  AND rsp.required = true;

  RETURN v_workflow_id;

END;
$$ LANGUAGE plpgsql;

-- Function to advance workflow to next step
CREATE OR REPLACE FUNCTION fn_routing_advance_workflow(
  p_workflow_id BIGINT,
  p_advance_by UUID
)
RETURNS VOID AS $$
DECLARE
  v_current_step_order INTEGER;
  v_next_step_order INTEGER;
  v_workflow_status VARCHAR(50);
  v_all_steps_completed BOOLEAN;
BEGIN
  -- Get current workflow state
  SELECT
    current_step_order,
    workflow_status
  INTO v_current_step_order, v_workflow_status
  FROM document_routing_workflows
  WHERE id = p_workflow_id;

  -- Don't advance if workflow is not active
  IF v_workflow_status != 'active' THEN
    RETURN;
  END IF;

  -- Check if all actions in current step are completed
  SELECT bool_and(CASE
    WHEN routing_mode = 'parallel' AND completed_actions >= required_actions THEN true
    WHEN routing_mode = 'sequential' AND (
      SELECT bool_and(rsa.action_status = 'completed')
      FROM routing_step_actions rsa
      WHERE rsa.routing_step_id = wrs.id
    ) THEN true
    WHEN routing_mode = 'any' AND completed_actions >= 1 THEN true
    ELSE false
  END)
  INTO v_all_steps_completed
  FROM workflow_routing_steps wrs
  WHERE wrs.workflow_id = p_workflow_id
  AND wrs.step_order = v_current_step_order;

  -- If current step is not completed, don't advance
  IF NOT v_all_steps_completed THEN
    RETURN;
  END IF;

  -- Mark current step as completed
  UPDATE workflow_routing_steps
  SET
    step_status = 'completed',
    completed_at = NOW(),
    updated_at = NOW()
  WHERE workflow_id = p_workflow_id
  AND step_order = v_current_step_order;

  -- Check if there are more steps
  v_next_step_order := v_current_step_order + 1;

  IF EXISTS (
    SELECT 1 FROM workflow_routing_steps
    WHERE workflow_id = p_workflow_id
    AND step_order = v_next_step_order
  ) THEN
    -- Advance to next step
    UPDATE document_routing_workflows
    SET
      current_step_order = v_next_step_order,
      updated_at = NOW()
    WHERE id = p_workflow_id;

    -- Activate next step
    UPDATE workflow_routing_steps
    SET
      step_status = 'active',
      started_at = NOW(),
      updated_at = NOW()
    WHERE workflow_id = p_workflow_id
    AND step_order = v_next_step_order;

    -- Create actions for next step
    INSERT INTO routing_step_actions (
      routing_step_id,
      participant_id,
      participant_role,
      action_type,
      action_status,
      deadline,
      created_at
    )
    SELECT
      wrs.id,
      CASE
        WHEN rsp.participant_type = 'user' THEN rsp.participant_identifier::UUID
        ELSE NULL
      END,
      CASE
        WHEN rsp.participant_type = 'role' THEN rsp.participant_identifier
        ELSE NULL
      END,
      'review',
      'pending',
      wrs.deadline,
      NOW()
    FROM workflow_routing_steps wrs
    JOIN routing_step_participants rsp ON rsp.step_id = wrs.step_id
    WHERE wrs.workflow_id = p_workflow_id
    AND wrs.step_order = v_next_step_order
    AND rsp.required = true;

  ELSE
    -- No more steps, complete workflow
    UPDATE document_routing_workflows
    SET
      workflow_status = 'completed',
      completed_at = NOW(),
      updated_at = NOW()
    WHERE id = p_workflow_id;
  END IF;

  -- Log advancement action
  INSERT INTO document_routing_history (
    workflow_id,
    document_id,
    version_id,
    action_type,
    action_description,
    actor_id,
    new_status,
    step_name,
    created_at
  )
  SELECT
    drw.id,
    drw.document_id,
    drw.version_id,
    CASE WHEN v_next_step_order IS NULL THEN 'workflow_completed' ELSE 'step_advanced' END,
    CASE
      WHEN v_next_step_order IS NULL THEN 'Workflow completed successfully'
      ELSE 'Advanced to step ' || v_next_step_order
    END,
    p_advance_by,
    CASE WHEN v_next_step_order IS NULL THEN 'completed' ELSE 'active' END,
    CASE WHEN v_next_step_order IS NULL THEN 'Workflow Complete' ELSE 'Step ' || v_next_step_order END,
    NOW()
  FROM document_routing_workflows drw
  WHERE drw.id = p_workflow_id;

END;
$$ LANGUAGE plpgsql;

-- Function to get workflow status and progress
CREATE OR REPLACE FUNCTION fn_routing_get_workflow_status(
  p_workflow_id BIGINT
)
RETURNS TABLE(
  workflow_status VARCHAR(50),
  current_step_order INTEGER,
  total_steps INTEGER,
  completed_steps INTEGER,
  current_step_name VARCHAR(200),
  deadline TIMESTAMPTZ,
  next_deadline TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    drw.workflow_status,
    drw.current_step_order,
    COUNT(wrs.*)::INTEGER as total_steps,
    COUNT(CASE WHEN wrs.step_status = 'completed' THEN 1 END)::INTEGER as completed_steps,
    wrs_current.step_name as current_step_name,
    drw.deadline,
    wrs_current.deadline as next_deadline
  FROM document_routing_workflows drw
  LEFT JOIN workflow_routing_steps wrs ON wrs.workflow_id = drw.id
  LEFT JOIN workflow_routing_steps wrs_current ON wrs_current.workflow_id = drw.id
                                                    AND wrs_current.step_order = drw.current_step_order
  WHERE drw.id = p_workflow_id
  GROUP BY drw.id, drw.workflow_status, drw.current_step_order, drw.deadline,
           wrs_current.step_name, wrs_current.deadline;
END;
$$ LANGUAGE plpgsql;

-- Function to create routing notifications
CREATE OR REPLACE FUNCTION fn_routing_create_notification(
  p_workflow_id BIGINT,
  p_routing_step_id BIGINT,
  p_recipient_id UUID,
  p_notification_type VARCHAR(50),
  p_subject VARCHAR(300),
  p_message TEXT,
  p_priority VARCHAR(20) DEFAULT 'normal'
)
RETURNS BIGINT AS $$
DECLARE
  v_notification_id BIGINT;
BEGIN
  INSERT INTO routing_notifications (
    workflow_id,
    routing_step_id,
    recipient_id,
    notification_type,
    notification_priority,
    subject,
    message,
    created_at,
    updated_at
  ) VALUES (
    p_workflow_id,
    p_routing_step_id,
    p_recipient_id,
    p_notification_type,
    p_priority,
    p_subject,
    p_message,
    NOW(),
    NOW()
  ) RETURNING id INTO v_notification_id;

  RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- SAMPLE DATA AND TESTING
-- =============================================

-- Insert sample routing templates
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
  'Standard approval workflow for technical documents with engineering review',
  'Technical',
  NULL,
  (SELECT user_id FROM user_management LIMIT 1),
  true,
  false
), (
  'Contract Approval Chain',
  'Multi-step approval workflow for contracts with legal and financial review',
  'Contract',
  NULL,
  (SELECT user_id FROM user_management LIMIT 1),
  true,
  false
), (
  'Project Change Request',
  'Parallel approval workflow for project change requests',
  'Project',
  NULL,
  (SELECT user_id FROM user_management LIMIT 1),
  true,
  false
);

-- Insert sample template steps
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
  escalate_to_role
) VALUES
(1, 1, 'Initial Technical Review', 'Review by technical expert', 'review', 'sequential', 1, 24, 48, 'senior_engineer'),
(1, 2, 'Engineering Manager Approval', 'Approval by engineering manager', 'approval', 'sequential', 1, 12, 24, 'engineering_director'),
(2, 1, 'Legal Review', 'Review by legal department', 'review', 'parallel', 1, 48, 72, 'general_counsel'),
(2, 2, 'Financial Review', 'Financial approval review', 'approval', 'parallel', 1, 24, 48, 'finance_director'),
(2, 3, 'Executive Approval', 'Final executive approval', 'approval', 'sequential', 1, 12, 24, 'ceo'),
(3, 1, 'Parallel Review Cycle', 'Concurrent review by project manager, client, and technical lead', 'review', 'parallel', 2, 72, 96, 'project_director');

-- Create base indexes for new tables
CREATE INDEX IF NOT EXISTS idx_templates_active ON document_routing_templates(is_active);
CREATE INDEX IF NOT EXISTS idx_templates_type ON document_routing_templates(document_type);

COMMIT;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Enhanced Routing System schema created successfully!';
  RAISE NOTICE 'Tables: document_routing_templates, routing_template_steps, routing_step_participants';
  RAISE NOTICE 'Tables: document_routing_workflows, workflow_routing_steps, routing_step_actions';
  RAISE NOTICE 'Tables: document_routing_history, routing_notifications';
  RAISE NOTICE 'Functions: fn_routing_initiate_workflow, fn_routing_advance_workflow';
  RAISE NOTICE 'Functions: fn_routing_get_workflow_status, fn_routing_create_notification';
  RAISE NOTICE 'Sample templates and steps created for testing';
END $$;
