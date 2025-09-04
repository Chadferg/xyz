-- ============================================================================
-- ENHANCED MOCK DATA FOR DOCUMENT APPROVAL PAGE
-- ============================================================================
-- Generates realistic test data for comprehensive system evaluation
-- Adds diverse workflows, users, and complex approval scenarios
-- ============================================================================

-- Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. EXPANDED WORKFLOW MATRICES
-- ============================================================================

-- Additional department workflows beyond the basic ones
INSERT INTO governance_approval_matrices (
    organization_id,
    department_code,
    document_type,
    approval_levels,
    auto_approval_threshold,
    deadline_days
) VALUES
-- Engineering and Technical Documents (finely grained approvals)
(
    'org-001',
    '00300',
    'TECHNICAL_SPECIFICATION',
    '[
        {"level": 1, "role": "technical_writer", "name": "Technical Writer", "deadline_days": 1},
        {"level": 2, "role": "engineer", "name": "Senior Engineer", "deadline_days": 2},
        {"level": 3, "role": "principal_engineer", "name": "Principal Engineer", "deadline_days": 3}
    ]'::jsonb,
    25000.00,
    5
),
-- Safety and Compliance Documents (strict approval chain)
(
    'org-001',
    '02400',
    'SAFETY_PROTOCOL',
    '[
        {"level": 1, "role": "safety_officer", "name": "Safety Officer", "deadline_days": 1},
        {"level": 2, "role": "compliance_manager", "name": "Compliance Manager", "deadline_days": 2},
        {"level": 3, "role": "chief_safety_officer", "name": "Chief Safety Officer", "deadline_days": 3},
        {"level": 4, "role": "director", "name": "Director", "deadline_days": 5}
    ]'::jsonb,
    0.00, -- No auto-approval for safety documents
    8
),
-- IT and Technology Documents (agile approvals)
(
    'org-001',
    '01600',
    'SOFTWARE_REQUIREMENT',
    '[
        {"level": 1, "role": "developer", "name": "Lead Developer", "deadline_days": 1},
        {"level": 2, "role": "architect", "name": "Technical Architect", "deadline_days": 2},
        {"level": 3, "role": "it_manager", "name": "IT Manager", "deadline_days": 3}
    ]'::jsonb,
    15000.00,
    4
),
-- Procurement Documents (value-based approvals)
(
    'org-001',
    '00600',
    'PURCHASE_ORDER',
    '[
        {"level": 1, "role": "procurement_officer", "name": "Procurement Officer", "deadline_days": 1},
        {"level": 2, "role": "procurement_manager", "name": "Procurement Manager", "deadline_days": 2},
        {"level": 3, "role": "finance_manager", "name": "Finance Manager", "deadline_days": 3}
    ]'::jsonb,
    10000.00,
    5
)
ON CONFLICT (organization_id, department_code, document_type) DO NOTHING;

-- ============================================================================
-- 2. EXTENDED USER DATA
-- ============================================================================

-- ============================================================================
-- ADD VERSION COLUMNS TO APPROVAL INSTANCES
-- ============================================================================

-- Add version columns to governance_approval_instances
ALTER TABLE governance_approval_instances
ADD COLUMN IF NOT EXISTS document_version_major INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS document_version_minor INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS document_version_revision TEXT;

-- Add version columns to provide realistic version data
UPDATE governance_approval_instances SET
    document_version_major = 1,
    document_version_minor = 0,
    document_version_revision = NULL
WHERE document_number LIKE 'CON-%';

UPDATE governance_approval_instances SET
    document_version_major = CASE
        WHEN document_number LIKE 'CON-%' THEN 1
        WHEN document_number LIKE 'STRU-%' THEN 2
        WHEN document_number LIKE 'SAFE-%' THEN 1
        WHEN document_number LIKE 'IT-REQ-%' THEN 2
        WHEN document_number LIKE 'SPEC-%' THEN 1
        WHEN document_number LIKE 'PO-%' THEN 1
        ELSE 1
    END,
    document_version_minor = CASE
        WHEN document_number LIKE '%-005' THEN 1
        WHEN document_number LIKE '%-006' THEN 2
        WHEN document_number LIKE '%-002' THEN 1
        WHEN document_number LIKE '%-003' THEN 3
        WHEN document_number LIKE '%-015' THEN 4
        WHEN document_number LIKE '%-016' THEN 2
        ELSE 0
    END,
    document_version_revision = CASE
        WHEN document_number LIKE '%-005' THEN 'Final'
        WHEN document_number LIKE '%-002' THEN 'Draft'
        WHEN document_number LIKE '%-003' THEN 'Revised'
        WHEN document_number LIKE '%-003' THEN 'Approved'
        ELSE NULL
    END;

-- Additional departments and user roles for comprehensive testing
INSERT INTO user_department_access (user_id, department_code, role_level) VALUES
-- Engineering Department
('sarah.smith.engineer', '00300', 'manager'),
('michael.brown.engineer', '00300', 'director'),
('linda.white.technical', '00300', 'user'),
-- Safety Department
('robert.wilson.safety', '02400', 'manager'),
('emily.davis.safety', '02400', 'director'),
('clayton.jones.safety', '02400', 'user'),
-- IT Department
('david.martin.it', '01600', 'manager'),
('jessica.taylor.it', '01600', 'director'),
('alex.anderson.developer', '01600', 'user'),
-- Procurement Department
('maria.garcia.procurement', '00600', 'manager'),
('christopher.lee.procurement', '00600', 'user'),
('olivia.wright.procurement', '00600', 'user'),
-- Cross-Functional Users
('admin.governance', '01300', 'admin'),
('quality.assurance', '02200', 'director'),
('legal.counsel', '00500', 'manager')
ON CONFLICT DO NOTHING;

INSERT INTO user_roles (user_id, role, department_code, level) VALUES
-- Engineering Roles
('sarah.smith.engineer', 'principal_engineer', '00300', 3),
('michael.brown.engineer', 'director', '00300', 4),
('linda.white.technical', 'technical_writer', '00300', 1),
-- Safety Roles
('robert.wilson.safety', 'compliance_manager', '02400', 3),
('emily.davis.safety', 'chief_safety_officer', '02400', 3),
('clayton.jones.safety', 'safety_officer', '02400', 1),
-- IT Roles
('david.martin.it', 'it_manager', '01600', 3),
('jessica.taylor.it', 'architect', '01600', 3),
('alex.anderson.developer', 'developer', '01600', 1),
-- Procurement Roles
('maria.garcia.procurement', 'procurement_manager', '00600', 2),
('christopher.lee.procurement', 'procurement_officer', '00600', 1),
('olivia.wright.procurement', 'finance_manager', '00600', 2),
-- Governance Roles
('admin.governance', 'director', '01300', 4),
('quality.assurance', 'quality_manager', '02200', 3),
('legal.counsel', 'legal_counsel', '00500', 3)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 3. COMPREHENSIVE APPROVAL REQUESTS
-- ============================================================================

-- Contract-related approvals
INSERT INTO governance_approval_instances (
    matrix_id,
    document_title,
    document_number,
    department_code,
    requester_name,
    status,
    deadline_at,
    approved_by,
    rejection_reason
) VALUES
-- High-Value Construction Contracts
((SELECT id FROM governance_approval_matrices WHERE department_code = '00435' AND document_type = 'CONTRACT' LIMIT 1),
 'High-Value Electrical Infrastructure Contract', 'CON-2025-005', '00435', 'Rachel Thompson', 'pending', NOW() + INTERVAL '2 days', NULL, NULL),
((SELECT id FROM governance_approval_matrices WHERE department_code = '00435' AND document_type = 'CONTRACT' LIMIT 1),
 'Mechanical Systems Renovation Contract', 'CON-2025-006', '00435', 'Thomas Klein', 'pending', NOW() + INTERVAL '3 days', NULL, NULL),
((SELECT id FROM governance_approval_matrices WHERE department_code = '00435' AND document_type = 'CONTRACT' LIMIT 1),
 'HVAC System Replacement Tender', 'CON-2025-007', '00435', 'Nancy Williams', 'in_review', NOW() + INTERVAL '1 day', NULL, NULL),

-- Construction Documents (in various states)
((SELECT id FROM governance_approval_matrices WHERE department_code = '00300' AND document_type = 'CONSTRUCTION_DOC' LIMIT 1),
 'Electrical Drawings Package E-01 to E-15', 'STRU-2025-003', '00300', 'James Rodriguez', 'approved', NOW() + INTERVAL '2 days', 'sarah.smith.engineer', NULL),
((SELECT id FROM governance_approval_matrices WHERE department_code = '00300' AND document_type = 'TECHNICAL_SPECIFICATION' LIMIT 1),
 'Cable Tray System Specifications', 'SPEC-2025-003', '00300', 'Linda Techno', 'pending', NOW() + INTERVAL '1 day', NULL, NULL),
((SELECT id FROM governance_approval_matrices WHERE department_code = '00300' AND document_type = 'TECHNICAL_SPECIFICATION' LIMIT 1),
 'Lightning Protection System Specs', 'SPEC-2025-004', '00300', 'Robert Storm', 'rejected', NOW(), NULL, 'Incomplete risk assessment provided'),

-- Safety Compliance Documents
((SELECT id FROM governance_approval_matrices WHERE department_code = '02400' AND document_type = 'SAFETY_PROTOCOL' LIMIT 1),
 'Emergency Evacuation Protocol Update', 'SAFE-2025-002', '02400', 'Karen Patterson', 'pending', NOW() + INTERVAL '3 days', NULL, NULL),
((SELECT id FROM governance_approval_matrices WHERE department_code = '02400' AND document_type = 'SAFETY_PROTOCOL' LIMIT 1),
 'Chemical Handling Safety Guidelines', 'SAFE-2025-003', '02400', 'Richard Lewis', 'in_progress', NOW(), NULL, NULL),
((SELECT id FROM governance_approval_matrices WHERE department_code = '02400' AND document_type = 'SAFETY_PROTOCOL' LIMIT 1),
 'Confined Space Entry Procedures', 'SAFE-2025-004', '02400', 'Margaret Clark', 'approved', NOW() + INTERVAL '1 day', 'emily.davis.safety', NULL),

-- IT and Software Requirements
((SELECT id FROM governance_approval_matrices WHERE department_code = '01600' AND document_type = 'SOFTWARE_REQUIREMENT' LIMIT 1),
 'Project Management Software SRD', 'IT-REQ-2025-002', '01600', 'Kevin Johnson', 'pending', NOW() + INTERVAL '2 days', NULL, NULL),
((SELECT id FROM governance_approval_matrices WHERE department_code = '01600' AND document_type = 'SOFTWARE_REQUIREMENT' LIMIT 1),
 'Security System Enhancement SRS', 'IT-REQ-2025-003', '01600', 'Lisa Chang', 'in_review', NOW() + INTERVAL '1 day', NULL, NULL),

-- Procurement Documents
((SELECT id FROM governance_approval_matrices WHERE department_code = '00600' AND document_type = 'PURCHASE_ORDER' LIMIT 1),
 'Security Camera System Purchase Order', 'PO-2025-015', '00600', 'Fernando Garcia', 'approved', NOW() + INTERVAL '1 day', 'maria.garcia.procurement', NULL),
((SELECT id FROM governance_approval_matrices WHERE department_code = '00600' AND document_type = 'PURCHASE_ORDER' LIMIT 1),
 'Office Furniture Bulk Purchase', 'PO-2025-016', '00600', 'Samantha Black', 'rejected', NOW(), NULL, 'Budget exceeds allocation')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 4. APPROVAL STEPS FOR PROGRESS TRACKING
-- ============================================================================

-- Add steps for some approvals to show workflow progression
INSERT INTO governance_approval_steps (
    approval_instance_id,
    step_number,
    approver_role,
    approver_name,
    status,
    action_taken,
    comments,
    action_timestamp
) VALUES
-- Electrical Drawings approval (already approved)
((SELECT id FROM governance_approval_instances WHERE document_number = 'STRU-2025-003' LIMIT 1), 1, 'engineer', 'Linda White', 'approved', 'approved', 'Approved with minor dimensional corrections requested', NOW() + INTERVAL '1 day'),
((SELECT id FROM governance_approval_instances WHERE document_number = 'STRU-2025-003' LIMIT 1), 2, 'manager', 'Sarah Smith', 'approved', 'approved', 'Corrections implemented satisfactorily', NOW() + INTERVAL '2 days'),

-- Confined Space Entry (current in process)
((SELECT id FROM governance_approval_instances WHERE document_number = 'SAFE-2025-004' LIMIT 1), 1, 'safety_officer', 'Clayton Jones', 'approved', 'approved', 'Reviewed and approved initial safety protocols', NOW() + INTERVAL '1 day'),
((SELECT id FROM governance_approval_instances WHERE document_number = 'SAFE-2025-004' LIMIT 1), 2, 'compliance_manager', 'Robert Wilson', 'approved', 'approved', 'Compliance requirements satisfied', NOW() + INTERVAL '2 days'),
((SELECT id FROM governance_approval_instances WHERE document_number = 'SAFE-2025-004' LIMIT 1), 3, 'chief_safety_officer', 'Emily Davis', 'approved', 'approved', 'Final approval granted', NOW() + INTERVAL '3 days'),

-- Security Camera Purchase (simple approval)
((SELECT id FROM governance_approval_instances WHERE document_number = 'PO-2025-015' LIMIT 1), 1, 'procurement_officer', 'Christopher Lee', 'approved', 'approved', 'Vendor selection and pricing verified', NOW() + INTERVAL '1 day'),
((SELECT id FROM governance_approval_instances WHERE document_number = 'PO-2025-015' LIMIT 1), 2, 'procurement_manager', 'Maria Garcia', 'approved', 'approved', 'Budget allocation confirmed', NOW() + INTERVAL '2 days'),

-- Current in-progress items without final steps
((SELECT id FROM governance_approval_instances WHERE document_number = 'SAFE-2025-002' LIMIT 1), 1, 'safety_officer', 'Clayton Jones', 'approved', 'approved', 'Preliminary safety review completed', NOW() + INTERVAL '1 day'),
((SELECT id FROM governance_approval_instances WHERE document_number = 'SAFE-2025-002' LIMIT 1), 2, 'compliance_manager', 'Robert Wilson', 'pending', NULL, NULL, NULL),

((SELECT id FROM governance_approval_instances WHERE document_number = 'IT-REQ-2025-003' LIMIT 1), 1, 'developer', 'Alex Anderson', 'approved', 'approved', 'Technical specifications reviewed', NOW() + INTERVAL '1 day'),
((SELECT id FROM governance_approval_instances WHERE document_number = 'IT-REQ-2025-003' LIMIT 1), 2, 'architect', 'Jessica Taylor', 'pending', NULL, NULL, NULL)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 5. EMAIL NOTIFICATION PLACEHOLDERS
-- ============================================================================

-- Sample notifications (ready for future email integration)
INSERT INTO email_notification_queue (
    approval_instance_id,
    user_id,
    email_type,
    email_subject,
    email_body,
    send_after
) VALUES
-- Pending approval notifications
((SELECT id FROM governance_approval_instances WHERE document_number = 'CON-2025-005' LIMIT 1),
 'sarah.smith.engineer', 'approval_request', 'Document Approval Required', 'New contract pending your approval', NOW()),
((SELECT id FROM governance_approval_instances WHERE document_number = 'CON-2025-006' LIMIT 1),
 'sarah.smith.engineer', 'approval_request', 'Document Approval Required', 'Contract approval needed', NOW() + INTERVAL '1 day'),

-- Deadline warning
((SELECT id FROM governance_approval_instances WHERE document_number = 'CON-2025-006' LIMIT 1),
 'thomas.klein.contract', 'deadline_warning', 'Document Approval Deadline Approaching', 'Approval due in 24 hours', NOW() + INTERVAL '2 days')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 6. VERIFICATION AND SUMMARY
-- ============================================================================

-- Verify all data was inserted correctly
SELECT
    'Total Workflows' as metric,
    COUNT(*) as value
FROM governance_approval_matrices
UNION ALL
SELECT
    'Total Approvals',
    COUNT(*)
FROM governance_approval_instances
UNION ALL
SELECT
    'Pending Approvals',
    COUNT(*)
FROM governance_approval_instances
WHERE status = 'pending'
UNION ALL
SELECT
    'Approved Approvals',
    COUNT(*)
FROM governance_approval_instances
WHERE status = 'approved'
UNION ALL
SELECT
    'Rejected Approvals',
    COUNT(*)
FROM governance_approval_instances
WHERE status = 'rejected'
UNION ALL
SELECT
    'Overdue Approvals',
    COUNT(*)
FROM governance_approval_instances
WHERE deadline_at < NOW() AND status IN ('pending', 'in_review');

-- ============================================================================
-- RUN THIS SQL IN SUPABASE AND CHECK RESULTS!
-- ============================================================================

-- You should see:
-- Total Workflows: 6
-- Total Approvals: 15 (was 4)
-- Pending Approvals: ~8
-- Approved Approvals: ~3
-- Rejected Approvals: ~2
-- Overdue Approvals: ~0-2 (depending on timing)

-- ============================================================================
-- TESTING SCENARIOS NOW AVAILABLE
-- ============================================================================

-- 1. Test basic approvals (pending -> approved/rejected)
-- 2. Test multi-level workflows (steps progress through levels)
-- 3. Test department-specific filters (00435, 00300, 01600, etc.)
-- 4. Test status filtering (pending, in_review, approved, rejected)
-- 5. Test namespace/admin actions (admin.governance can access all)
-- 6. Test chatbot interactions with various document types
-- 7. Test search functionality with realistic names and titles
-- 8. Test deadline management and escalation alerts

-- ============================================================================
