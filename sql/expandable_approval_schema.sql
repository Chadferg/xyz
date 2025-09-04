-- ============================================================================
-- EXPANDABLE APPROVAL SCHEMA - BEST OF BOTH WORLDS
-- ============================================================================
-- Working immediately with foundation for:
-- ✅ Basic approvals (working today)
-- 🔄 Document integration (expand later)
-- 🔄 User authentication (expand later)
-- 🔄 Email notifications (expand later)
-- 🔄 Advanced workflows (expand later)
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. CORE APPROVAL TABLES (Always needed)
-- ============================================================================

-- Main approval matrix configuration (expandable with JSON for advanced rules)
CREATE TABLE IF NOT EXISTS governance_approval_matrices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id TEXT DEFAULT 'default-org',
    department_code TEXT NOT NULL,
    document_type TEXT NOT NULL,
    approval_levels JSONB NOT NULL,  -- Expandable for complex workflows
    auto_approval_threshold DECIMAL(15,2) DEFAULT 0,
    deadline_days INTEGER DEFAULT 7,
    escalation_rules JSONB DEFAULT '{}',  -- For future email integration
    email_templates JSONB DEFAULT '{}',   -- For future notifications
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(organization_id, department_code, document_type)
);

-- Individual approval instances (core functionality)
CREATE TABLE IF NOT EXISTS governance_approval_instances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    matrix_id UUID REFERENCES governance_approval_matrices(id) ON DELETE CASCADE,
    document_id UUID,                    -- NULL initially, add later for integration
    document_title TEXT NOT NULL,        -- Always required
    document_number TEXT,               -- NULL initially, add later for integration
    department_code TEXT NOT NULL,      -- Always required
    requester_id TEXT DEFAULT 'system', -- TEXT initially, UUID later for auth
    requester_name TEXT NOT NULL,       -- Always required
    current_level INTEGER DEFAULT 1,
    status TEXT DEFAULT 'pending',
    started_at TIMESTAMPTZ DEFAULT NOW(),
    deadline_at TIMESTAMPTZ,
    escalated_at TIMESTAMPTZ,
    approved_at TIMESTAMPTZ,
    approved_by TEXT,                   -- TEXT initially, UUID later for auth
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Approval steps (detailed audit trail - ready for advanced features)
CREATE TABLE IF NOT EXISTS governance_approval_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    approval_instance_id UUID NOT NULL REFERENCES governance_approval_instances(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    approver_role TEXT NOT NULL,         -- TEXT initially
    approver_user_id TEXT,               -- TEXT initially, UUID later for auth
    approver_name TEXT,                  -- Always required
    status TEXT DEFAULT 'pending',
    action_taken TEXT,                   -- 'approved', 'rejected', 'escalated'
    action_timestamp TIMESTAMPTZ,
    notified_at TIMESTAMPTZ,            -- For future email system
    reminder_sent_at TIMESTAMPTZ,       -- For future notifications
    comments TEXT,                      -- For future detailed audit
    attachment_urls TEXT[],            -- For future file attachments
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(approval_instance_id, step_number)
);

-- ============================================================================
-- 2. FLEXIBLE USER & ORGANIZATION TABLES (Ready for expansion)
-- ============================================================================

-- User organization access (ready for real auth integration)
CREATE TABLE IF NOT EXISTS user_organization_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,              -- TEXT initially, UUID later for auth
    organization_id TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User department access (ready for role-based permissions)
CREATE TABLE IF NOT EXISTS user_department_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,              -- TEXT initially, UUID later for auth
    department_code TEXT NOT NULL,
    role_level TEXT DEFAULT 'user',    -- user, manager, director, admin
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User roles (ready for advanced permissions)
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,              -- TEXT initially, UUID later for auth
    role TEXT NOT NULL,
    department_code TEXT,
    level INTEGER DEFAULT 1,            -- 1=junior, 2=senior, 3=lead, 4=director
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 3. FUTURE INTEGRATION TABLES (Optional for expansion)
-- ============================================================================

-- Document integration table (for future document upload integration)
CREATE TABLE IF NOT EXISTS approval_document_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    approval_instance_id UUID NOT NULL REFERENCES governance_approval_instances(id) ON DELETE CASCADE,
    document_id UUID,                                    -- NULL until doc system ready
    document_source TEXT DEFAULT 'manual',              -- manual, upload, auto-generate
    version_number TEXT,                                -- For version integration
    file_path TEXT,                                    -- For storage integration
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Email notification queue (for future notification system)
CREATE TABLE IF NOT EXISTS email_notification_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    approval_instance_id UUID REFERENCES governance_approval_instances(id) ON DELETE CASCADE,
    user_id TEXT,                                       -- TEXT initially
    email_type TEXT NOT NULL,
    email_subject TEXT,
    email_body TEXT,
    send_after TIMESTAMPTZ,                            -- For scheduled sending
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 4. PERFORMANCE INDEXES (Optimized for all use cases)
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_matrices_org_dept ON governance_approval_matrices(organization_id, department_code);
CREATE INDEX IF NOT EXISTS idx_matrices_active ON governance_approval_matrices(organization_id, department_code, document_type) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_instances_matrix ON governance_approval_instances(matrix_id);
CREATE INDEX IF NOT EXISTS idx_instances_document ON governance_approval_instances(document_id);
CREATE INDEX IF NOT EXISTS idx_instances_status ON governance_approval_instances(status, deadline_at);
CREATE INDEX IF NOT EXISTS idx_instances_department ON governance_approval_instances(department_code);
CREATE INDEX IF NOT EXISTS idx_instances_requester ON governance_approval_instances(requester_id);
CREATE INDEX IF NOT EXISTS idx_steps_instance ON governance_approval_steps(approval_instance_id, step_number);
CREATE INDEX IF NOT EXISTS idx_steps_approver ON governance_approval_steps(approver_user_id, status);
CREATE INDEX IF NOT EXISTS idx_doc_links_approval ON approval_document_links(approval_instance_id);
CREATE INDEX IF NOT EXISTS idx_notifications_approval ON email_notification_queue(approval_instance_id);

-- ============================================================================
-- 5. SAMPLE DATA FOR IMMEDIATE USE
-- ============================================================================

-- Insert sample workflows (working immediately)
INSERT INTO governance_approval_matrices (
    organization_id,
    department_code,
    document_type,
    approval_levels,
    auto_approval_threshold,
    deadline_days
) VALUES
(
    'org-001',
    '00435',
    'CONTRACT',
    '[
        {"level": 1, "role": "contract_specialist", "name": "Contract Specialist", "deadline_days": 2},
        {"level": 2, "role": "senior_manager", "name": "Senior Manager", "deadline_days": 3},
        {"level": 3, "role": "director", "name": "Director", "deadline_days": 5}
    ]'::jsonb,
    50000.00,
    7
),
(
    'org-001',
    '00300',
    'CONSTRUCTION_DOC',
    '[
        {"level": 1, "role": "engineer", "name": "Project Engineer", "deadline_days": 3},
        {"level": 2, "role": "manager", "name": "Project Manager", "deadline_days": 5}
    ]'::jsonb,
    100000.00,
    10
)
ON CONFLICT DO NOTHING;

-- Insert sample approval instances (working immediately)
INSERT INTO governance_approval_instances (
    matrix_id,
    document_title,
    document_number,
    department_code,
    requester_name,
    status,
    deadline_at
) VALUES
-- Contract approvals
((SELECT id FROM governance_approval_matrices WHERE department_code = '00435' AND document_type = 'CONTRACT' LIMIT 1),
 'Construction Contract - Phase 2', 'CON-2025-001', '00435', 'John Contractor', 'pending', NOW() + INTERVAL '3 days'),
((SELECT id FROM governance_approval_matrices WHERE department_code = '00435' AND document_type = 'CONTRACT' LIMIT 1),
 'Electrical Specification Update', 'SPEC-2025-002', '00435', 'Sarah Electrician', 'pending', NOW() + INTERVAL '5 days'),

-- Construction document approvals
((SELECT id FROM governance_approval_matrices WHERE department_code = '00300' AND document_type = 'CONSTRUCTION_DOC' LIMIT 1),
 'Structural Blueprint Revision', 'STRU-2025-001', '00300', 'Mike Structural', 'in_review', NOW() + INTERVAL '2 days'),
((SELECT id FROM governance_approval_matrices WHERE department_code = '00300' AND document_type = 'CONSTRUCTION_DOC' LIMIT 1),
 'Foundation Design Document', 'FD-2025-002', '00300', 'Anna Engineering', 'pending', NOW() + INTERVAL '4 days')
ON CONFLICT DO NOTHING;

-- Sample user setup (expandable for auth integration)
INSERT INTO user_department_access (user_id, department_code, role_level) VALUES
('john.contractor', '00435', 'user'),
('sarah.electrician', '00435', 'manager'),
('mike.structural', '00300', 'user'),
('anna.engineering', '00300', 'manager'),
('admin.user', '01300', 'admin')
ON CONFLICT DO NOTHING;

INSERT INTO user_roles (user_id, role, department_code, level) VALUES
('john.contractor', 'contract_specialist', '00435', 1),
('sarah.electrician', 'senior_manager', '00435', 3),
('mike.structural', 'engineer', '00300', 2),
('anna.engineering', 'manager', '00300', 3),
('admin.user', 'director', '01300', 4)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 6. PERMISSIONS (Ready for all auth systems)
-- ============================================================================

GRANT SELECT, INSERT, UPDATE ON governance_approval_matrices TO authenticated;
GRANT SELECT, INSERT, UPDATE ON governance_approval_instances TO authenticated;
GRANT SELECT, INSERT, UPDATE ON governance_approval_steps TO authenticated;
GRANT SELECT, INSERT, UPDATE ON user_organization_access TO authenticated;
GRANT SELECT, INSERT, UPDATE ON user_department_access TO authenticated;
GRANT SELECT, INSERT, UPDATE ON user_roles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON approval_document_links TO authenticated;
GRANT SELECT, INSERT, UPDATE ON email_notification_queue TO authenticated;

-- ============================================================================
-- 7. FUTURE ENHANCEMENT GUIDE
-- ============================================================================

-- When adding document integration later:
-- 1. UPDATE governance_approval_instances SET document_id = actual_uuid WHERE document_id IS NULL;
-- 2. Add foreign key constraints after populating document_id
-- 3. Update queries to LEFT JOIN with documents table

-- When adding real authentication later:
-- 1. ALTER TABLE governance_approval_instances ALTER COLUMN requester_id TYPE UUID USING UUID();
-- 2. ALTER TABLE user_department_access ALTER COLUMN user_id TYPE UUID USING UUID();
-- 3. Update references to auth.users(id)

-- ============================================================================
-- 8. VERIFY SETUP
-- ============================================================================

-- Verify tables were created with proper sample data
SELECT
    'Matrices' as table_type,
    COUNT(*) as record_count
FROM governance_approval_matrices
UNION ALL
SELECT
    'Approval Instances',
    COUNT(*)
FROM governance_approval_instances
UNION ALL
SELECT
    'Approval Steps',
    COUNT(*)
FROM governance_approval_steps
UNION ALL
SELECT
    'User Roles',
    COUNT(*)
FROM user_roles;

-- ============================================================================
-- SETUP COMPLETE!
-- ============================================================================

-- To test this setup:
-- 1. Copy and paste this entire SQL into your Supabase SQL Editor
-- 2. Click "Run" (should show immediate success)
-- 3. The Document Approval Page will work with real data immediately
-- 4. All advanced features remain available for future enhancement
