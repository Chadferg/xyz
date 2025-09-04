-- ============================================================================
-- TARGETED FIX FOR EXISTING GOVERNANCE APPROVAL SYSTEM
-- ============================================================================
-- Adds version columns and realistic data to your existing governance schema
-- Works with governance_approval_instances table your React app expects
-- ============================================================================

-- 1. ADD VERSION COLUMNS TO EXISTING TABLE
ALTER TABLE governance_approval_instances
ADD COLUMN IF NOT EXISTS document_title TEXT,
ADD COLUMN IF NOT EXISTS document_number TEXT,
ADD COLUMN IF NOT EXISTS department_code TEXT DEFAULT '00435',
ADD COLUMN IF NOT EXISTS requester_name TEXT DEFAULT 'Unknown User',
ADD COLUMN IF NOT EXISTS document_version_major INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS document_version_minor INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS document_version_revision TEXT;

-- 2. INSERT REALISTIC MOCK DATA
INSERT INTO governance_approval_instances (
    document_title, 
    document_number, 
    department_code, 
    requester_name,
    status,
    deadline_at,
    document_version_major,
    document_version_minor,
    document_version_revision
) VALUES
-- High-Value Electrical Infrastructure Contract
('High-Value Electrical Infrastructure Contract', 
 'CON-2025-005', '00435', 'Rachel Thompson', 'pending', 
 NOW() + INTERVAL '2 days', 1, 1, 'Final'),

-- Mechanical Systems Renovation Contract
('Mechanical Systems Renovation Contract', 
 'CON-2025-006', '00435', 'Thomas Klein', 'pending', 
 NOW() + INTERVAL '3 days', 2, 2, 'Revised'),

-- HVAC System Replacement Tender  
('HVAC System Replacement Tender', 
 'STRU-2025-003', '00300', 'James Rodriguez', 'approved', 
 NOW() + INTERVAL '1 day', 2, 3, 'Approved'),

-- Emergency Evacuation Protocol
('Emergency Evacuation Protocol Update', 
 'SAFE-2025-002', '02400', 'Karen Patterson', 'pending', 
 NOW() + INTERVAL '4 days', 1, 1, 'Draft'),

-- Project Management SRS
('Project Management Software SRD', 
 'IT-REQ-2025-003', '01600', 'Kevin Johnson', 'in_review', 
 NOW() + INTERVAL '1 day', 2, 4, NULL),

-- Lightning Protection Specs
('Lightning Protection System Specs', 
 'SPEC-2025-004', '00300', 'Robert Storm', 'rejected', 
 NOW() - INTERVAL '1 day', 1, 0, NULL),

-- Procurement Order
('Security Camera System PO', 
 'PO-2025-015', '00600', 'Fernando Garcia', 'approved', 
 NOW() + INTERVAL '2 days', 1, 4, 'Final'),

-- Office Furniture Bulk Purchase
('Office Furniture Bulk Purchase', 
 'PO-2025-016', '00600', 'Samantha Black', 'rejected', 
 NOW() - INTERVAL '2 days', 1, 2, NULL),

-- Cable Tray Specifications  
('Cable Tray System Specifications', 
 'SPEC-2025-003', '00300', 'Linda Techno', 'pending', 
 NOW() + INTERVAL '3 days', 1, 3, 'Revised'),

-- Software Security SRS
('Security System Enhancement SRS', 
 'IT-REQ-2025-004', '01600', 'Lisa Chang', 'pending', 
 NOW() + INTERVAL '5 days', 2, 1, NULL),

ON CONFLICT DO NOTHING;

-- 3. VERIFY DATA WAS INSERTED
SELECT 
    'Governance Approval Instances' as table_name,
    status,
    COUNT(*) as count
FROM governance_approval_instances 
GROUP BY status 
ORDER BY status;

-- ============================================================================
-- THIS SHOULD WORK WITH YOUR EXISTING REACT COMPONENT!
-- ============================================================================
