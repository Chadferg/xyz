-- ============================================================================
-- MINIMAL APPROVAL SCHEMA - CLEAN APPROACH
-- ============================================================================
-- Creates only the approval-related tables needed for the system
-- Uses fresh table names to avoid conflicts with existing tables
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. APPROVAL-SPECIFIC TABLES (Avoiding conflicts)
-- ============================================================================

-- Approval workflow matrix configuration
CREATE TABLE IF NOT EXISTS approval_workflows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id TEXT NOT NULL,
    department_code TEXT NOT NULL,
    document_type TEXT NOT NULL,
    approval_levels JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- Individual approval requests
CREATE TABLE IF NOT EXISTS approval_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_title TEXT NOT NULL,
    document_number TEXT,
    department_code TEXT NOT NULL,
    requester_name TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    deadline_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Approval actions (approval/rejection history)
CREATE TABLE IF NOT EXISTS approval_actions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES approval_requests(id),
    action_type TEXT NOT NULL, -- 'approved' or 'rejected'
    actor_name TEXT NOT NULL,
    comments TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 2. PERFORMANCE INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_workflows_org_dept ON approval_workflows(organization_id, department_code);
CREATE INDEX IF NOT EXISTS idx_requests_status ON approval_requests(status, deadline_at);
CREATE INDEX IF NOT EXISTS idx_requests_department ON approval_requests(department_code);
CREATE INDEX IF NOT EXISTS idx_actions_request ON approval_actions(request_id);

-- ============================================================================
-- 3. SAMPLE DATA (Safe to insert)
-- ============================================================================

-- Insert sample approval workflow
INSERT INTO approval_workflows (
    organization_id,
    department_code,
    document_type,
    approval_levels
) VALUES (
    'org-001',
    '00435',
    'CONTRACT',
    '[
        {"level": 1, "role": "contract_specialist", "name": "Contract Specialist", "deadline_days": 2},
        {"level": 2, "role": "senior_manager", "name": "Senior Manager", "deadline_days": 3},
        {"level": 3, "role": "director", "name": "Director", "deadline_days": 5}
    ]'::jsonb
) ON CONFLICT DO NOTHING;

-- Insert sample approval requests
INSERT INTO approval_requests (
    document_title,
    document_number,
    department_code,
    requester_name,
    status,
    deadline_at
) VALUES
(
    'Construction Contract - Phase 2',
    'CON-2025-001',
    '00435',
    'John Contractor',
    'pending',
    NOW() + INTERVAL '3 days'
),
(
    'Electrical Specification Update',
    'SPEC-2025-002',
    '00860',
    'Sarah Electrician',
    'pending',
    NOW() + INTERVAL '5 days'
),
(
    'Safety Protocol Revision',
    'SAFE-2025-003',
    '02400',
    'Mike Safety',
    'in_review',
    NOW() + INTERVAL '2 days'
)
ON CONFLICT DO NOTHING;

-- Insert some sample approval actions
INSERT INTO approval_actions (
    request_id,
    action_type,
    actor_name,
    comments
) VALUES
(
    (SELECT id FROM approval_requests WHERE document_number = 'CON-2025-001' LIMIT 1),
    'approved',
    'Alice Manager',
    'Approved with minor revisions required'
)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 4. PERMISSIONS
-- ============================================================================

-- Grant permissions (adjust as needed for your setup)
GRANT SELECT, INSERT, UPDATE ON approval_workflows TO authenticated;
GRANT SELECT, INSERT, UPDATE ON approval_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE ON approval_actions TO authenticated;

-- ============================================================================
-- 5. VERIFY SETUP
-- ============================================================================

-- Verify tables were created
SELECT
    'approval_workflows' as table_name,
    COUNT(*) as record_count
FROM approval_workflows
UNION ALL
SELECT
    'approval_requests' as table_name,
    COUNT(*) as record_count
FROM approval_requests
UNION ALL
SELECT
    'approval_actions' as table_name,
    COUNT(*) as record_count
FROM approval_actions;

-- ============================================================================
-- SETUP COMPLETE!
-- ============================================================================

-- To test this setup:
-- 1. Copy and paste this entire SQL into your Supabase SQL Editor
-- 2. Click "Run"
-- 3. Check that you get no error messages
-- 4. The Document Approval Page should now work with real data!
