-- ConstructAI - Governance Templates Database Schema
-- Creates tables needed by the 01300-template-creation-page component
-- Version: 1.0
-- Date: 2025-09-06

-- =============================================================================
-- GOVERNANCE DOCUMENT TEMPLATES TABLE
-- =============================================================================
-- Stores governance document templates used in the template creation system
-- This is the primary table used by the Template Creation component

CREATE TABLE IF NOT EXISTS governance_document_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL DEFAULT 'general',
    template_type VARCHAR(50) DEFAULT 'document',

    -- Template Structure
    fields JSONB DEFAULT '[]'::jsonb, -- Array of form field definitions
    settings JSONB DEFAULT '{}'::jsonb, -- Template-specific settings
    content TEXT, -- Template base content

    -- Status & Metadata
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'inactive', 'archived')),
    version INTEGER DEFAULT 1,
    usage_count INTEGER DEFAULT 0,

    -- Audit Fields
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Governance-specific fields for organization and discipline linking
    organizations JSONB DEFAULT '[]'::jsonb, -- Array of organization IDs
    disciplines JSONB DEFAULT '[]'::jsonb,   -- Array of discipline IDs
    sectors JSONB DEFAULT '[]'::jsonb,       -- Array of sector classifications
    metadata JSONB DEFAULT '{}'::jsonb       -- Flexible metadata storage
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_governance_templates_category ON governance_document_templates(category);
CREATE INDEX IF NOT EXISTS idx_governance_templates_status ON governance_document_templates(status);
CREATE INDEX IF NOT EXISTS idx_governance_templates_created_at ON governance_document_templates(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_governance_templates_org ON governance_document_templates USING GIN(organizations);
CREATE INDEX IF NOT EXISTS idx_governance_templates_discipline ON governance_document_templates USING GIN(disciplines);

-- =============================================================================
-- TEMPLATE CATEGORIES TABLE
-- =============================================================================
-- Stores template categories used in the category filter dropdown

CREATE TABLE IF NOT EXISTS template_categories (
    id VARCHAR(50) PRIMARY KEY, -- Using VARCHAR for readable category IDs
    name VARCHAR(255) NOT NULL,
    description TEXT,
    count INTEGER DEFAULT 0,
    category_type VARCHAR(50) DEFAULT 'governance',
    parent_category_id VARCHAR(50),
    is_active BOOLEAN DEFAULT true,

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    FOREIGN KEY (parent_category_id) REFERENCES template_categories(id) ON DELETE SET NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_template_categories_type ON template_categories(category_type);
CREATE INDEX IF NOT EXISTS idx_template_categories_active ON template_categories(is_active);

-- =============================================================================
-- GOVERNANCE TEMPLATE USAGE LOG
-- =============================================================================
-- Tracks template usage for analytics and reporting

CREATE TABLE IF NOT EXISTS governance_template_usage (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    template_id UUID REFERENCES governance_document_templates(id) ON DELETE CASCADE,
    user_id UUID,
    action VARCHAR(50) NOT NULL, -- 'created', 'used', 'modified', 'viewed'
    metadata JSONB DEFAULT '{}'::jsonb, -- Usage context
    used_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_template_usage_template ON governance_template_usage(template_id);
CREATE INDEX IF NOT EXISTS idx_template_usage_user ON governance_template_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_template_usage_date ON governance_template_usage(used_at DESC);

-- =============================================================================
-- INSERT TEMPLATE CATEGORIES
-- =============================================================================
-- Pre-populate with governance categories used by the component

INSERT INTO template_categories (id, name, description, count, category_type) VALUES
('contracts', 'Contracts', 'Contract agreement templates with approval workflows', 15, 'governance'),
('policies', 'Policies', 'Governance policy document templates', 8, 'governance'),
('approvals', 'Approval Matrices', 'Dynamic approval matrix templates', 12, 'governance'),
('reports', 'Reports', 'Governance reporting templates', 6, 'governance'),
('compliance', 'Compliance Documents', 'Regulatory compliance templates', 10, 'governance'),
('safety', 'Safety Documents', 'Health and safety templates', 5, 'governance'),
('quality', 'Quality Assurance', 'Quality control and assurance templates', 7, 'governance'),
('legal', 'Legal Documents', 'Legal and regulatory templates', 9, 'governance')
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- INSERT SAMPLE GOVERNANCE TEMPLATES
-- =============================================================================
-- Matches the mock data structure used in the component

INSERT INTO governance_document_templates (
    name,
    description,
    category,
    template_type,
    status,
    usage_count,
    fields,
    organizations,
    disciplines,
    sectors,
    created_at,
    updated_at
) VALUES
(
    'Contract Agreement Template',
    'Standard contract agreement template with approval workflow',
    'forms',
    'document',
    'active',
    45,
    '[
        {
            "name": "contractor_name",
            "type": "text",
            "required": true,
            "label": "Contractor Name",
            "placeholder": "Enter contractor name"
        },
        {
            "name": "contract_value",
            "type": "currency",
            "required": true,
            "label": "Contract Value",
            "placeholder": "Enter contract value"
        },
        {
            "name": "start_date",
            "type": "date",
            "required": true,
            "label": "Start Date"
        },
        {
            "name": "end_date",
            "type": "date",
            "required": true,
            "label": "End Date"
        }
    ]'::jsonb,
    '["construction", "engineering"]'::jsonb,
    '["procurement", "contracts"]'::jsonb,
    '["commercial", "operations"]'::jsonb,
    '2024-01-15T10:30:00Z'::timestamptz,
    '2024-01-20T14:45:00Z'::timestamptz
),
(
    'Governance Policy Template',
    'Standard governance policy document template',
    'policies',
    'document',
    'active',
    23,
    '[
        {
            "name": "policy_title",
            "type": "text",
            "required": true,
            "label": "Policy Title",
            "placeholder": "Enter policy title"
        },
        {
            "name": "effective_date",
            "type": "date",
            "required": true,
            "label": "Effective Date"
        },
        {
            "name": "review_date",
            "type": "date",
            "required": true,
            "label": "Review Date"
        }
    ]'::jsonb,
    '["corporate", "operations"]'::jsonb,
    '["governance", "legal"]'::jsonb,
    '["corporate", "compliance"]'::jsonb,
    '2024-01-10T09:15:00Z'::timestamptz,
    '2024-01-18T16:20:00Z'::timestamptz
),
(
    'Approval Matrix Template',
    'Dynamic approval matrix for various governance processes',
    'approvals',
    'document',
    'draft',
    12,
    '[
        {
            "name": "process_type",
            "type": "select",
            "required": true,
            "label": "Process Type",
            "options": ["procurement", "contracts", "policies", "quality"]
        },
        {
            "name": "approval_level",
            "type": "number",
            "required": true,
            "label": "Approval Level",
            "min": 1,
            "max": 5
        },
        {
            "name": "approver_role",
            "type": "text",
            "required": true,
            "label": "Approver Role",
            "placeholder": "Enter approver role"
        },
        {
            "name": "threshold_amount",
            "type": "currency",
            "required": false,
            "label": "Threshold Amount",
            "placeholder": "Amount requiring this approval level"
        }
    ]'::jsonb,
    '["all"]'::jsonb,
    '["approvals", "governance"]'::jsonb,
    '["operations", "finance"]'::jsonb,
    '2024-01-08T11:00:00Z'::timestamptz,
    '2024-01-12T13:30:00Z'::timestamptz
),
(
    'Safety Management Policy Template',
    'Comprehensive safety management policy template',
    'safety',
    'policy',
    'active',
    18,
    '[
        {
            "name": "policy_number",
            "type": "text",
            "required": true,
            "label": "Policy Number",
            "placeholder": "Enter policy number"
        },
        {
            "name": "responsible_manager",
            "type": "text",
            "required": true,
            "label": "Responsible Manager"
        },
        {
            "name": "risk_assessment_required",
            "type": "boolean",
            "required": true,
            "label": "Risk Assessment Required",
            "default": true
        }
    ]'::jsonb,
    '["all_sites"]'::jsonb,
    '["safety", "compliance"]'::jsonb,
    '["operations", "safety"]'::jsonb,
    '2024-01-05T08:30:00Z'::timestamptz,
    '2024-01-15T14:15:00Z'::timestamptz
);

-- =============================================================================
-- UPDATE TEMPLATE COUNTS
-- =============================================================================
-- Update category counts based on templates

UPDATE template_categories
SET count = (
    SELECT COUNT(*)
    FROM governance_document_templates
    WHERE category = template_categories.id
)
WHERE id IN ('contracts', 'policies', 'approvals', 'safety');

-- =============================================================================
-- SECURITY POLICIES (RLS)
-- =============================================================================

-- Enable RLS
ALTER TABLE governance_document_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance_template_usage ENABLE ROW LEVEL SECURITY;

-- Template access policy (visible to all authenticated users for governance)
CREATE POLICY governance_templates_policy ON governance_document_templates
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Category access policy
CREATE POLICY template_categories_policy ON template_categories
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Usage logging policy
CREATE POLICY template_usage_policy ON governance_template_usage
    FOR ALL USING (auth.uid() IS NOT NULL);

-- =============================================================================
-- GRANT PERMISSIONS
-- =============================================================================

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON governance_document_templates TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON template_categories TO authenticated;
GRANT SELECT, INSERT ON governance_template_usage TO authenticated;

-- Grant usage on sequences
GRANT USAGE ON SCHEMA public TO authenticated;

-- =============================================================================
-- TRIGGERS FOR AUDIT LOGGING
-- =============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for timestamp updates
CREATE TRIGGER update_governance_template_updated_at
    BEFORE UPDATE ON governance_document_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_template_categories_updated_at
    BEFORE UPDATE ON template_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- FUNCTIONS FOR TEMPLATE MANAGEMENT
-- =============================================================================

-- Function to increment usage count
CREATE OR REPLACE FUNCTION increment_template_usage(template_uuid UUID)
RETURNS void AS $$
BEGIN
    UPDATE governance_document_templates
    SET usage_count = usage_count + 1,
        updated_at = NOW()
    WHERE id = template_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to log template usage
CREATE OR REPLACE FUNCTION log_template_usage(
    template_uuid UUID,
    user_uuid UUID,
    action_type VARCHAR(50),
    metadata_json JSONB DEFAULT '{}'::jsonb
)
RETURNS void AS $$
BEGIN
    INSERT INTO governance_template_usage (
        template_id,
        user_id,
        action,
        metadata
    ) VALUES (
        template_uuid,
        user_uuid,
        action_type,
        metadata_json
    );
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- VIEWS FOR REPORTING
-- =============================================================================

-- Template usage summary view
CREATE OR REPLACE VIEW template_usage_summary AS
SELECT
    t.id,
    t.name,
    t.category,
    t.status,
    t.usage_count,
    COUNT(u.id) as recent_usage,
    MAX(u.used_at) as last_used
FROM governance_document_templates t
LEFT JOIN governance_template_usage u ON t.id = u.template_id
    AND u.used_at >= NOW() - INTERVAL '30 days'
GROUP BY t.id, t.name, t.category, t.status, t.usage_count;

-- =============================================================================
-- SCHEMA COMPLETE
-- =============================================================================
-- This schema provides the complete database structure for the governance
-- document templates system used by the 01300-template-creation-page component.
--
-- To deploy:
-- 1. Run this SQL file in your Supabase database
-- 2. The component will automatically use real data instead of mock data
-- 3. Templates and categories will be available immediately
