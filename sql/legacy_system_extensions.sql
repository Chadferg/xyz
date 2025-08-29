-- Legacy System Integration Extensions
-- Creation sequence: 5 of 5 (Legacy System Support)
-- Run AFTER: populate_approval_system_test_data.sql

-- =====================================================
-- LEGACY SYSTEM INTEGRATION SCHEMA EXTENSIONS
-- =====================================================

-- Enable legacy system support for existing tables
-- These extensions allow for hybrid operation during migration

-- =====================================================
-- 1. PETTY CASH LEGACY SYSTEM EXTENSIONS
-- =====================================================

-- Add legacy system tracking columns to petty cash
DO $$ 
BEGIN
    -- Add legacy system columns if they don't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'petty_cash_requests' AND column_name = 'legacy_system_id') THEN
        ALTER TABLE petty_cash_requests 
        ADD COLUMN legacy_system_id VARCHAR(100),
        ADD COLUMN legacy_sync_status VARCHAR(20) DEFAULT 'pending',
        ADD COLUMN legacy_last_sync TIMESTAMPTZ,
        ADD COLUMN is_legacy_originated BOOLEAN DEFAULT FALSE,
        ADD COLUMN legacy_system_name VARCHAR(50),
        ADD COLUMN legacy_reference VARCHAR(100),
        ADD COLUMN sync_direction VARCHAR(20) DEFAULT 'bidirectional';
        
        -- Add indexes for performance
        CREATE INDEX idx_petty_cash_legacy_system_id ON petty_cash_requests(legacy_system_id);
        CREATE INDEX idx_petty_cash_legacy_sync_status ON petty_cash_requests(legacy_sync_status);
        CREATE INDEX idx_petty_cash_is_legacy_originated ON petty_cash_requests(is_legacy_originated);
        
        RAISE NOTICE 'Added legacy system extensions to petty_cash_requests table';
    END IF;
END $$;

-- =====================================================
-- 2. APPROVAL SYSTEM LEGACY EXTENSIONS
-- =====================================================

-- Add legacy system tracking to approval instances
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'approval_instances' AND column_name = 'legacy_workflow_id') THEN
        ALTER TABLE approval_instances
        ADD COLUMN legacy_workflow_id VARCHAR(100),
        ADD COLUMN legacy_system_name VARCHAR(50),
        ADD COLUMN legacy_sync_status VARCHAR(20) DEFAULT 'pending',
        ADD COLUMN legacy_last_sync TIMESTAMPTZ,
        ADD COLUMN sync_direction VARCHAR(20) DEFAULT 'bidirectional',
        ADD COLUMN legacy_document_id VARCHAR(100),
        ADD COLUMN legacy_created_by VARCHAR(100);
        
        -- Add indexes
        CREATE INDEX idx_approval_legacy_workflow_id ON approval_instances(legacy_workflow_id);
        CREATE INDEX idx_approval_legacy_sync_status ON approval_instances(legacy_sync_status);
        CREATE INDEX idx_approval_legacy_system_name ON approval_instances(legacy_system_name);
        
        RAISE NOTICE 'Added legacy system extensions to approval_instances table';
    END IF;
END $$;

-- Add legacy user mapping to approval steps
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'approval_steps' AND column_name = 'legacy_approver_id') THEN
        ALTER TABLE approval_steps
        ADD COLUMN legacy_approver_id VARCHAR(100),
        ADD COLUMN legacy_step_id VARCHAR(100),
        ADD COLUMN legacy_sync_status VARCHAR(20) DEFAULT 'pending';
        
        CREATE INDEX idx_approval_steps_legacy_approver ON approval_steps(legacy_approver_id);
        CREATE INDEX idx_approval_steps_legacy_step_id ON approval_steps(legacy_step_id);
        
        RAISE NOTICE 'Added legacy system extensions to approval_steps table';
    END IF;
END $$;

-- =====================================================
-- 3. LEGACY USER MAPPING TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS legacy_user_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    new_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    legacy_user_id VARCHAR(100) NOT NULL,
    legacy_system_name VARCHAR(50) NOT NULL,
    legacy_username VARCHAR(100),
    legacy_email VARCHAR(255),
    legacy_full_name VARCHAR(255),
    legacy_roles JSONB,
    role_mapping JSONB, -- Maps legacy roles to new system roles
    sync_status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_sync TIMESTAMPTZ,
    
    CONSTRAINT unique_legacy_user_system UNIQUE(legacy_user_id, legacy_system_name)
);

-- Add indexes for user mapping
CREATE INDEX idx_legacy_user_mapping_new_user ON legacy_user_mapping(new_user_id);
CREATE INDEX idx_legacy_user_mapping_legacy_system ON legacy_user_mapping(legacy_system_name);
CREATE INDEX idx_legacy_user_mapping_sync_status ON legacy_user_mapping(sync_status);

-- =====================================================
-- 4. LEGACY SYSTEM CONFIGURATION TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS legacy_system_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    system_name VARCHAR(50) UNIQUE NOT NULL,
    system_type VARCHAR(30) NOT NULL, -- 'erp', 'financial', 'approval', 'document'
    api_endpoint VARCHAR(500),
    authentication_type VARCHAR(30), -- 'oauth', 'api_key', 'basic_auth', 'saml'
    authentication_config JSONB,
    sync_enabled BOOLEAN DEFAULT TRUE,
    sync_frequency_minutes INTEGER DEFAULT 60,
    last_sync TIMESTAMPTZ,
    sync_direction VARCHAR(20) DEFAULT 'bidirectional', -- 'inbound', 'outbound', 'bidirectional'
    field_mappings JSONB, -- Maps legacy fields to new system fields
    status_mappings JSONB, -- Maps legacy statuses to new system statuses
    migration_status VARCHAR(20) DEFAULT 'planning', -- 'planning', 'in_progress', 'completed', 'rollback'
    migration_start_date TIMESTAMPTZ,
    migration_completion_date TIMESTAMPTZ,
    rollback_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Add indexes for system config
CREATE INDEX idx_legacy_system_config_type ON legacy_system_config(system_type);
CREATE INDEX idx_legacy_system_config_sync_enabled ON legacy_system_config(sync_enabled);
CREATE INDEX idx_legacy_system_config_migration_status ON legacy_system_config(migration_status);

-- =====================================================
-- 5. SYNC LOG TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS legacy_sync_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    system_name VARCHAR(50) REFERENCES legacy_system_config(system_name),
    sync_type VARCHAR(30), -- 'full', 'incremental', 'manual'
    sync_direction VARCHAR(20), -- 'inbound', 'outbound'
    table_name VARCHAR(100),
    operation VARCHAR(20), -- 'insert', 'update', 'delete', 'sync'
    record_count INTEGER,
    success_count INTEGER,
    error_count INTEGER,
    sync_status VARCHAR(20), -- 'started', 'completed', 'failed', 'partial'
    start_time TIMESTAMPTZ DEFAULT NOW(),
    end_time TIMESTAMPTZ,
    duration_seconds INTEGER,
    error_details JSONB,
    sync_metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for sync log
CREATE INDEX idx_legacy_sync_log_system ON legacy_sync_log(system_name);
CREATE INDEX idx_legacy_sync_log_status ON legacy_sync_log(sync_status);
CREATE INDEX idx_legacy_sync_log_table ON legacy_sync_log(table_name);
CREATE INDEX idx_legacy_sync_log_created_at ON legacy_sync_log(created_at);

-- =====================================================
-- 6. DATA VALIDATION TRIGGERS
-- =====================================================

-- Validation trigger for petty cash legacy sync
CREATE OR REPLACE FUNCTION validate_petty_cash_legacy_sync()
RETURNS TRIGGER AS $$
BEGIN
    -- Prevent duplicate entries from sync issues
    IF NEW.legacy_system_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM petty_cash_requests 
        WHERE legacy_system_id = NEW.legacy_system_id 
        AND id != NEW.id
    ) THEN
        RAISE EXCEPTION 'Duplicate legacy system ID: %', NEW.legacy_system_id;
    END IF;
    
    -- Validate amount consistency for legacy-originated requests
    IF NEW.is_legacy_originated AND NEW.amount <= 0 THEN
        RAISE EXCEPTION 'Invalid amount from legacy system: %', NEW.amount;
    END IF;
    
    -- Update sync timestamp
    IF NEW.legacy_sync_status = 'synced' AND OLD.legacy_sync_status != 'synced' THEN
        NEW.legacy_last_sync = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to petty cash table
DROP TRIGGER IF EXISTS petty_cash_legacy_validation ON petty_cash_requests;
CREATE TRIGGER petty_cash_legacy_validation
    BEFORE INSERT OR UPDATE ON petty_cash_requests
    FOR EACH ROW EXECUTE FUNCTION validate_petty_cash_legacy_sync();

-- Validation trigger for approval instances
CREATE OR REPLACE FUNCTION validate_approval_legacy_sync()
RETURNS TRIGGER AS $$
BEGIN
    -- Prevent duplicate legacy workflow IDs
    IF NEW.legacy_workflow_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM approval_instances 
        WHERE legacy_workflow_id = NEW.legacy_workflow_id 
        AND legacy_system_name = NEW.legacy_system_name
        AND id != NEW.id
    ) THEN
        RAISE EXCEPTION 'Duplicate legacy workflow ID for system %: %', 
                       NEW.legacy_system_name, NEW.legacy_workflow_id;
    END IF;
    
    -- Update sync timestamp
    IF NEW.legacy_sync_status = 'synced' AND OLD.legacy_sync_status != 'synced' THEN
        NEW.legacy_last_sync = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to approval instances
DROP TRIGGER IF EXISTS approval_legacy_validation ON approval_instances;
CREATE TRIGGER approval_legacy_validation
    BEFORE INSERT OR UPDATE ON approval_instances
    FOR EACH ROW EXECUTE FUNCTION validate_approval_legacy_sync();

-- =====================================================
-- 7. UTILITY FUNCTIONS FOR LEGACY INTEGRATION
-- =====================================================

-- Function to map legacy user to new system user
CREATE OR REPLACE FUNCTION map_legacy_user(
    p_legacy_user_id VARCHAR(100),
    p_legacy_system_name VARCHAR(50)
) RETURNS UUID AS $$
DECLARE
    v_new_user_id UUID;
BEGIN
    SELECT new_user_id INTO v_new_user_id
    FROM legacy_user_mapping
    WHERE legacy_user_id = p_legacy_user_id
      AND legacy_system_name = p_legacy_system_name
      AND sync_status = 'active';
    
    RETURN v_new_user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to translate legacy status to new system status
CREATE OR REPLACE FUNCTION translate_legacy_status(
    p_legacy_status VARCHAR(50),
    p_system_name VARCHAR(50),
    p_entity_type VARCHAR(50) -- 'petty_cash', 'approval'
) RETURNS VARCHAR(50) AS $$
DECLARE
    v_status_mapping JSONB;
    v_new_status VARCHAR(50);
BEGIN
    -- Get status mapping from config
    SELECT status_mappings INTO v_status_mapping
    FROM legacy_system_config
    WHERE system_name = p_system_name;
    
    -- Extract mapping for specific entity type
    v_new_status := v_status_mapping->p_entity_type->>p_legacy_status;
    
    -- Return mapped status or default to 'pending'
    RETURN COALESCE(v_new_status, 'pending');
END;
$$ LANGUAGE plpgsql;

-- Function to log sync operations
CREATE OR REPLACE FUNCTION log_legacy_sync(
    p_system_name VARCHAR(50),
    p_sync_type VARCHAR(30),
    p_sync_direction VARCHAR(20),
    p_table_name VARCHAR(100),
    p_operation VARCHAR(20),
    p_record_count INTEGER,
    p_success_count INTEGER,
    p_error_count INTEGER,
    p_sync_status VARCHAR(20),
    p_error_details JSONB DEFAULT NULL,
    p_sync_metadata JSONB DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    v_log_id UUID;
BEGIN
    INSERT INTO legacy_sync_log (
        system_name, sync_type, sync_direction, table_name, operation,
        record_count, success_count, error_count, sync_status,
        error_details, sync_metadata, end_time, duration_seconds
    ) VALUES (
        p_system_name, p_sync_type, p_sync_direction, p_table_name, p_operation,
        p_record_count, p_success_count, p_error_count, p_sync_status,
        p_error_details, p_sync_metadata, NOW(), 
        EXTRACT(EPOCH FROM (NOW() - (SELECT start_time FROM legacy_sync_log 
                                   WHERE system_name = p_system_name 
                                   ORDER BY created_at DESC LIMIT 1)))::INTEGER
    ) RETURNING id INTO v_log_id;
    
    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 8. VIEWS FOR UNIFIED DATA ACCESS
-- =====================================================

-- Unified view for petty cash combining legacy and new data
CREATE OR REPLACE VIEW unified_petty_cash_view AS
SELECT 
    id,
    request_date,
    amount,
    purpose,
    status,
    priority,
    requested_by_name,
    CASE 
        WHEN is_legacy_originated THEN legacy_system_name
        ELSE 'new_system'
    END as source_system,
    legacy_system_id,
    legacy_sync_status,
    created_at,
    updated_at
FROM petty_cash_requests;

-- Unified view for approval instances
CREATE OR REPLACE VIEW unified_approval_instances_view AS
SELECT 
    id,
    document_reference,
    document_title,
    status,
    priority,
    current_step,
    total_steps,
    initiated_at,
    due_date,
    CASE 
        WHEN legacy_workflow_id IS NOT NULL THEN legacy_system_name
        ELSE 'new_system'
    END as source_system,
    legacy_workflow_id,
    legacy_sync_status,
    created_at,
    updated_at
FROM approval_instances;

-- =====================================================
-- 9. ROW LEVEL SECURITY FOR LEGACY TABLES
-- =====================================================

-- Enable RLS on legacy tables
ALTER TABLE legacy_user_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE legacy_system_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE legacy_sync_log ENABLE ROW LEVEL SECURITY;

-- Policy for legacy user mapping (users can see their own mappings)
CREATE POLICY "Users can view own legacy mappings" ON legacy_user_mapping
    FOR SELECT USING (auth.uid() = new_user_id);

-- Policy for system admins to manage legacy config
CREATE POLICY "Admins can manage legacy config" ON legacy_system_config
    FOR ALL USING (
        auth.uid() IN (
            SELECT user_id FROM user_roles 
            WHERE role_name IN ('admin', 'system_admin')
        )
    );

-- Policy for sync log access (admins and system users)
CREATE POLICY "System users can view sync logs" ON legacy_sync_log
    FOR SELECT USING (
        auth.uid() IN (
            SELECT user_id FROM user_roles 
            WHERE role_name IN ('admin', 'system_admin', 'it_support')
        )
    );

-- =====================================================
-- 10. SAMPLE LEGACY SYSTEM CONFIGURATIONS
-- =====================================================

-- Insert sample legacy system configurations
INSERT INTO legacy_system_config (
    system_name,
    system_type,
    api_endpoint,
    authentication_type,
    authentication_config,
    field_mappings,
    status_mappings,
    created_by
) VALUES 
-- SAP ERP Configuration
(
    'SAP_ERP_PROD',
    'erp',
    'https://sap.company.com/api/v1',
    'oauth',
    '{"client_id": "construct_ai", "scope": "finance approval"}'::jsonb,
    '{
        "petty_cash": {
            "id": "DOCUMENT_ID",
            "amount": "AMOUNT",
            "purpose": "DESCRIPTION",
            "requested_by": "REQUESTOR_NAME",
            "status": "STATUS_CODE"
        },
        "approval": {
            "workflow_id": "WF_ID",
            "document_ref": "DOC_REF",
            "status": "WF_STATUS"
        }
    }'::jsonb,
    '{
        "petty_cash": {
            "APP": "approved",
            "REJ": "rejected",
            "PEN": "pending"
        },
        "approval": {
            "APPROVED": "approved",
            "REJECTED": "rejected", 
            "IN_PROGRESS": "in_progress"
        }
    }'::jsonb,
    '99999999-9999-9999-9999-999999999999'
),
-- Oracle ERP Configuration
(
    'ORACLE_ERP_PROD',
    'erp',
    'https://oracle.company.com/rest/v1',
    'basic_auth',
    '{"username": "construct_ai_service", "auth_header": "Authorization"}'::jsonb,
    '{
        "petty_cash": {
            "id": "expense_id",
            "amount": "expense_amount",
            "purpose": "expense_description",
            "status": "approval_status"
        }
    }'::jsonb,
    '{
        "petty_cash": {
            "APPROVED": "approved",
            "REJECTED": "rejected",
            "SUBMITTED": "pending"
        }
    }'::jsonb,
    '99999999-9999-9999-9999-999999999999'
),
-- SharePoint Workflow Configuration
(
    'SHAREPOINT_WORKFLOWS',
    'approval',
    'https://company.sharepoint.com/_api/web',
    'oauth',
    '{"client_id": "construct_ai_sp", "tenant": "company.onmicrosoft.com"}'::jsonb,
    '{
        "approval": {
            "workflow_id": "WorkflowInstanceId",
            "status": "WorkflowStatus",
            "document_title": "Title"
        }
    }'::jsonb,
    '{
        "approval": {
            "Completed": "approved",
            "Cancelled": "rejected",
            "In Progress": "in_progress"
        }
    }'::jsonb,
    '99999999-9999-9999-9999-999999999999'
);

-- =====================================================
-- 11. SAMPLE LEGACY USER MAPPINGS
-- =====================================================

-- Insert sample legacy user mappings
INSERT INTO legacy_user_mapping (
    new_user_id,
    legacy_user_id,
    legacy_system_name,
    legacy_username,
    legacy_email,
    legacy_full_name,
    legacy_roles,
    role_mapping
) VALUES
(
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'SAP_USER_001',
    'SAP_ERP_PROD',
    'alex.procurement',
    'alex.procurement@company.com',
    'Alex Procurement Manager',
    '["PROC_MGR", "BUYER"]'::jsonb,
    '{"PROC_MGR": "procurement_manager", "BUYER": "procurement_officer"}'::jsonb
),
(
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'ORACLE_USER_002',
    'ORACLE_ERP_PROD',
    'dana.finance',
    'dana.finance@company.com',
    'Dana Finance Director',
    '["FIN_DIR", "APPROVER"]'::jsonb,
    '{"FIN_DIR": "finance_director", "APPROVER": "finance_approver"}'::jsonb
),
(
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'SP_USER_003',
    'SHAREPOINT_WORKFLOWS',
    'chris.safety',
    'chris.safety@company.com',
    'Chris Safety Officer',
    '["SAFETY_OFF", "HSE_REVIEWER"]'::jsonb,
    '{"SAFETY_OFF": "safety_officer", "HSE_REVIEWER": "hse_reviewer"}'::jsonb
);

-- =====================================================
-- 12. VERIFICATION AND SUMMARY
-- =====================================================

-- Verify extension installation
DO $$
DECLARE
    petty_cash_cols INTEGER;
    approval_cols INTEGER;
    config_count INTEGER;
    mapping_count INTEGER;
BEGIN
    -- Count new columns in petty cash table
    SELECT COUNT(*) INTO petty_cash_cols
    FROM information_schema.columns
    WHERE table_name = 'petty_cash_requests' 
      AND column_name IN ('legacy_system_id', 'legacy_sync_status', 'is_legacy_originated');
    
    -- Count new columns in approval instances
    SELECT COUNT(*) INTO approval_cols
    FROM information_schema.columns
    WHERE table_name = 'approval_instances'
      AND column_name IN ('legacy_workflow_id', 'legacy_system_name', 'legacy_sync_status');
    
    -- Count configuration records
    SELECT COUNT(*) INTO config_count FROM legacy_system_config;
    SELECT COUNT(*) INTO mapping_count FROM legacy_user_mapping;
    
    -- Display summary
    RAISE NOTICE '=== LEGACY SYSTEM INTEGRATION EXTENSIONS SUMMARY ===';
    RAISE NOTICE 'Petty Cash Legacy Columns Added: %', petty_cash_cols;
    RAISE NOTICE 'Approval System Legacy Columns Added: %', approval_cols;
    RAISE NOTICE 'Legacy System Configurations: %', config_count;
    RAISE NOTICE 'Legacy User Mappings: %', mapping_count;
    RAISE NOTICE 'Additional Tables Created: 4 (config, mapping, sync_log, unified views)';
    RAISE NOTICE 'Validation Triggers: 2 (petty_cash, approval_instances)';
    RAISE NOTICE 'Utility Functions: 3 (user_mapping, status_translation, sync_logging)';
    RAISE NOTICE '============================================================';
    
    IF petty_cash_cols >= 3 AND approval_cols >= 3 THEN
        RAISE NOTICE 'Legacy system integration extensions installed successfully!';
    ELSE
        RAISE WARNING 'Some legacy extensions may not have been installed properly';
    END IF;
END $$;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

SELECT 'Legacy System Integration Extensions Complete!' as status,
       'Systems ready for hybrid operation during migration' as message,
       NOW() as completed_at;
