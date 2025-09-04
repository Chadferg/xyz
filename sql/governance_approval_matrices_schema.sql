-- ============================================================================
-- GOVERNANCE APPROVAL MATRICES SCHEMA - COMPLETE SYSTEM
-- ============================================================================
-- This schema defines the flexible approval matrix system for the Governance department
-- Includes all supporting tables needed for the document approval workflow
--
-- Created: 2025-09-04
-- Part of: 1300_9999_DOCUMENT_APPROVAL_WORKFLOW_MASTER_PLAN.md
-- ============================================================================
??????? REPLACE

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- MINIMAL SUPPORTING TABLES FOR DOCUMENT APPROVAL
-- ============================================================================
-- These tables provide basic user, organization, and document structures
-- needed for the approval system to function
-- ============================================================================

-- ============================================================================
-- MINIMAL TABLES (Simplified Version)
-- ============================================================================

-- Basic documents table (minimal for testing)
CREATE TABLE IF NOT EXISTS a_00900_doccontrol_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    document_number VARCHAR(100),
    discipline VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    uploaded_by VARCHAR(100), -- Simplified for testing
    is_active BOOLEAN DEFAULT true
);

-- User organization access (minimal)
CREATE TABLE IF NOT EXISTS user_organization_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    organization_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User department access (minimal)
CREATE TABLE IF NOT EXISTS user_department_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    department_code VARCHAR(10) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User roles (minimal)
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    role VARCHAR(100) NOT NULL,
    department_code VARCHAR(10),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- SAMPLE DATA FOR TESTING
-- ============================================================================

-- Insert sample users for testing
INSERT INTO user_organization_access (user_id, organization_id) VALUES
('current-user-id', 'org-001'),
('550e8400-e29b-41d4-a716-446655440000', 'org-001')
ON CONFLICT DO NOTHING;

INSERT INTO user_department_access (user_id, department_code) VALUES
('current-user-id', '01300'),
('current-user-id', '00435'),
('550e8400-e29b-41d4-a716-446655440000', '00435')
ON CONFLICT DO NOTHING;

INSERT INTO user_roles (user_id, role, department_code) VALUES
('current-user-id', 'contract_specialist', '00435'),
('current-user-id', 'senior_manager', '00435'),
('current-user-id', 'director', '01300'),
('550e8400-e29b-41d4-a716-446655440000', 'contract_specialist', '00435')
ON CONFLICT DO NOTHING;

-- Insert sample documents for testing approval workflow
INSERT INTO a_00900_doccontrol_documents (title, document_number, discipline, uploaded_by) VALUES
('Test Contract Document', 'CON-2025-001', '00435', 'current-user-id'),
('Construction Specification', 'SPEC-2025-002', '00300', 'current-user-id'),
('Quality Control Document', 'QC-2025-003', '02200', '550e8400-e29b-41d4-a716-446655440000')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- ORIGINAL COMPLEX SCHEMA CONTINUES BELOW
-- ============================================================================

-- ============================================================================
-- 1. GOVERNANCE APPROVAL MATRICES TABLE
-- ============================================================================
-- Main table storing organization-specific approval matrix configurations
-- Each row represents a complete approval workflow for a document type
-- ============================================================================

CREATE TABLE IF NOT EXISTS governance_approval_matrices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id VARCHAR(255) NOT NULL,
    department_code VARCHAR(10) NOT NULL,
    document_type VARCHAR(100) NOT NULL,

    -- Flexible approval levels configuration (JSON for extensibility)
    approval_levels JSONB NOT NULL,

    -- Auto-approval threshold (amount below which no approval needed)
    auto_approval_threshold DECIMAL(15,2) DEFAULT 0,

    -- Default approval deadline in days
    deadline_days INTEGER DEFAULT 7,

    -- Escalation rules (JSON for complex routing logic)
    escalation_rules JSONB DEFAULT '{}',

    -- Email notification templates
    email_templates JSONB DEFAULT '{}',

    -- Status and metadata
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Ensure unique matrix per organization/department/document type
    UNIQUE(organization_id, department_code, document_type)
);

-- ============================================================================
-- 2. GOVERNANCE APPROVAL INSTANCES TABLE
-- ============================================================================
-- Tracks individual approval instances for documents going through approval
-- Links documents to their configured approval matrices
-- ============================================================================

CREATE TABLE IF NOT EXISTS governance_approval_instances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- References
    document_id UUID NOT NULL REFERENCES a_00900_doccontrol_documents(id) ON DELETE CASCADE,
    matrix_id UUID NOT NULL REFERENCES governance_approval_matrices(id),

    -- Approval progress tracking
    current_level INTEGER DEFAULT 1,
    status VARCHAR(50) DEFAULT 'pending',
    started_at TIMESTAMPTZ DEFAULT NOW(),

    -- Deadline tracking
    deadline_at TIMESTAMPTZ,
    escalated_at TIMESTAMPTZ,

    -- Final approval metadata
    approved_at TIMESTAMPTZ,
    approved_by UUID REFERENCES auth.users(id),
    rejection_reason TEXT,

    -- Audit trail
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 3. APPROVAL STEPS TABLE (Optional Enhancement)
-- ============================================================================
-- Detailed tracking of each approval step within an instance
-- Provides granular audit trail for compliance
-- ============================================================================

CREATE TABLE IF NOT EXISTS governance_approval_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    approval_instance_id UUID NOT NULL REFERENCES governance_approval_instances(id) ON DELETE CASCADE,

    -- Step information
    step_number INTEGER NOT NULL,
    approver_role VARCHAR(100) NOT NULL,
    approver_user_id UUID REFERENCES auth.users(id),

    -- Step actions
    status VARCHAR(50) DEFAULT 'pending',
    action_taken VARCHAR(50), -- 'approved', 'rejected', 'escalated'
    action_timestamp TIMESTAMPTZ,

    -- Notifications
    notified_at TIMESTAMPTZ,
    reminder_sent_at TIMESTAMPTZ,

    -- Comments and notes
    comments TEXT,
    attachment_urls TEXT[],

    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(approval_instance_id, step_number)
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Governance Approval Matrices indexes
CREATE INDEX IF NOT EXISTS idx_governance_matrices_org_dept
ON governance_approval_matrices(organization_id, department_code);

CREATE INDEX IF NOT EXISTS idx_governance_matrices_active
ON governance_approval_matrices(organization_id, department_code, document_type)
WHERE is_active = true;

-- Approval Instances indexes
CREATE INDEX IF NOT EXISTS idx_approval_instances_document
ON governance_approval_instances(document_id);

CREATE INDEX IF NOT EXISTS idx_approval_instances_matrix
ON governance_approval_instances(matrix_id);

CREATE INDEX IF NOT EXISTS idx_approval_instances_status
ON governance_approval_instances(status, deadline_at);

CREATE INDEX IF NOT EXISTS idx_approval_instances_deadline
ON governance_approval_instances(deadline_at)
WHERE status = 'pending';

-- Approval Steps indexes
CREATE INDEX IF NOT EXISTS idx_approval_steps_instance
ON governance_approval_steps(approval_instance_id, step_number);

CREATE INDEX IF NOT EXISTS idx_approval_steps_approver
ON governance_approval_steps(approver_user_id, status);

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- Enable RLS
ALTER TABLE governance_approval_matrices ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance_approval_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance_approval_steps ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view matrices for their organization
CREATE POLICY "governance_matrices_select" ON governance_approval_matrices
    FOR SELECT USING (
        organization_id IN (
            SELECT DISTINCT organization_id
            FROM user_organization_access
            WHERE user_id = auth.uid()
        )
    );

-- Policy: Governance department can manage matrices
CREATE POLICY "governance_matrices_manage" ON governance_approval_matrices
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_department_access
            WHERE user_id = auth.uid()
            AND department_code = '01300'
        )
    );

-- Policy: Users can view approval instances for documents they can access
CREATE POLICY "approval_instances_select" ON governance_approval_instances
    FOR SELECT USING (
        document_id IN (
            SELECT id FROM a_00900_doccontrol_documents
            WHERE discipline IN (
                SELECT DISTINCT department_code
                FROM user_department_access
                WHERE user_id = auth.uid()
            )
        )
    );

-- Policy: Approvers can update their assigned instances
CREATE POLICY "approval_instances_update" ON governance_approval_instances
    FOR UPDATE USING (
        status = 'pending'
        AND (
            -- Check if user is in current approval level based on matrix
            EXISTS (
                SELECT 1 FROM governance_approval_matrices m
                WHERE m.id = matrix_id
                AND (m.approval_levels->>'level_' || current_level)::jsonb ? (
                    SELECT role FROM user_roles WHERE user_id = auth.uid()
                )
            )
        )
    );

-- Policy: Users can view approval steps for instances they can access
CREATE POLICY "approval_steps_select" ON governance_approval_steps
    FOR SELECT USING (
        approval_instance_id IN (
            SELECT id FROM governance_approval_instances
            WHERE status IN ('pending', 'approved', 'rejected')
        )
    );

-- Policy: Approvers can update their steps
CREATE POLICY "approval_steps_update" ON governance_approval_steps
    FOR UPDATE USING (
        approver_user_id = auth.uid()
        OR approver_role IN (
            SELECT role FROM user_roles WHERE user_id = auth.uid()
        )
    );

-- ============================================================================
-- TRIGGERS FOR AUTOMATION
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_governance_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers
CREATE TRIGGER update_governance_matrices_updated_at
    BEFORE UPDATE ON governance_approval_matrices
    FOR EACH ROW EXECUTE FUNCTION update_governance_updated_at();

CREATE TRIGGER update_approval_instances_updated_at
    BEFORE UPDATE ON governance_approval_instances
    FOR EACH ROW EXECUTE FUNCTION update_governance_updated_at();

CREATE TRIGGER update_approval_steps_updated_at
    BEFORE UPDATE ON governance_approval_steps
    FOR EACH ROW EXECUTE FUNCTION update_governance_updated_at();

-- ============================================================================
-- SAMPLE DATA INSERTION (for testing)
-- ============================================================================

-- Insert sample approval matrix for a fictional organization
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
    ]',
    50000.00,
    7,
    '{"auto_escalate_after_days": 2, "escalate_to": "director"}',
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
    }'
) ON CONFLICT (organization_id, department_code, document_type) DO NOTHING;

-- ============================================================================
-- GRANTS FOR APPLICATION ACCESS
-- ============================================================================

-- Grant necessary permissions to authenticated users
GRANT SELECT, INSERT, UPDATE ON governance_approval_matrices TO authenticated;
GRANT SELECT, INSERT, UPDATE ON governance_approval_instances TO authenticated;
GRANT SELECT, INSERT, UPDATE ON governance_approval_steps TO authenticated;

-- Grant usage on sequences if any are used
-- (UUID generation doesn't require additional grants)

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE governance_approval_matrices IS 'Flexible approval matrix configurations per organization and department';
COMMENT ON TABLE governance_approval_instances IS 'Tracks individual document approval workflows and their progress';
COMMENT ON TABLE governance_approval_steps IS 'Detailed audit trail of each approval step within workflows';

COMMENT ON COLUMN governance_approval_matrices.approval_levels IS 'JSON array defining hierarchical approval levels with roles and deadlines';
COMMENT ON COLUMN governance_approval_matrices.auto_approval_threshold IS 'Monetary threshold below which documents are auto-approved';
COMMENT ON COLUMN governance_approval_matrices.escalation_rules IS 'JSON rules for automatic escalation of overdue approvals';
COMMENT ON COLUMN governance_approval_matrices.email_templates IS 'Customizable email templates for different approval events';

COMMENT ON COLUMN governance_approval_instances.current_level IS 'Current approval level in the workflow (1-based)';
COMMENT ON COLUMN governance_approval_instances.deadline_at IS 'Calculated deadline based on matrix configuration';

COMMENT ON COLUMN governance_approval_steps.approver_role IS 'Required role for this approval step (flexible assignment)';

-- ============================================================================
-- MIGRATION NOTES
-- ============================================================================
-- This schema is designed to be:
-- 1. Organization-agnostic: Same schema works for all clients
-- 2. Flexible: JSON fields allow customization without schema changes
-- 3. Audit-compliant: Comprehensive tracking of all approval actions
-- 4. Scalable: Indexes optimized for high-volume approval workflows
--
-- Migration Path:
-- 1. Deploy schema to development environment
-- 2. Test with sample organizational data
-- 3. Deploy to staging for realistic load testing
-- 4. Production deployment with rollback plan
-- ============================================================================
