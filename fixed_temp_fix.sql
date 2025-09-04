-- ============================================================================
-- FIXED VERSION: Simplified SQL for Supabase compatibility
-- ============================================================================

-- 1. ADD COLUMNS FIRST
ALTER TABLE governance_approval_instances
ADD COLUMN IF NOT EXISTS document_title TEXT,
ADD COLUMN IF NOT EXISTS document_number TEXT,
ADD COLUMN IF NOT EXISTS department_code TEXT DEFAULT '00435',
ADD COLUMN IF NOT EXISTS requester_name TEXT DEFAULT 'Unknown User',
ADD COLUMN IF NOT EXISTS document_version_major INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS document_version_minor INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS document_version_revision TEXT;

-- 2. INSERT DATA IN SIMPLE STATEMENTS
INSERT INTO governance_approval_instances 
(document_title, document_number, department_code, requester_name, status, deadline_at, document_version_major, document_version_minor, document_version_revision) 
VALUES 
('High-Value Electrical Infrastructure Contract', 'CON-2025-005', '00435', 'Rachel Thompson', 'pending', NOW() + INTERVAL '2 days', 1, 1, 'Final');

INSERT INTO governance_approval_instances 
(document_title, document_number, department_code, requester_name, status, deadline_at, document_version_major, document_version_minor, document_version_revision) 
VALUES 
('Mechanical Systems Renovation Contract', 'CON-2025-006', '00435', 'Thomas Klein', 'pending', NOW() + INTERVAL '3 days', 2, 2, 'Revised');

INSERT INTO governance_approval_instances 
(document_title, document_number, department_code, requester_name, status, deadline_at, document_version_major, document_version_minor, document_version_revision) 
VALUES 
('HVAC System Replacement Tender', 'STRU-2025-003', '00300', 'James Rodriguez', 'approved', NOW() + INTERVAL '1 day', 2, 3, 'Approved');

INSERT INTO governance_approval_instances 
(document_title, document_number, department_code, requester_name, status, deadline_at, document_version_major, document_version_minor, document_version_revision) 
VALUES 
('Emergency Evacuation Protocol Update', 'SAFE-2025-002', '02400', 'Karen Patterson', 'pending', NOW() + INTERVAL '4 days', 1, 1, 'Draft');

INSERT INTO governance_approval_instances 
(document_title, document_number, department_code, requester_name, status, deadline_at, document_version_major, document_version_minor, document_version_revision) 
VALUES 
('Project Management Software SRD', 'IT-REQ-2025-003', '01600', 'Kevin Johnson', 'in_review', NOW() + INTERVAL '1 day', 2, 4, NULL);

INSERT INTO governance_approval_instances 
(document_title, document_number, department_code, requester_name, status, deadline_at, document_version_major, document_version_minor, document_version_revision) 
VALUES 
('Lightning Protection System Specs', 'SPEC-2025-004', '00300', 'Robert Storm', 'rejected', NOW() - INTERVAL '1 day', 1, 0, NULL);

INSERT INTO governance_approval_instances 
(document_title, document_number, department_code, requester_name, status, deadline_at, document_version_major, document_version_minor, document_version_revision) 
VALUES 
('Security Camera System Purchase Order', 'PO-2025-015', '00600', 'Fernando Garcia', 'approved', NOW() + INTERVAL '2 days', 1, 4, 'Final');

-- 3. CHECK RESULTS
SELECT 
    document_title as "Document",
    document_number as "Number", 
    CONCAT('v', document_version_major, '.', document_version_minor, COALESCE(' ' || document_version_revision, '')) as "Version",
    requester_name as "Requester",
    status as "Status"
FROM governance_approval_instances 
ORDER BY created_at DESC 
LIMIT 10;

-- ============================================================================
-- SUCCESS: This SQL should work perfectly in Supabase!
-- ============================================================================
