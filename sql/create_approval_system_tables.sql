-- Enterprise Approval System Database Schema
-- Phase 1: Core Infrastructure for Procurement & Safety Approvals

-- =====================================================
-- 1. APPROVAL WORKFLOW TEMPLATES (Governance-managed)
-- =====================================================
CREATE TABLE IF NOT EXISTS approval_workflow_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    department VARCHAR(100) NOT NULL, -- 'procurement', 'safety', 'finance'
    document_type VARCHAR(100) NOT NULL, -- 'rfq', 'purchase_order', 'work_order', 'inspection_report'
    approval_matrix JSONB NOT NULL, -- governance-defined routing rules
    conditions JSONB, -- amount thresholds, risk levels, department rules
    requires_esignature BOOLEAN DEFAULT true,
    escalation_hours INTEGER DEFAULT 48, -- default escalation time
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. APPROVAL INSTANCES (Specific document approvals)
-- =====================================================
CREATE TABLE IF NOT EXISTS approval_instances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_template_id UUID REFERENCES approval_workflow_templates(id),
    document_id UUID, -- references the actual document being approved
    document_type VARCHAR(100) NOT NULL,
    document_reference VARCHAR(255) NOT NULL, -- RFQ-2024-001, PO-2024-123, etc.
    document_title VARCHAR(500),
    current_step INTEGER DEFAULT 1,
    total_steps INTEGER DEFAULT 1,
    status VARCHAR(50) DEFAULT 'pending', -- pending, in_progress, approved, rejected, escalated, cancelled
    priority VARCHAR(20) DEFAULT 'normal', -- critical, high, normal, low
    initiated_by UUID REFERENCES auth.users(id) NOT NULL,
    initiated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    due_date TIMESTAMP WITH TIME ZONE, -- when approval is needed by
    completed_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}', -- document-specific data for routing decisions (amount, risk_score, etc.)
    notes TEXT, -- initiator notes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 3. APPROVAL STEPS (Individual approval actions)
-- =====================================================
CREATE TABLE IF NOT EXISTS approval_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    approval_instance_id UUID REFERENCES approval_instances(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    step_name VARCHAR(255), -- human-readable step name
    approver_role VARCHAR(100) NOT NULL, -- 'procurement_manager', 'safety_officer', 'finance_director'
    approver_user_id UUID REFERENCES auth.users(id),
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected, delegated, escalated, skipped
    decision_date TIMESTAMP WITH TIME ZONE,
    comments TEXT,
    rejection_reason TEXT,
    esignature_data JSONB, -- signature metadata, IP, timestamp, etc.
    escalation_date TIMESTAMP WITH TIME ZONE, -- when this step should escalate
    escalated_at TIMESTAMP WITH TIME ZONE,
    escalated_to UUID REFERENCES auth.users(id), -- who it was escalated to
    is_required BOOLEAN DEFAULT true,
    is_parallel BOOLEAN DEFAULT false, -- can be approved in parallel with other steps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_step_per_instance UNIQUE (approval_instance_id, step_order)
);

-- =====================================================
-- 4. INTERNAL NOTIFICATIONS SYSTEM
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'approval_request', 'escalation', 'reminder', 'completed', 'rejected', 'cancelled'
    category VARCHAR(50) DEFAULT 'approval', -- 'approval', 'system', 'alert'
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    approval_instance_id UUID REFERENCES approval_instances(id) ON DELETE CASCADE,
    approval_step_id UUID REFERENCES approval_steps(id) ON DELETE CASCADE,
    priority VARCHAR(20) DEFAULT 'normal', -- critical, high, normal, low
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    action_required BOOLEAN DEFAULT false, -- requires user action
    action_url VARCHAR(500), -- direct link to approval action
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE -- for temporary notifications
);

-- =====================================================
-- 5. E-SIGNATURE AUDIT TRAIL
-- =====================================================
CREATE TABLE IF NOT EXISTS esignature_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    approval_step_id UUID REFERENCES approval_steps(id) ON DELETE CASCADE,
    approval_instance_id UUID REFERENCES approval_instances(id) ON DELETE CASCADE,
    signer_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    signature_method VARCHAR(50) NOT NULL, -- 'digital_signature', 'typed_name', 'biometric', 'pin_auth'
    signature_data JSONB NOT NULL, -- encrypted signature data
    signature_hash VARCHAR(255), -- hash of signature for verification
    ip_address INET,
    user_agent TEXT,
    location_data JSONB, -- geolocation if available
    signed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    document_hash VARCHAR(255) NOT NULL, -- hash of document at time of signing
    document_version VARCHAR(50), -- document version when signed
    certificate_data JSONB, -- digital certificate info if applicable
    is_valid BOOLEAN DEFAULT true,
    invalidated_at TIMESTAMP WITH TIME ZONE,
    invalidation_reason TEXT
);

-- =====================================================
-- 6. APPROVAL DELEGATION
-- =====================================================
CREATE TABLE IF NOT EXISTS approval_delegations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delegator_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    delegate_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role_filter VARCHAR(100), -- specific role this delegation applies to, NULL for all
    department_filter VARCHAR(100), -- specific department, NULL for all
    start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_date TIMESTAMP WITH TIME ZONE, -- NULL for indefinite
    is_active BOOLEAN DEFAULT true,
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT no_self_delegation CHECK (delegator_user_id != delegate_user_id)
);

-- =====================================================
-- 7. APPROVAL HISTORY LOG (Audit trail)
-- =====================================================
CREATE TABLE IF NOT EXISTS approval_history_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    approval_instance_id UUID REFERENCES approval_instances(id) ON DELETE CASCADE,
    approval_step_id UUID REFERENCES approval_steps(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL, -- 'created', 'assigned', 'approved', 'rejected', 'escalated', 'delegated', 'cancelled'
    actor_user_id UUID REFERENCES auth.users(id),
    target_user_id UUID REFERENCES auth.users(id), -- for delegation/assignment actions
    old_values JSONB, -- previous state for audit
    new_values JSONB, -- new state for audit
    comments TEXT,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES for Performance
-- =====================================================

-- Approval workflow templates
CREATE INDEX IF NOT EXISTS idx_approval_templates_dept_type ON approval_workflow_templates(department, document_type, is_active);

-- Approval instances
CREATE INDEX IF NOT EXISTS idx_approval_instances_status ON approval_instances(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_approval_instances_initiator ON approval_instances(initiated_by, status);
CREATE INDEX IF NOT EXISTS idx_approval_instances_type ON approval_instances(document_type, status);
CREATE INDEX IF NOT EXISTS idx_approval_instances_reference ON approval_instances(document_reference);

-- Approval steps
CREATE INDEX IF NOT EXISTS idx_approval_steps_approver ON approval_steps(approver_user_id, status);
CREATE INDEX IF NOT EXISTS idx_approval_steps_instance_order ON approval_steps(approval_instance_id, step_order);
CREATE INDEX IF NOT EXISTS idx_approval_steps_status ON approval_steps(status, escalation_date);
CREATE INDEX IF NOT EXISTS idx_approval_steps_role ON approval_steps(approver_role, status);

-- Notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON internal_notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON internal_notifications(type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_expires ON internal_notifications(expires_at) WHERE expires_at IS NOT NULL;

-- E-signature audit
CREATE INDEX IF NOT EXISTS idx_esignature_step ON esignature_audit(approval_step_id);
CREATE INDEX IF NOT EXISTS idx_esignature_signer ON esignature_audit(signer_user_id, signed_at DESC);

-- Delegations
CREATE INDEX IF NOT EXISTS idx_delegations_active ON approval_delegations(delegator_user_id, is_active, start_date, end_date);

-- History log
CREATE INDEX IF NOT EXISTS idx_history_instance ON approval_history_log(approval_instance_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_history_actor ON approval_history_log(actor_user_id, created_at DESC);

-- =====================================================
-- TRIGGERS for automatic updates
-- =====================================================

-- Update timestamp trigger for approval_workflow_templates
CREATE OR REPLACE FUNCTION update_approval_template_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_approval_template_timestamp ON approval_workflow_templates;
CREATE TRIGGER trigger_update_approval_template_timestamp
    BEFORE UPDATE ON approval_workflow_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_approval_template_timestamp();

-- Update timestamp trigger for approval_instances
CREATE OR REPLACE FUNCTION update_approval_instance_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_approval_instance_timestamp ON approval_instances;
CREATE TRIGGER trigger_update_approval_instance_timestamp
    BEFORE UPDATE ON approval_instances
    FOR EACH ROW
    EXECUTE FUNCTION update_approval_instance_timestamp();

-- Update timestamp trigger for approval_steps
CREATE OR REPLACE FUNCTION update_approval_step_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_approval_step_timestamp ON approval_steps;
CREATE TRIGGER trigger_update_approval_step_timestamp
    BEFORE UPDATE ON approval_steps
    FOR EACH ROW
    EXECUTE FUNCTION update_approval_step_timestamp();

-- =====================================================
-- ROW LEVEL SECURITY POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE approval_workflow_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE esignature_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_delegations ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_history_log ENABLE ROW LEVEL SECURITY;

-- Approval workflow templates - governance users can manage, others can read
DROP POLICY IF EXISTS "governance_can_manage_templates" ON approval_workflow_templates;
CREATE POLICY "governance_can_manage_templates" ON approval_workflow_templates
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_management um 
            WHERE um.user_id = auth.uid() 
            AND (um.role = 'admin' OR um.role = 'governance_admin')
        )
    );

DROP POLICY IF EXISTS "users_can_view_active_templates" ON approval_workflow_templates;
CREATE POLICY "users_can_view_active_templates" ON approval_workflow_templates
    FOR SELECT USING (is_active = true);

-- Approval instances - users can see instances they're involved in
DROP POLICY IF EXISTS "users_can_view_relevant_instances" ON approval_instances;
CREATE POLICY "users_can_view_relevant_instances" ON approval_instances
    FOR SELECT USING (
        auth.uid() = initiated_by OR
        EXISTS (
            SELECT 1 FROM approval_steps
            WHERE approval_steps.approval_instance_id = approval_instances.id
            AND approval_steps.approver_user_id = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM user_management um 
            WHERE um.user_id = auth.uid() 
            AND um.role IN ('admin', 'governance_admin')
        )
    );

-- Users can create approval instances
DROP POLICY IF EXISTS "users_can_create_instances" ON approval_instances;
CREATE POLICY "users_can_create_instances" ON approval_instances
    FOR INSERT WITH CHECK (auth.uid() = initiated_by);

-- Users can update instances they initiated (limited fields)
DROP POLICY IF EXISTS "users_can_update_own_instances" ON approval_instances;
CREATE POLICY "users_can_update_own_instances" ON approval_instances
    FOR UPDATE USING (auth.uid() = initiated_by);

-- Approval steps - users can see and act on their assigned steps
DROP POLICY IF EXISTS "users_can_view_assigned_steps" ON approval_steps;
CREATE POLICY "users_can_view_assigned_steps" ON approval_steps
    FOR SELECT USING (
        approver_user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM approval_instances ai
            WHERE ai.id = approval_steps.approval_instance_id
            AND ai.initiated_by = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM user_management um 
            WHERE um.user_id = auth.uid() 
            AND um.role IN ('admin', 'governance_admin')
        )
    );

-- Users can update steps assigned to them
DROP POLICY IF EXISTS "users_can_update_assigned_steps" ON approval_steps;
CREATE POLICY "users_can_update_assigned_steps" ON approval_steps
    FOR UPDATE USING (approver_user_id = auth.uid());

-- Notifications - users can only see their own notifications
DROP POLICY IF EXISTS "users_can_view_own_notifications" ON internal_notifications;
CREATE POLICY "users_can_view_own_notifications" ON internal_notifications
    FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "users_can_update_own_notifications" ON internal_notifications;
CREATE POLICY "users_can_update_own_notifications" ON internal_notifications
    FOR UPDATE USING (user_id = auth.uid());

-- E-signature audit - read-only for compliance
DROP POLICY IF EXISTS "users_can_view_own_signatures" ON esignature_audit;
CREATE POLICY "users_can_view_own_signatures" ON esignature_audit
    FOR SELECT USING (
        signer_user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM user_management um 
            WHERE um.user_id = auth.uid() 
            AND um.role IN ('admin', 'governance_admin', 'compliance_officer')
        )
    );

-- Delegations - users can manage their own delegations
DROP POLICY IF EXISTS "users_can_manage_own_delegations" ON approval_delegations;
CREATE POLICY "users_can_manage_own_delegations" ON approval_delegations
    FOR ALL USING (
        delegator_user_id = auth.uid() OR
        delegate_user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM user_management um 
            WHERE um.user_id = auth.uid() 
            AND um.role IN ('admin', 'governance_admin')
        )
    );

-- History log - read-only audit trail
DROP POLICY IF EXISTS "users_can_view_relevant_history" ON approval_history_log;
CREATE POLICY "users_can_view_relevant_history" ON approval_history_log
    FOR SELECT USING (
        actor_user_id = auth.uid() OR
        target_user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM approval_instances ai
            WHERE ai.id = approval_history_log.approval_instance_id
            AND (ai.initiated_by = auth.uid() OR EXISTS (
                SELECT 1 FROM approval_steps
                WHERE approval_steps.approval_instance_id = ai.id
                AND approval_steps.approver_user_id = auth.uid()
            ))
        ) OR
        EXISTS (
            SELECT 1 FROM user_management um 
            WHERE um.user_id = auth.uid() 
            AND um.role IN ('admin', 'governance_admin', 'compliance_officer')
        )
    );

-- =====================================================
-- COMMENTS for documentation
-- =====================================================

COMMENT ON TABLE approval_workflow_templates IS 'Governance-managed approval workflow templates for different document types';
COMMENT ON TABLE approval_instances IS 'Individual approval instances for specific documents';
COMMENT ON TABLE approval_steps IS 'Individual approval steps within an approval workflow';
COMMENT ON TABLE internal_notifications IS 'Internal notification system to avoid email dependency';
COMMENT ON TABLE esignature_audit IS 'Complete audit trail for all e-signatures';
COMMENT ON TABLE approval_delegations IS 'Approval delegation management for when users are unavailable';
COMMENT ON TABLE approval_history_log IS 'Complete audit trail of all approval actions';

COMMENT ON COLUMN approval_workflow_templates.approval_matrix IS 'JSONB containing the complete approval routing rules';
COMMENT ON COLUMN approval_workflow_templates.conditions IS 'JSONB containing conditional routing logic (amount thresholds, etc.)';
COMMENT ON COLUMN approval_instances.metadata IS 'JSONB containing document-specific data used for routing decisions';
COMMENT ON COLUMN approval_steps.esignature_data IS 'JSONB containing encrypted e-signature metadata';
COMMENT ON COLUMN internal_notifications.action_url IS 'Direct link to the approval action page';
COMMENT ON COLUMN esignature_audit.signature_data IS 'Encrypted signature data for compliance and verification';
