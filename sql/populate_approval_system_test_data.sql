-- Enterprise Approval System Test Data Population
-- Creation sequence: 3 of 4 (Approval System Test Data)
-- Run AFTER: create_approval_system_tables.sql

-- =====================================================
-- ENTERPRISE APPROVAL SYSTEM TEST DATA POPULATION
-- =====================================================

-- Clear existing test data (if any)
DELETE FROM approval_workflow_templates WHERE name LIKE 'Test%';
DELETE FROM approval_instances WHERE document_reference LIKE 'TEST-%';
DELETE FROM internal_notifications WHERE title LIKE 'Test%';

-- =====================================================
-- 1. APPROVAL WORKFLOW TEMPLATES
-- =====================================================

INSERT INTO approval_workflow_templates (
    id,
    name,
    department,
    document_type,
    approval_matrix,
    conditions,
    requires_esignature,
    escalation_hours,
    created_by,
    updated_by
) VALUES 
-- PROCUREMENT TEMPLATES
(
    '11111111-2222-3333-4444-555555555555',
    'Test RFQ Approval Workflow',
    'procurement',
    'rfq',
    '{
        "steps": [
            {"role": "procurement_manager", "name": "Procurement Manager Review", "required": true, "escalation_hours": 24},
            {"role": "finance_director", "name": "Finance Director Approval", "required": true, "escalation_hours": 48}
        ]
    }'::jsonb,
    '{
        "amount_thresholds": [
            {"min": 0, "max": 10000, "approval_matrix": {"steps": [{"role": "procurement_manager", "required": true}]}},
            {"min": 10000, "max": 50000, "approval_matrix": {"steps": [{"role": "procurement_manager", "required": true}, {"role": "finance_director", "required": true}]}},
            {"min": 50000, "approval_matrix": {"steps": [{"role": "procurement_manager", "required": true}, {"role": "finance_director", "required": true}, {"role": "managing_director", "required": true}]}}
        ]
    }'::jsonb,
    true,
    48,
    '99999999-9999-9999-9999-999999999999',
    '99999999-9999-9999-9999-999999999999'
),
(
    '22222222-3333-4444-5555-666666666666',
    'Test Purchase Order Approval',
    'procurement',
    'purchase_order',
    '{
        "steps": [
            {"role": "procurement_manager", "name": "Procurement Manager Review", "required": true, "escalation_hours": 24},
            {"role": "finance_director", "name": "Finance Approval", "required": true, "escalation_hours": 48}
        ]
    }'::jsonb,
    '{
        "amount_thresholds": [
            {"min": 0, "max": 25000, "approval_matrix": {"steps": [{"role": "procurement_manager", "required": true}]}},
            {"min": 25000, "approval_matrix": {"steps": [{"role": "procurement_manager", "required": true}, {"role": "finance_director", "required": true}]}}
        ]
    }'::jsonb,
    true,
    48,
    '99999999-9999-9999-9999-999999999999',
    '99999999-9999-9999-9999-999999999999'
),

-- SAFETY TEMPLATES
(
    '33333333-4444-5555-6666-777777777777',
    'Test Inspection Report Approval',
    'safety',
    'inspection_report',
    '{
        "steps": [
            {"role": "safety_officer", "name": "Safety Officer Review", "required": true, "escalation_hours": 24},
            {"role": "hse_manager", "name": "HSE Manager Approval", "required": true, "escalation_hours": 48}
        ]
    }'::jsonb,
    '{
        "risk_levels": [
            {"min": 1, "max": 3, "approval_matrix": {"steps": [{"role": "safety_officer", "required": true}]}},
            {"min": 4, "max": 7, "approval_matrix": {"steps": [{"role": "safety_officer", "required": true}, {"role": "hse_manager", "required": true}]}},
            {"min": 8, "max": 10, "approval_matrix": {"steps": [{"role": "safety_officer", "required": true}, {"role": "hse_manager", "required": true}, {"role": "managing_director", "required": true}]}}
        ]
    }'::jsonb,
    true,
    24,
    '88888888-8888-8888-8888-888888888888',
    '88888888-8888-8888-8888-888888888888'
),
(
    'template-safety-incident',
    'Test Safety Incident Report',
    'safety',
    'incident_report',
    '{
        "steps": [
            {"role": "safety_officer", "name": "Initial Safety Review", "required": true, "escalation_hours": 2},
            {"role": "hse_manager", "name": "HSE Investigation", "required": true, "escalation_hours": 24},
            {"role": "operations_director", "name": "Operations Review", "required": true, "escalation_hours": 48}
        ]
    }'::jsonb,
    '{"immediate_escalation": true}'::jsonb,
    true,
    2,
    '88888888-8888-8888-8888-888888888888',
    '88888888-8888-8888-8888-888888888888'
);

-- =====================================================
-- 2. APPROVAL INSTANCES
-- =====================================================

INSERT INTO approval_instances (
    id,
    workflow_template_id,
    document_id,
    document_type,
    document_reference,
    document_title,
    current_step,
    total_steps,
    status,
    priority,
    initiated_by,
    initiated_at,
    due_date,
    metadata,
    notes
) VALUES
-- PROCUREMENT INSTANCES
(
    'inst-rfq-001',
    'template-proc-rfq',
    'doc-rfq-001',
    'rfq',
    'TEST-RFQ-2024-001',
    'Construction Materials RFQ - Office Complex Alpha',
    1,
    2,
    'pending',
    'high',
    '11111111-1111-1111-1111-111111111111',
    '2025-08-28T09:00:00Z',
    '2025-09-15T17:00:00Z',
    '{"department": "procurement", "amount": 125000.00, "supplier_count": 5, "project": "Office Complex Alpha"}'::jsonb,
    'Urgent RFQ for Q4 construction materials. Multiple suppliers to be contacted.'
),
(
    'inst-po-002',
    'template-proc-po',
    'doc-po-002',
    'purchase_order',
    'TEST-PO-2024-002',
    'Office Equipment Purchase Order',
    2,
    2,
    'in_progress',
    'normal',
    '22222222-2222-2222-2222-222222222222',
    '2025-08-27T14:30:00Z',
    '2025-09-10T17:00:00Z',
    '{"department": "procurement", "amount": 35000.00, "supplier": "OfficeMax Ltd", "project": "Residential Tower Beta"}'::jsonb,
    'Standard office equipment for new project phase.'
),
(
    'inst-po-003',
    'template-proc-po',
    'doc-po-003',
    'purchase_order',
    'TEST-PO-2024-003',
    'IT Equipment Purchase - Emergency',
    1,
    1,
    'approved',
    'critical',
    '33333333-3333-3333-3333-333333333333',
    '2025-08-26T16:45:00Z',
    '2025-08-28T17:00:00Z',
    '{"department": "procurement", "amount": 15000.00, "supplier": "TechCorp Solutions", "project": "Industrial Park Gamma"}'::jsonb,
    'Emergency IT equipment replacement for critical project systems.'
),

-- SAFETY INSTANCES
(
    'inst-safety-001',
    'template-safety-insp',
    'doc-insp-001',
    'inspection_report',
    'TEST-INSP-2024-001',
    'Monthly Safety Inspection - Building A',
    1,
    2,
    'pending',
    'normal',
    '44444444-4444-4444-4444-444444444444',
    '2025-08-28T11:15:00Z',
    '2025-09-02T17:00:00Z',
    '{"department": "safety", "risk_level": 5, "inspection_type": "monthly", "findings_count": 3, "location": "Building A"}'::jsonb,
    'Standard monthly inspection with moderate findings requiring attention.'
),
(
    'inst-incident-002',
    'template-safety-incident',
    'doc-incident-002',
    'incident_report',
    'TEST-INC-2024-002',
    'Near Miss Incident - Crane Operation',
    3,
    3,
    'in_progress',
    'critical',
    '55555555-5555-5555-5555-555555555555',
    '2025-08-27T13:20:00Z',
    '2025-08-29T13:20:00Z',
    '{"department": "safety", "incident_type": "near_miss", "severity": "high", "equipment": "crane", "location": "Construction Site B"}'::jsonb,
    'Near miss incident during crane operation. Immediate investigation required.'
),
(
    'inst-safety-003',
    'template-safety-insp',
    'doc-insp-003',
    'inspection_report',
    'TEST-INSP-2024-003',
    'Equipment Inspection - Completed',
    2,
    2,
    'approved',
    'normal',
    '66666666-6666-6666-6666-666666666666',
    '2025-08-25T08:00:00Z',
    '2025-08-30T17:00:00Z',
    '{"department": "safety", "risk_level": 2, "inspection_type": "equipment", "findings_count": 0, "location": "Warehouse C"}'::jsonb,
    'Routine equipment inspection with no findings.'
);

-- =====================================================
-- 3. APPROVAL STEPS
-- =====================================================

INSERT INTO approval_steps (
    id,
    approval_instance_id,
    step_order,
    step_name,
    approver_role,
    approver_user_id,
    status,
    escalation_date,
    is_required,
    is_parallel
) VALUES
-- Steps for TEST-RFQ-2024-001 (pending at step 1)
('step-rfq-001-1', 'inst-rfq-001', 1, 'Procurement Manager Review', 'procurement_manager', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'pending', NOW() + INTERVAL '24 hours', true, false),
('step-rfq-001-2', 'inst-rfq-001', 2, 'Finance Director Approval', 'finance_director', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'pending', NOW() + INTERVAL '48 hours', true, false),

-- Steps for TEST-PO-2024-002 (in progress at step 2)
('step-po-002-1', 'inst-po-002', 1, 'Procurement Manager Review', 'procurement_manager', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'approved', '2025-08-28T10:30:00Z', true, false),
('step-po-002-2', 'inst-po-002', 2, 'Finance Director Approval', 'finance_director', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'pending', NOW() + INTERVAL '24 hours', true, false),

-- Steps for TEST-PO-2024-003 (approved - single step)
('step-po-003-1', 'inst-po-003', 1, 'Procurement Manager Review', 'procurement_manager', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'approved', '2025-08-27T09:00:00Z', true, false),

-- Steps for TEST-INSP-2024-001 (pending at step 1)
('step-insp-001-1', 'inst-safety-001', 1, 'Safety Officer Review', 'safety_officer', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'pending', NOW() + INTERVAL '24 hours', true, false),
('step-insp-001-2', 'inst-safety-001', 2, 'HSE Manager Approval', 'hse_manager', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'pending', NOW() + INTERVAL '48 hours', true, false),

-- Steps for TEST-INC-2024-002 (in progress at step 3)
('step-inc-002-1', 'inst-incident-002', 1, 'Initial Safety Review', 'safety_officer', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'approved', '2025-08-27T15:20:00Z', true, false),
('step-inc-002-2', 'inst-incident-002', 2, 'HSE Investigation', 'hse_manager', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'approved', '2025-08-28T09:45:00Z', true, false),
('step-inc-002-3', 'inst-incident-002', 3, 'Operations Review', 'operations_director', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'pending', NOW() + INTERVAL '24 hours', true, false),

-- Steps for TEST-INSP-2024-003 (approved - completed)
('step-insp-003-1', 'inst-safety-003', 1, 'Safety Officer Review', 'safety_officer', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'approved', '2025-08-25T14:00:00Z', true, false),
('step-insp-003-2', 'inst-safety-003', 2, 'HSE Manager Approval', 'hse_manager', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'approved', '2025-08-26T11:30:00Z', true, false);

-- =====================================================
-- 4. INTERNAL NOTIFICATIONS
-- =====================================================

INSERT INTO internal_notifications (
    id,
    user_id,
    type,
    category,
    title,
    message,
    approval_instance_id,
    approval_step_id,
    priority,
    is_read,
    action_required,
    action_url
) VALUES
-- Notifications for pending approvals
('notif-001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'approval_request', 'approval', 'Test Approval Required: TEST-RFQ-2024-001', 'You have a new RFQ waiting for your approval. Construction Materials RFQ - Office Complex Alpha.', 'inst-rfq-001', 'step-rfq-001-1', 'high', false, true, '/approvals/inst-rfq-001/step/step-rfq-001-1'),
('notif-002', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'approval_request', 'approval', 'Test Approval Required: TEST-PO-2024-002', 'You have a new purchase order waiting for your approval. Office Equipment Purchase Order.', 'inst-po-002', 'step-po-002-2', 'normal', false, true, '/approvals/inst-po-002/step/step-po-002-2'),
('notif-003', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'approval_request', 'approval', 'Test Safety Inspection Review: TEST-INSP-2024-001', 'You have a safety inspection report waiting for your review. Monthly Safety Inspection - Building A.', 'inst-safety-001', 'step-insp-001-1', 'normal', false, true, '/approvals/inst-safety-001/step/step-insp-001-1'),
('notif-004', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'approval_request', 'approval', 'Test CRITICAL: Incident Review Required - TEST-INC-2024-002', 'CRITICAL: You have a safety incident requiring immediate review. Near Miss Incident - Crane Operation.', 'inst-incident-002', 'step-inc-002-3', 'critical', false, true, '/approvals/inst-incident-002/step/step-inc-002-3'),

-- Completion notifications
('notif-005', '33333333-3333-3333-3333-333333333333', 'completed', 'approval', 'Test Approval Complete: TEST-PO-2024-003', 'Your purchase order TEST-PO-2024-003 has been fully approved and is ready for processing.', 'inst-po-003', null, 'normal', true, false, null),
('notif-006', '66666666-6666-6666-6666-666666666666', 'completed', 'approval', 'Test Inspection Approved: TEST-INSP-2024-003', 'Your safety inspection report TEST-INSP-2024-003 has been approved with no findings.', 'inst-safety-003', null, 'normal', false, false, null),

-- System notifications
('notif-007', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'escalation', 'system', 'Test Escalation Warning: TEST-RFQ-2024-001', 'The RFQ approval TEST-RFQ-2024-001 is approaching its escalation deadline. Please review urgently.', 'inst-rfq-001', 'step-rfq-001-1', 'high', false, true, '/approvals/inst-rfq-001/step/step-rfq-001-1');

-- =====================================================
-- 5. E-SIGNATURE AUDIT TRAIL
-- =====================================================

INSERT INTO esignature_audit (
    id,
    approval_step_id,
    approval_instance_id,
    signer_user_id,
    signature_method,
    signature_data,
    signature_hash,
    ip_address,
    user_agent,
    document_hash,
    document_version,
    signed_at
) VALUES
-- Signatures for approved steps
('sig-001', 'step-po-002-1', 'inst-po-002', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'typed_name', '{"typed_name": "Alex Procurement", "timestamp": "2025-08-28T10:30:00Z"}'::jsonb, 'hash_po_002_1_signature', '192.168.1.101', 'Mozilla/5.0 Test Browser', 'hash_po_002_document', 'v1.0', '2025-08-28T10:30:00Z'),
('sig-002', 'step-po-003-1', 'inst-po-003', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'digital_signature', '{"certificate_id": "cert_123", "signature_data": "encrypted_signature"}'::jsonb, 'hash_po_003_1_signature', '192.168.1.101', 'Mozilla/5.0 Test Browser', 'hash_po_003_document', 'v1.0', '2025-08-27T09:00:00Z'),
('sig-003', 'step-inc-002-1', 'inst-incident-002', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'typed_name', '{"typed_name": "Chris SafetyOfficer", "timestamp": "2025-08-27T15:20:00Z"}'::jsonb, 'hash_inc_002_1_signature', '192.168.1.103', 'Mozilla/5.0 Test Browser', 'hash_inc_002_document', 'v1.0', '2025-08-27T15:20:00Z'),
('sig-004', 'step-inc-002-2', 'inst-incident-002', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'typed_name', '{"typed_name": "Dana HSEManager", "timestamp": "2025-08-28T09:45:00Z"}'::jsonb, 'hash_inc_002_2_signature', '192.168.1.104', 'Mozilla/5.0 Test Browser', 'hash_inc_002_document', 'v1.0', '2025-08-28T09:45:00Z'),
('sig-005', 'step-insp-003-1', 'inst-safety-003', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'digital_signature', '{"certificate_id": "cert_456", "signature_data": "encrypted_safety_signature"}'::jsonb, 'hash_insp_003_1_signature', '192.168.1.103', 'Mozilla/5.0 Test Browser', 'hash_insp_003_document', 'v1.0', '2025-08-25T14:00:00Z'),
('sig-006', 'step-insp-003-2', 'inst-safety-003', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'typed_name', '{"typed_name": "Dana HSEManager", "timestamp": "2025-08-26T11:30:00Z"}'::jsonb, 'hash_insp_003_2_signature', '192.168.1.104', 'Mozilla/5.0 Test Browser', 'hash_insp_003_document', 'v1.0', '2025-08-26T11:30:00Z');

-- =====================================================
-- 6. APPROVAL DELEGATIONS
-- =====================================================

INSERT INTO approval_delegations (
    id,
    delegator_user_id,
    delegate_user_id,
    role_filter,
    department_filter,
    start_date,
    end_date,
    is_active,
    reason
) VALUES
-- Active delegations
('deleg-001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'ffffffff-ffff-ffff-ffff-ffffffffffff', 'procurement_manager', 'procurement', '2025-08-25T00:00:00Z', '2025-09-05T23:59:59Z', true, 'Test vacation delegation - procurement manager duties'),
('deleg-002', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'gggggggg-gggg-gggg-gggg-gggggggggggg', 'safety_officer', 'safety', '2025-08-28T00:00:00Z', '2025-08-30T23:59:59Z', true, 'Test training delegation - safety officer coverage'),

-- Expired delegations
('deleg-003', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'hhhhhhhh-hhhh-hhhh-hhhh-hhhhhhhhhhhh', 'finance_director', 'procurement', '2025-08-15T00:00:00Z', '2025-08-20T23:59:59Z', false, 'Test conference delegation - finance approval coverage');

-- =====================================================
-- 7. APPROVAL HISTORY LOG
-- =====================================================

INSERT INTO approval_history_log (
    id,
    approval_instance_id,
    approval_step_id,
    action,
    actor_user_id,
    target_user_id,
    old_values,
    new_values,
    comments,
    ip_address,
    user_agent
) VALUES
-- History for completed actions
('hist-001', 'inst-po-002', 'step-po-002-1', 'approved', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', null, '{"status": "pending"}'::jsonb, '{"status": "approved", "approved_at": "2025-08-28T10:30:00Z"}'::jsonb, 'Test approval - standard office equipment procurement', '192.168.1.101', 'Mozilla/5.0 Test Browser'),
('hist-002', 'inst-po-003', 'step-po-003-1', 'approved', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', null, '{"status": "pending"}'::jsonb, '{"status": "approved", "approved_at": "2025-08-27T09:00:00Z"}'::jsonb, 'Test emergency approval - IT equipment replacement', '192.168.1.101', 'Mozilla/5.0 Test Browser'),
('hist-003', 'inst-incident-002', 'step-inc-002-1', 'approved', 'cccccccc-cccc-cccc-cccc-cccccccccccc', null, '{"status": "pending"}'::jsonb, '{"status": "approved", "approved_at": "2025-08-27T15:20:00Z"}'::jsonb, 'Test initial safety review completed - crane incident', '192.168.1.103', 'Mozilla/5.0 Test Browser'),
('hist-004', 'inst-incident-002', 'step-inc-002-2', 'approved', 'dddddddd-dddd-dddd-dddd-dddddddddddd', null, '{"status": "pending"}'::jsonb, '{"status": "approved", "approved_at": "2025-08-28T09:45:00Z"}'::jsonb, 'Test HSE investigation completed - recommended safety training', '192.168.1.104', 'Mozilla/5.0 Test Browser'),
('hist-005', 'inst-safety-003', 'step-insp-003-1', 'approved', 'cccccccc-cccc-cccc-cccc-cccccccccccc', null, '{"status": "pending"}'::jsonb, '{"status": "approved", "approved_at": "2025-08-25T14:00:00Z"}'::jsonb, 'Test equipment inspection - no findings', '192.168.1.103', 'Mozilla/5.0 Test Browser'),
('hist-006', 'inst-safety-003', 'step-insp-003-2', 'approved', 'dddddddd-dddd-dddd-dddd-dddddddddddd', null, '{"status": "pending"}'::jsonb, '{"status": "approved", "approved_at": "2025-08-26T11:30:00Z"}'::jsonb, 'Test final approval - equipment in good condition', '192.168.1.104', 'Mozilla/5.0 Test Browser'),

-- Creation history
('hist-007', 'inst-rfq-001', null, 'created', '11111111-1111-1111-1111-111111111111', null, null, '{"status": "pending", "document_reference": "TEST-RFQ-2024-001"}'::jsonb, 'Test RFQ created for construction materials', '192.168.1.105', 'Mozilla/5.0 Test Browser'),
('hist-008', 'inst-po-002', null, 'created', '22222222-2222-2222-2222-222222222222', null, null, '{"status": "pending", "document_reference": "TEST-PO-2024-002"}'::jsonb, 'Test purchase order created for office equipment', '192.168.1.106', 'Mozilla/5.0 Test Browser'),
('hist-009', 'inst-incident-002', null, 'created', '55555555-5555-5555-5555-555555555555', null, null, '{"status": "pending", "document_reference": "TEST-INC-2024-002"}'::jsonb, 'Test safety incident reported - crane near miss', '192.168.1.107', 'Mozilla/5.0 Test Browser');

-- =====================================================
-- UPDATE INSTANCES WITH COMPLETION STATUS
-- =====================================================

-- Update completed instances
UPDATE approval_instances SET 
    status = 'approved',
    completed_at = '2025-08-27T10:00:00Z'
WHERE id = 'inst-po-003';

UPDATE approval_instances SET 
    status = 'approved',
    completed_at = '2025-08-26T12:00:00Z'
WHERE id = 'inst-safety-003';

-- Update approval step timestamps and comments
UPDATE approval_steps SET
    decision_date = '2025-08-28T10:30:00Z',
    comments = 'Test approved - within budget and standard procurement guidelines'
WHERE id = 'step-po-002-1';

UPDATE approval_steps SET
    decision_date = '2025-08-27T09:00:00Z',
    comments = 'Test emergency approval granted - critical IT systems'
WHERE id = 'step-po-003-1';

UPDATE approval_steps SET
    decision_date = '2025-08-27T15:20:00Z',
    comments = 'Test initial review complete - no immediate safety concerns, investigation required'
WHERE id = 'step-inc-002-1';

UPDATE approval_steps SET
    decision_date = '2025-08-28T09:45:00Z',
    comments = 'Test investigation complete - recommend additional crane operator training'
WHERE id = 'step-inc-002-2';

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Verify data insertion with summary statistics
DO $$
DECLARE
    template_count INTEGER;
    instance_count INTEGER;
    step_count INTEGER;
    notification_count INTEGER;
    signature_count INTEGER;
    delegation_count INTEGER;
    history_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO template_count FROM approval_workflow_templates WHERE name LIKE 'Test%';
    SELECT COUNT(*) INTO instance_count FROM approval_instances WHERE document_reference LIKE 'TEST-%';
    SELECT COUNT(*) INTO step_count FROM approval_steps WHERE approval_instance_id IN (SELECT id FROM approval_instances WHERE document_reference LIKE 'TEST-%');
    SELECT COUNT(*) INTO notification_count FROM internal_notifications WHERE title LIKE 'Test%';
    SELECT COUNT(*) INTO signature_count FROM esignature_audit WHERE approval_instance_id IN (SELECT id FROM approval_instances WHERE document_reference LIKE 'TEST-%');
    SELECT COUNT(*) INTO delegation_count FROM approval_delegations WHERE delegator_user_id::text LIKE '%-%-%-%-%' AND reason LIKE 'Test%';
    SELECT COUNT(*) INTO history_count FROM approval_history_log WHERE approval_instance_id IN (SELECT id FROM approval_instances WHERE document_reference LIKE 'TEST-%');

    -- Display summary
    RAISE NOTICE '=== ENTERPRISE APPROVAL SYSTEM TEST DATA POPULATION SUMMARY ===';
    RAISE NOTICE 'Workflow Templates Created: %', template_count;
    RAISE NOTICE 'Approval Instances Created: %', instance_count;
    RAISE NOTICE 'Approval Steps Created: %', step_count;
    RAISE NOTICE 'Internal Notifications Created: %', notification_count;
    RAISE NOTICE 'E-Signature Records Created: %', signature_count;
    RAISE NOTICE 'Delegation Records Created: %', delegation_count;
    RAISE NOTICE 'History Log Entries Created: %', history_count;
    RAISE NOTICE '================================================================';
    
    -- Validate critical data
    IF template_count < 4 THEN
        RAISE WARNING 'Expected at least 4 workflow templates, found %', template_count;
    END IF;
    
    IF instance_count < 6 THEN
        RAISE WARNING 'Expected at least 6 approval instances, found %', instance_count;
    END IF;
    
    IF step_count < 12 THEN
        RAISE WARNING 'Expected at least 12 approval steps, found %', step_count;
    END IF;
    
    RAISE NOTICE 'Test data population completed successfully!';
END $$;

-- =====================================================
-- SAMPLE QUERIES FOR TESTING
-- =====================================================

-- Test query: Get all pending approvals for each department
/*
SELECT 
    ai.department,
    ai.document_reference,
    ai.document_title,
    ai.priority,
    ai.due_date,
    as_step.approver_role,
    as_step.escalation_date
FROM approval_instances ai
JOIN approval_steps as_step ON ai.id = as_step.approval_instance_id
WHERE ai.status = 'pending' 
    AND as_step.status = 'pending'
    AND ai.document_reference LIKE 'TEST-%'
ORDER BY ai.priority DESC, ai.due_date ASC;
*/

-- Test query: Get approval workflow status by document
/*
SELECT 
    ai.document_reference,
    ai.document_title,
    ai.status as overall_status,
    ai.current_step,
    ai.total_steps,
    COUNT(as_step.id) as total_steps_created,
    COUNT(CASE WHEN as_step.status = 'approved' THEN 1 END) as approved_steps,
    COUNT(CASE WHEN as_step.status = 'pending' THEN 1 END) as pending_steps
FROM approval_instances ai
LEFT JOIN approval_steps as_step ON ai.id = as_step.approval_instance_id
WHERE ai.document_reference LIKE 'TEST-%'
GROUP BY ai.id, ai.document_reference, ai.document_title, ai.status, ai.current_step, ai.total_steps
ORDER BY ai.document_reference;
*/

-- Test query: Get user notifications by priority
/*
SELECT 
    n.user_id,
    n.priority,
    n.title,
    n.message,
    n.is_read,
    n.action_required,
    n.created_at
FROM internal_notifications n
WHERE n.title LIKE 'Test%'
ORDER BY n.priority DESC, n.created_at DESC;
*/

-- Test query: Get e-signature audit trail
/*
SELECT 
    ai.document_reference,
    as_step.step_name,
    esa.signer_user_id,
    esa.signature_method,
    esa.signed_at,
    esa.ip_address
FROM esignature_audit esa
JOIN approval_steps as_step ON esa.approval_step_id = as_step.id
JOIN approval_instances ai ON esa.approval_instance_id = ai.id
WHERE ai.document_reference LIKE 'TEST-%'
ORDER BY ai.document_reference, as_step.step_order;
*/

-- Test query: Get active delegations
/*
SELECT 
    ad.delegator_user_id,
    ad.delegate_user_id,
    ad.role_filter,
    ad.department_filter,
    ad.start_date,
    ad.end_date,
    ad.reason
FROM approval_delegations ad
WHERE ad.is_active = true
    AND ad.reason LIKE 'Test%'
ORDER BY ad.end_date ASC;
*/

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================
SELECT 'Enterprise Approval System Test Data Population Complete!' as status,
       'Run verification queries above to test the data' as next_steps;
