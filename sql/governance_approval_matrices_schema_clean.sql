-- ============================================================================
-- GOVERNANCE APPROVAL MATRICES SCHEMA - CLEAN VERSION
-- ============================================================================
-- This schema creates all necessary tables for the Document Approval Page
-- Run this in your Supabase SQL Editor to set up the database
--
-- Created: 2025-09-04
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. SUPPORTING TABLES (Required for approval system)
-- ============================================================================

-- Basic documents table for approval instances
CREATE TABLE IF NOT EXISTS a_00900_doccontrol_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    document_number VARCHAR(100),  -- Document reference number
    discipline VARCHAR(100),      -- Department/area code
    created_at TIMESTAMPTZ DEFAULT NOW(),
    uploaded_by VARCHAR(100),     -- User who uploaded
    is_active BOOLEAN DEFAULT true
);

-- Also create/update documents table if it exists with different name
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    document_number VARCHAR(100),
    document_number_orig VARCHAR(100), -- Alternative column name
    discipline VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    uploaded_by VARCHAR(100),
    is_active BOOLEAN DEFAULT true
);

-- User organization access (for RLS policies)
CREATE TABLE IF NOT EXISTS user_organization_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    organization_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User department access (for department-based permissions)
CREATE TABLE IF NOT EXISTS user_department_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    department_code VARCHAR(10) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User roles (for approval level assignment)
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    role VARCHAR(100) NOT NULL,
    department_code VARCHAR(10),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 2. CORE APPROVAL SYSTEM TABLES
-- ============================================================================

-- Main approval matrix configuration table
CREATE TABLE IF NOT EXISTS governance_approval_matrices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id VARCHAR(255) NOT NULL,
    department_code VARCHAR(10) NOT NULL,
    document_type VARCHAR(100) NOT NULL,
    approval_levels JSONB NOT NULL,
    auto_approval_threshold DECIMAL(15,2) DEFAULT 0,
    deadline_days INTEGER DEFAULT 7,
    escalation_rules JSONB DEFAULT '{}',
    email_templates JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(organization_id, department_code, document_type)
);

-- Individual approval instances table
CREATE TABLE IF NOT EXISTS governance_approval_instances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID NOT NULL REFERENCES a_00900_doccontrol_documents(id) ON DELETE CASCADE,
    matrix_id UUID NOT NULL REFERENCES governance_approval_matrices(id),
    current_level INTEGER DEFAULT 1,
    status VARCHAR(50) DEFAULT 'pending',
    started_at TIMESTAMPTZ DEFAULT NOW(),
    deadline_at TIMESTAMPTZ,
    escalated_at TIMESTAMPTZ,
    approved_at TIMESTAMPTZ,
    approved_by TEXT,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Approval steps table (optional enhancement)
CREATE TABLE IF NOT EXISTS governance_approval_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    approval_instance_id UUID NOT NULL REFERENCES governance_approval_instances(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    approver_role VARCHAR(100) NOT NULL,
    approver_user_id TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    action_taken VARCHAR(50),
    action_timestamp TIMESTAMPTZ,
    notified_at TIMESTAMPTZ,
    reminder_sent_at TIMESTAMPTZ,
    comments TEXT,
    attachment_urls TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(approval_instance_id, step_number)
);

-- ============================================================================
-- 3. PERFORMANCE INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_governance_matrices_org_dept ON governance_approval_matrices(organization_id, department_code);
CREATE INDEX IF NOT EXISTS idx_governance_matrices_active ON governance_approval_matrices(organization_id, department_code, document_type) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_approval_instances_document ON governance_approval_instances(document_id);
CREATE INDEX IF NOT EXISTS idx_approval_instances_matrix ON governance_approval_instances(matrix_id);
CREATE INDEX IF NOT EXISTS idx_approval_instances_status ON governance_approval_instances(status, deadline_at);
CREATE INDEX IF NOT EXISTS idx_approval_instances_deadline ON governance_approval_instances(deadline_at) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_approval_steps_instance ON governance_approval_steps(approval_instance_id, step_number);
CREATE INDEX IF NOT EXISTS idx_approval_steps_approver ON governance_approval_steps(approver_user_id, status);

-- ============================================================================
-- SAMPLE DATA FOR TESTING
-- ============================================================================

-- Add column if it doesn't exist due to different existing table structure
ALTER TABLE a_00900_doccontrol_documents
ADD COLUMN IF NOT EXISTS document_number VARCHAR(100);

-- Insert sample documents for testing approval workflow (no UUID issues)
INSERT INTO a_00900_doccontrol_documents (title, document_number, discipline, uploaded_by) VALUES
('Test Contract Document', 'CON-2025-001', '00435', 'test-user'),
('Construction Specification', 'SPEC-2025-002', '00300', 'test-user'),
('Quality Control Document', 'QC-2025-003', '02200', 'test-user')
ON CONFLICT DO NOTHING;

-- Note: User-related tables (user_organization_access, user_department_access, user_roles)
-- will be populated through your existing authentication system. For now, we'll use simple text for testing.

-- Insert sample approval matrix for testing
INSERT INTO governance_approval_matrices (
    organization_id,
    department_code,
    document_type,
    approval_levels,
    auto_approval_threshold,
    deadline_days,
    escalation_rules,
    email_templates
) VALUES (
    'org-001',
    '00435',
    'CONTRACT',
    '[
        {"level": 1, "role": "contract_specialist", "deadline_days": 2, "name": "Contract Specialist"},
        {"level": 2, "role": "senior_manager", "deadline_days": 3, "name": "Senior Manager"},
        {"level": 3, "role": "director", "deadline_days": 5, "name": "Director"}
    ]'::jsonb,
    50000.00,
    7,
    '{"auto_escalate_after_days": 2, "escalate_to": "director"}'::jsonb,
    '{
        "approval_request": {
            "subject": "Document Approval Required: {{document_number}}",
            "body": "Please review and approve document {{document_number}} for {{organization_name}}. Deadline: {{deadline}}"
        },
        "deadline_warning": {
            "subject": "URGENT: Document Approval Deadline Approaching",
            "body": "Document {{document_number}} requires approval within {{hours}} hours."
        },
        "escalation": {
            "subject": "ESCALATION: Document Approval Overdue",
            "body": "Document {{document_number}} is overdue for approval and has been escalated."
        }
    }'::jsonb
) ON CONFLICT (organization_id, department_code, document_type) DO NOTHING;

-- Insert sample approval instance for testing
INSERT INTO governance_approval_instances (
    document_id,
    matrix_id,
    current_level,
    status,
    deadline_at
) VALUES (
    (SELECT id FROM a_00900_doccontrol_documents WHERE document_number = 'CON-2025-001' LIMIT 1),
    (SELECT id FROM governance_approval_matrices WHERE organization_id = 'org-001' AND document_type = 'CONTRACT' LIMIT 1),
    1,
    'pending',
    NOW() + INTERVAL '3 days'
) ON CONFLICT DO NOTHING;

-- ============================================================================
-- 5. PERMISSIONS (Run these in Supabase SQL Editor)
-- ============================================================================

-- Grant necessary permissions to authenticated users
GRANT SELECT, INSERT, UPDATE ON governance_approval_matrices TO authenticated;
GRANT SELECT, INSERT, UPDATE ON governance_approval_instances TO authenticated;
GRANT SELECT, INSERT, UPDATE ON governance_approval_steps TO authenticated;
GRANT SELECT, INSERT, UPDATE ON a_00900_doccontrol_documents TO authenticated;
GRANT SELECT, INSERT, UPDATE ON user_organization_access TO authenticated;
GRANT SELECT, INSERT, UPDATE ON user_department_access TO authenticated;
GRANT SELECT, INSERT, UPDATE ON user_roles TO authenticated;

-- ============================================================================
-- SETUP COMPLETE!
-- ============================================================================

-- After running this SQL:
-- 1. Go to http://localhost:3001
-- 2. Navigate: Governance → Document Approval → Document Approval Page
-- 3. You should now see the Document Approval Page working with real data!
