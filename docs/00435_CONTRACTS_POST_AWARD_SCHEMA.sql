-- ConstructAI - Contracts Post Award Database Schema
-- Creates the a_00435_contracts_post_data table used by dashboard statistics
-- Version: 1.0
-- Date: 2025-09-06

-- =============================================================================
-- CONTRACTS POST AWARD DATA TABLE
-- =============================================================================
-- Stores post-award contract data used by the Template Creation dashboard
-- This table is referenced by the 01300-template-creation-page component
-- for counting documents generated this month

CREATE TABLE IF NOT EXISTS a_00435_contracts_post_data (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    document_number VARCHAR(50) UNIQUE NOT NULL,
    contract_title VARCHAR(500) NOT NULL,
    contract_type VARCHAR(100),

    -- Contract Details
    contractor_name VARCHAR(255),
    contract_value DECIMAL(15,2),
    currency_code VARCHAR(3) DEFAULT 'GBP',

    -- Project & Location Info
    project_code VARCHAR(50),
    project_name VARCHAR(255),
    site_location TEXT,

    -- Contract Dates
    award_date DATE,
    commencement_date DATE,
    completion_date DATE,

    -- Financial Information
    original_value DECIMAL(15,2),
    variations DECIMAL(15,2) DEFAULT 0,
    current_value DECIMAL(15,2),

    -- Status & Progress
    contract_status VARCHAR(50) DEFAULT 'active' CHECK (contract_status IN ('active', 'completed', 'terminated', 'suspended')),
    progress_percentage DECIMAL(5,2) DEFAULT 0,
    days_remaining INTEGER,

    -- Governance & Approval
    required_approvals JSONB DEFAULT '[]'::jsonb,
    approval_status VARCHAR(50) DEFAULT 'pending',
    governance_category VARCHAR(100),

    -- Document Management
    document_count INTEGER DEFAULT 0,
    last_document_date TIMESTAMPTZ,
    template_used_id UUID, -- Reference to governance templates

    -- Audit & Metadata
    created_by UUID,
    approved_by UUID,
    organization_id UUID,
    tags TEXT[],
    notes TEXT,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    signed_at TIMESTAMPTZ
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_contracts_post_status ON a_00435_contracts_post_data(contract_status);
CREATE INDEX IF NOT EXISTS idx_contracts_post_dates ON a_00435_contracts_post_data(created_at DESC, award_date);
CREATE INDEX IF NOT EXISTS idx_contracts_post_project ON a_00435_contracts_post_data(project_code);
CREATE INDEX IF NOT EXISTS idx_contracts_post_org ON a_00435_contracts_post_data(organization_id);
CREATE INDEX IF NOT EXISTS idx_contracts_post_template ON a_00435_contracts_post_data(template_used_id);

-- =============================================================================
-- SAMPLE CONTRACT DATA (ONLY IF NOT EXISTS)
-- =============================================================================
-- Insert sample data only if the table is empty to avoid duplicate key errors

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM a_00435_contracts_post_data LIMIT 1) THEN
        INSERT INTO a_00435_contracts_post_data (
            document_number,
            contract_title,
            contract_type,
            contractor_name,
            contract_value,
            project_code,
            project_name,
            award_date,
            completion_date,
            contract_status,
            progress_percentage,
            document_count,
            created_at
        ) VALUES
(
    'CPA-2025-001',
    'Construction of Administration Building',
    'Construction',
    'ABC Construction Ltd',
    2500000.00,
    'PROJ-001',
    'Corporate Office Development',
    '2025-01-15',
    '2025-12-31',
    'active',
    35.5,
    12,
    '2025-01-20T10:30:00Z'
),
(
    'CPA-2025-002',
    'Electrical Installation Services',
    'Electrical',
    'XYZ Electrical Services',
    180000.00,
    'PROJ-001',
    'Corporate Office Development',
    '2025-02-01',
    '2025-08-15',
    'active',
    65.0,
    8,
    '2025-02-10T14:20:00Z'
),
(
    'CPA-2025-003',
    'Mechanical Engineering Works',
    'Mechanical',
    'MEP Systems Ltd',
    320000.00,
    'PROJ-002',
    'Warehouse Expansion',
    '2025-03-01',
    '2025-10-30',
    'active',
    25.0,
    6,
    '2025-03-15T09:45:00Z'
),
(
    'CPA-2025-004',
    'Quality Assurance Services',
    'Consultancy',
    'Quality Plus Consultants',
    75000.00,
    'PROJ-003',
    'Process Improvement',
    '2025-04-01',
    '2025-12-15',
    'active',
    40.0,
    15,
    '2025-04-10T11:15:00Z'
),
(
    'CPA-2025-005',
    'Health & Safety Compliance Audit',
    'Consultancy',
    'Safety First Ltd',
    45000.00,
    'PROJ-ALL',
    'Corporate Safety Audit',
    '2025-05-01',
    '2025-09-30',
    'completed',
    100.0,
    20,
    '2025-05-20T16:30:00Z'
),
(
    'CPA-2025-006',
    'Structural Engineering Services',
    'Structural',
    'Elite Engineering Group',
    125000.00,
    'PROJ-004',
    'Bridge Maintenance',
    '2025-06-01',
    '2025-11-30',
    'active',
    15.0,
    4,
    '2025-06-05T08:20:00Z'
),
(
    'CPA-2025-007',
    'Landscaping and External Works',
    'Landscaping',
    'GreenScapes Ltd',
    95000.00,
    'PROJ-001',
    'Corporate Office Development',
    '2025-07-01',
    '2025-10-15',
    'active',
    50.0,
    9,
    '2025-07-10T12:45:00Z'
),
(
    'CPA-2025-008',
    'Project Management Services',
    'Management',
    'ProManage Solutions',
    68000.00,
    'PROJ-002',
    'Warehouse Expansion',
    '2025-08-01',
    '2025-12-20',
    'active',
    30.0,
    7,
    '2025-08-15T13:30:00Z'
);

        UPDATE a_00435_contracts_post_data
        SET updated_at = created_at
        WHERE updated_at IS NULL;

    END IF;
END $$;

-- =============================================================================
-- SECURITY POLICIES (RLS)
-- =============================================================================

-- Enable RLS if not already enabled
ALTER TABLE a_00435_contracts_post_data ENABLE ROW LEVEL SECURITY;

-- Access policy for contracts post-award data - allow all authenticated users to read
DROP POLICY IF EXISTS contracts_post_data_read_policy ON a_00435_contracts_post_data;
CREATE POLICY contracts_post_data_read_policy ON a_00435_contracts_post_data
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- =============================================================================
-- GRANT PERMISSIONS
-- =============================================================================

-- Grant permissions to authenticated users
GRANT SELECT ON a_00435_contracts_post_data TO authenticated;

-- Grant usage on types and domains if any
GRANT USAGE ON SCHEMA public TO authenticated;

-- =============================================================================
-- TRIGGERS FOR AUDIT LOGGING
-- =============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_contracts_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for timestamp updates (only if not exists)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgname = 'update_contracts_post_updated_at'
        AND tgrelid = 'a_00435_contracts_post_data'::regclass
    ) THEN
        CREATE TRIGGER update_contracts_post_updated_at
            BEFORE UPDATE ON a_00435_contracts_post_data
            FOR EACH ROW EXECUTE FUNCTION update_contracts_updated_at_column();
    END IF;
END $$;

-- =============================================================================
-- VIEWS FOR DASHBOARD REPORTING
-- =============================================================================

-- Contracts summary view for dashboard statistics
CREATE OR REPLACE VIEW contracts_post_summary AS
SELECT
    contract_status,
    COUNT(*) as contract_count,
    SUM(contract_value) as total_value,
    AVG(progress_percentage) as avg_progress,
    SUM(document_count) as total_documents,
    MAX(created_at) as latest_contract
FROM a_00435_contracts_post_data
GROUP BY contract_status;

-- Monthly documents view (for template creation dashboard)
CREATE OR REPLACE VIEW monthly_documents_created AS
SELECT
    DATE_TRUNC('month', created_at) as month_year,
    COUNT(*) as documents_created
FROM a_00435_contracts_post_data
WHERE created_at >= DATE_TRUNC('month', NOW() - INTERVAL '6 months')
GROUP BY DATE_TRUNC('month', created_at)
ORDER BY month_year DESC;

-- =============================================================================
-- SCHEMA COMPLETE
-- =============================================================================
-- This schema provides the a_00435_contracts_post_data table needed by the
-- Template Creation component for dashboard statistics and document counting.
--
-- Key features:
-- - Sample contract data for testing
-- - Proper indexing for performance
-- - RLS security policies
-- - Views for dashboard reporting
--
-- The component will use this table to count documents generated this month
-- for displaying statistics in the governance templates dashboard.
