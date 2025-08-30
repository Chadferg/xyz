-- =====================================================
-- FIX APPROVAL SYSTEM UUID ERRORS
-- This script fixes all string IDs that should be UUIDs in the approval system test data
-- =====================================================

\echo 'Fixing UUID format errors in approval system test data...'

-- Clear existing test data first
DELETE FROM approval_workflow_templates WHERE name LIKE 'Test%';
DELETE FROM approval_instances WHERE document_reference LIKE 'TEST-%';
DELETE FROM internal_notifications WHERE title LIKE 'Test%';

-- =====================================================
-- 1. APPROVAL WORKFLOW TEMPLATES (with proper UUIDs)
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
    '44444444-5555-6666-7777-888888888888',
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
-- 2. APPROVAL INSTANCES (with proper UUIDs)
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
    'aaaaaaaa-1111-2222-3333-444444444444',
    '11111111-2222-3333-4444-555555555555',
    'bbbbbbbb-1111-2222-3333-444444444444',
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
    'aaaaaaaa-2222-3333-4444-555555555555',
    '22222222-3333-4444-5555-666666666666',
    'bbbbbbbb-2222-3333-4444-555555555555',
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
    'aaaaaaaa-3333-4444-5555-666666666666',
    '22222222-3333-4444-5555-666666666666',
    'bbbbbbbb-3333-4444-5555-666666666666',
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
    'aaaaaaaa-4444-5555-6666-777777777777',
    '33333333-4444-5555-6666-777777777777',
    'bbbbbbbb-4444-5555-6666-777777777777',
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
    'aaaaaaaa-5555-6666-7777-888888888888',
    '44444444-5555-6666-7777-888888888888',
    'bbbbbbbb-5555-6666-7777-888888888888',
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
    'aaaaaaaa-6666-7777-8888-999999999999',
    '33333333-4444-5555-6666-777777777777',
    'bbbbbbbb-6666-7777-8888-999999999999',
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
-- 3. APPROVAL STEPS (with proper UUIDs)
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
('cccccccc-1111-2222-3333-444444444444', 'aaaaaaaa-1111-2222-3333-444444444444', 1, 'Procurement Manager Review', 'procurement_manager', '11111111-1111-1111-1111-111111111111', 'pending', NOW() + INTERVAL '24 hours', true, false),
('cccccccc-1111-2222-3333-444444444445', 'aaaaaaaa-1111-2222-3333-444444444444', 2, 'Finance Director Approval', 'finance_director', '99999999-9999-9999-9999-999999999999', 'pending', NOW() + INTERVAL '48 hours', true, false),

-- Steps for TEST-PO-2024-002 (in progress at step 2)
('cccccccc-2222-3333-4444-555555555555', 'aaaaaaaa-2222-3333-4444-555555555555', 1, 'Procurement Manager Review', 'procurement_manager', '11111111-1111-1111-1111-111111111111', 'approved', '2025-08-28T10:30:00Z', true, false),
('cccccccc-2222-3333-4444-555555555556', 'aaaaaaaa-2222-3333-4444-555555555555', 2, 'Finance Director Approval', 'finance_director', '99999999-9999-9999-9999-999999999999', 'pending', NOW() + INTERVAL '24 hours', true, false),

-- Steps for TEST-PO-2024-003 (approved - single step)
('cccccccc-3333-4444-5555-666666666666', 'aaaaaaaa-3333-4444-5555-666666666666', 1, 'Procurement Manager Review', 'procurement_manager', '11111111-1111-1111-1111-111111111111', 'approved', '2025-08-27T09:00:00Z', true, false),

-- Steps for TEST-INSP-2024-001 (pending at step 1)
('cccccccc-4444-5555-6666-777777777777', 'aaaaaaaa-4444-5555-6666-777777777777', 1, 'Safety Officer Review', 'safety_officer', '44444444-4444-4444-4444-444444444444', 'pending', NOW() + INTERVAL '24 hours', true, false),
('cccccccc-4444-5555-6666-777777777778', 'aaaaaaaa-4444-5555-6666-777777777777', 2, 'HSE Manager Approval', 'hse_manager', '88888888-8888-8888-8888-888888888888', 'pending', NOW() + INTERVAL '48 hours', true, false),

-- Steps for TEST-INC-2024-002 (in progress at step 3)
('cccccccc-5555-6666-7777-888888888888', 'aaaaaaaa-5555-6666-7777-888888888888', 1, 'Initial Safety Review', 'safety_officer', '44444444-4444-4444-4444-444444444444', 'approved', '2025-08-27T15:20:00Z', true, false),
('cccccccc-5555-6666-7777-888888888889', 'aaaaaaaa-5555-6666-7777-888888888888', 2, 'HSE Investigation', 'hse_manager', '88888888-8888-8888-8888-888888888888', 'approved', '2025-08-28T09:45:00Z', true, false),
('cccccccc-5555-6666-7777-88888888888a', 'aaaaaaaa-5555-6666-7777-888888888888', 3, 'Operations Review', 'operations_director', '99999999-9999-9999-9999-999999999999', 'pending', NOW() + INTERVAL '24 hours', true, false),

-- Steps for TEST-INSP-2024-003 (approved - completed)
('cccccccc-6666-7777-8888-999999999999', 'aaaaaaaa-6666-7777-8888-999999999999', 1, 'Safety Officer Review', 'safety_officer', '44444444-4444-4444-4444-444444444444', 'approved', '2025-08-25T14:00:00Z', true, false),
('cccccccc-6666-7777-8888-99999999999a', 'aaaaaaaa-6666-7777-8888-999999999999', 2, 'HSE Manager Approval', 'hse_manager', '88888888-8888-8888-8888-888888888888', 'approved', '2025-08-26T11:30:00Z', true, false);

-- =====================================================
-- 4. INTERNAL NOTIFICATIONS (with proper UUIDs)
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
('dddddddd-1111-2222-3333-444444444444', '11111111-1111-1111-1111-111111111111', 'approval_request', 'approval', 'Test Approval Required: TEST-RFQ-2024-001', 'You have a new RFQ waiting for your approval. Construction Materials RFQ - Office Complex Alpha.', 'aaaaaaaa-1111-2222-3333-444444444444', 'cccccccc-1111-2222-3333-444444444444', 'high', false, true, '/approvals/aaaaaaaa-1111-2222-3333-444444444444/step/cccccccc-1111-2222-3333-444444444444'),
('dddddddd-2222-3333-4444-555555555555', '99999999-9999-9999-9999-999999999999', 'approval_request', 'approval', 'Test Approval Required: TEST-PO-2024-002', 'You have a new purchase order waiting for your approval. Office Equipment Purchase Order.', 'aaaaaaaa-2222-3333-4444-555555555555', 'cccccccc-2222-3333-4444-555555555556', 'normal', false, true, '/approvals/aaaaaaaa-2222-3333-4444-555555555555/step/cccccccc-2222-3333-4444-555555555556'),
('dddddddd-4444-5555-6666-777777777777', '44444444-4444-4444-4444-444444444444', 'approval_request', 'approval', 'Test Safety Inspection Review: TEST-INSP-2024-001', 'You have a safety inspection report waiting for your review. Monthly Safety Inspection - Building A.', 'aaaaaaaa-4444-5555-6666-777777777777', 'cccccccc-4444-5555-6666-777777777777', 'normal', false, true, '/approvals/aaaaaaaa-4444-5555-6666-777777777777/step/cccccccc-4444-5555-6666-777777777777'),
('dddddddd-5555-6666-7777-888888888888', '99999999-9999-9999-9999-999999999999', 'approval_request', 'approval', 'Test CRITICAL: Incident Review Required - TEST-INC-2024-002', 'CRITICAL: You have a safety incident requiring immediate review. Near Miss Incident - Crane Operation.', 'aaaaaaaa-5555-6666-7777-888888888888', 'cccccccc-5555-6666-7777-88888888888a', 'critical', false, true, '/approvals/aaaaaaaa-5555-6666-7777-888888888888/step/cccccccc-5555-6666-7777-88888888888a'),

-- Completion notifications
('dddddddd-3333-4444-5555-666666666666', '33333333-3333-3333-3333-333333333333', 'completed', 'approval', 'Test Approval Complete: TEST-PO-2024-003', 'Your purchase order TEST-PO-2024-003 has been fully approved and is ready for processing.', 'aaaaaaaa-3333-4444-5555-666666666666', null, 'normal', true, false, null),
('dddddddd-6666-7777-8888-999999999999', '66666666-6666-6666-6666-666666666666', 'completed', 'approval', 'Test Inspection Approved: TEST-INSP-2024-003', 'Your safety inspection report TEST-INSP-2024-003 has been approved with no findings.', 'aaaaaaaa-6666-7777-8888-999999999999', null, 'normal', false, false, null);

-- =====================================================
-- UPDATE INSTANCES WITH COMPLETION STATUS
-- =====================================================

-- Update completed instances
UPDATE approval_instances SET 
    status = 'approved',
    completed_at = '2025-08-27T10:00:00Z'
WHERE id = 'aaaaaaaa-3333-4444-5555-666666666666';

UPDATE approval_instances SET 
    status = 'approved',
    completed_at = '2025-08-26T12:00:00Z'
WHERE id = 'aaaaaaaa-6666-7777-8888-999999999999';

-- Update approval step timestamps and comments
UPDATE approval_steps SET
    decision_date = '2025-08-28T10:30:00Z',
    comments = 'Test approved - within budget and standard procurement guidelines'
WHERE id = 'cccccccc-2222-3333-4444-555555555555';

UPDATE approval_steps SET
    decision_date = '2025-08-27T09:00:00Z',
    comments = 'Test emergency approval granted - critical IT systems'
WHERE id = 'cccccccc-3333-4444-5555-666666666666';

UPDATE approval_steps SET
    decision_date = '2025-08-27T15:20:00Z',
    comments = 'Test initial review complete - no immediate safety concerns, investigation required'
WHERE id = 'cccccccc-5555-6666-7777-888888888888';

UPDATE approval_steps SET
    decision_date = '2025-08-28T09:45:00Z',
    comments = 'Test investigation complete - recommend additional crane operator training'
WHERE id = 'cccccccc-5555-6666-7777-888888888889';

UPDATE approval_steps SET
    decision_date = '2025-08-25T14:00:00Z',
    comments = 'Test equipment inspection - no findings'
WHERE id = 'cccccccc-6666-7777-8888-999999999999';

UPDATE approval_steps SET
    decision_date = '2025-08-26T11:30:00Z',
    comments = 'Test final approval - equipment in good condition'
WHERE id = 'cccccccc-6666-7777-8888-99999999999a';

-- =====================================================
-- VERIFICATION
-- =====================================================

\echo 'Approval system UUID errors fixed successfully!'
\echo 'All string IDs have been replaced with proper UUID format.'

-- Check that we have the correct number of records
DO $$
DECLARE
    template_count INTEGER;
    instance_count INTEGER;
    step_count INTEGER;
    notification_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO template_count FROM approval_workflow_templates WHERE name LIKE 'Test%';
    SELECT COUNT(*) INTO instance_count FROM approval_instances WHERE document_reference LIKE 'TEST-%';
    SELECT COUNT(*) INTO step_count FROM approval_steps WHERE approval_instance_id IN (SELECT id FROM approval_instances WHERE document_reference LIKE 'TEST-%');
    SELECT COUNT(*) INTO notification_count FROM internal_notifications WHERE title LIKE 'Test%';

    RAISE NOTICE '=== APPROVAL SYSTEM UUID FIX VERIFICATION ===';
    RAISE NOTICE 'Workflow Templates: %', template_count;
    RAISE NOTICE 'Approval Instances: %', instance_count;
    RAISE NOTICE 'Approval Steps: %', step_count;
    RAISE NOTICE 'Internal Notifications: %', notification_count;
    RAISE NOTICE '============================================';
    
    IF template_count = 4 AND instance_count = 6 AND step_count = 12 AND notification_count = 6 THEN
        RAISE NOTICE 'SUCCESS: All test data created with proper UUIDs!';
    ELSE
        RAISE WARNING 'Issue with test data counts - please verify manually';
    END IF;
END $$;
