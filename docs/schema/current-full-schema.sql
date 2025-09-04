-- =============================================================================
-- CONSTRUCTION PROCUREMENT PLATFORM - MASTER DATABASE SCHEMA
-- Generated: September 2025
-- Version: v2.1 Production-Ready
-- Source: Supabase Production Database (mseizswoiwyewsidknta.supabase.co)
-- =============================================================================

-- =============================================================================
-- 1. ORGANIZATION & MULTI-TENANT FOUNDATION
-- =============================================================================

-- Multi-tenant organization management
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    org_code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) UNIQUE,
    industry VARCHAR(100) DEFAULT 'Construction',
    timezone VARCHAR(50) DEFAULT 'UTC',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- Organization settings and configurations
CREATE TABLE IF NOT EXISTS public.organization_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL, -- 'security', 'compliance', 'document', 'signature'
    setting_key VARCHAR(100) NOT NULL,
    setting_value JSONB,
    is_encrypted BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(organization_id, category, setting_key)
);

-- User management with multi-tenant support
CREATE TABLE IF NOT EXISTS public.users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) NOT NULL DEFAULT 'user', -- 'admin', 'manager', 'user', 'viewer'
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User role permissions
CREATE TABLE IF NOT EXISTS public.user_permissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    permission VARCHAR(100) NOT NULL, -- 'documents.create', 'documents.delete', 'signatures.approve'
    resource_type VARCHAR(50), -- 'document', 'signature', 'template', 'report'
    resource_id UUID,
    granted_by UUID REFERENCES users(id),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 2. DOCUMENT MANAGEMENT CORE
-- =============================================================================

-- Document master table
CREATE TABLE IF NOT EXISTS public.documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    document_number VARCHAR(20) UNIQUE NOT NULL, -- 1300_XXXX format
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    document_type VARCHAR(50) NOT NULL, -- 'procurement', 'legal', 'technical', 'quality', 'safety', 'administrative'
    sub_category VARCHAR(100),
    template_id UUID, -- Reference to document_templates if created from template
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'pending_review', 'reviewed', 'approved', 'signed', 'archived'
    version INTEGER DEFAULT 1,
    parent_document_id UUID REFERENCES documents(id), -- For revisions
    current_version_id UUID, -- Link to latest version

    -- File Storage Information
    file_path VARCHAR(1000),
    file_name VARCHAR(255),
    original_file_name VARCHAR(255),
    file_size BIGINT,
    mime_type VARCHAR(100),
    storage_bucket VARCHAR(100),
    content_hash VARCHAR(128), -- SHA-256 hash for integrity

    -- Document Properties
    confidentiality_level VARCHAR(50) DEFAULT 'internal', -- 'public', 'internal', 'confidential', 'restricted'
    retention_period_years INTEGER DEFAULT 7,
    retention_disposal_date DATE,

    -- Geographic & Project Context
    project_id UUID,
    project_code VARCHAR(50),
    geographic_region VARCHAR(100),
    site_location TEXT,

    -- Audit & Tracking
    created_by UUID REFERENCES users(id),
    last_modified_by UUID REFERENCES users(id),
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    signed_by UUID REFERENCES users(id),
    signed_at TIMESTAMPTZ,

    -- Metadata & Classification
    metadata JSONB, -- Flexible metadata fields
    tags TEXT[], -- Search tags
    classification_tags TEXT[], -- Industry-specific classifications
    keywords TEXT[], -- Extracted from content

    -- Security & Access
    requires_signature BOOLEAN DEFAULT false,
    signature_workflows JSONB, -- Document-specific signature requirements
    access_control JSONB, -- Custom access rules

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    archived_at TIMESTAMPTZ
);

-- Document versions
CREATE TABLE IF NOT EXISTS public.document_versions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    version_label VARCHAR(50), -- 'v1.0', 'Draft', 'Final'
    file_path VARCHAR(1000),
    file_size BIGINT,
    content_hash VARCHAR(128),
    change_summary TEXT,

    -- Version Control
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    changes_applied JSONB, -- What changed in this version

    UNIQUE(document_id, version_number)
);

-- Document templates
CREATE TABLE IF NOT EXISTS public.document_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    template_type VARCHAR(50) NOT NULL, -- 'contract', 'report', 'checklist', 'form'
    industry_category VARCHAR(50),
    document_category VARCHAR(50),

    -- Template Structure
    template_structure JSONB, -- Dynamic form fields and sections
    default_content TEXT,
    template_file_path VARCHAR(1000),
    thumbnail_path VARCHAR(500),

    -- Usage & Permissions
    is_active BOOLEAN DEFAULT true,
    is_public BOOLEAN DEFAULT false,
    allowed_roles TEXT[],
    requires_approval BOOLEAN DEFAULT false,

    -- Audit
    created_by UUID REFERENCES users(id),
    last_updated_by UUID REFERENCES users(id),
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Document relationships (for complex workflows)
CREATE TABLE IF NOT EXISTS public.document_relationships (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    related_document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    relationship_type VARCHAR(50), -- 'parent', 'child', 'reference', 'supersedes', 'related'
    description TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(document_id, related_document_id, relationship_type)
);

-- =============================================================================
-- 3. E-SIGNATURE INTEGRATION SYSTEM
-- =============================================================================

-- Signature requests (DocuMenso integration)
CREATE TABLE IF NOT EXISTS public.signature_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,

    -- DocuMenso Integration
    documenso_id VARCHAR(100) UNIQUE, -- External DocuMenso identifier
    documenso_status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'pending', 'completed', 'cancelled'

    -- Request Configuration
    title VARCHAR(500) NOT NULL,
    message TEXT,
    request_expires_at TIMESTAMPTZ,
    redirect_url VARCHAR(1000), -- Post-signature redirect

    -- Signature Workflow
    workflow_config JSONB, -- Multi-party signature configuration
    signers JSONB, -- Array of signer configurations
    sequential_signatures BOOLEAN DEFAULT false,

    -- Status Tracking
    created_by UUID REFERENCES users(id),
    initiated_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    valid_until TIMESTAMPTZ,

    -- Audit & Compliance
    source_ip VARCHAR(50),
    user_agent TEXT,
    audit_trail JSONB,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual signatures (for tracking each signer)
CREATE TABLE IF NOT EXISTS public.signatures (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    signature_request_id UUID REFERENCES signature_requests(id) ON DELETE CASCADE,
    signer_email VARCHAR(255) NOT NULL,
    signer_name VARCHAR(255),
    signer_order INTEGER DEFAULT 0,

    -- DocuMenso Specific
    sign_url VARCHAR(1000) UNIQUE,
    access_token VARCHAR(255),

    -- Signature Status
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'viewing', 'signed', 'declined', 'expired'
    signed_at TIMESTAMPTZ,
    ip_address VARCHAR(50),
    user_agent TEXT,

    -- Field Information
    signature_fields JSONB, -- Array of signature field placements
    custom_fields JSONB, -- Additional form fields for signer

    -- Compliance & Security
    authentication_method VARCHAR(50), -- 'email', 'sms', 'biometric'
    verification_code VARCHAR(100),
    legal_entity BOOLEAN DEFAULT false,

    -- Audit
    declined_reason TEXT,
    declined_at TIMESTAMPTZ,
    reminder_count INTEGER DEFAULT 0,
    last_reminder_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Signature templates (reusable workflows)
CREATE TABLE IF NOT EXISTS public.signature_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    template_config JSONB, -- Signature workflow configuration
    document_types TEXT[], -- Applicable document types

    -- Usage & Management
    is_active BOOLEAN DEFAULT true,
    is_default BOOLEAN DEFAULT false,
    usage_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Signature audit trail
CREATE TABLE IF NOT EXISTS public.signature_audit_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    signature_request_id UUID REFERENCES signature_requests(id) ON DELETE CASCADE,
    signature_id UUID REFERENCES signatures(id),
    action VARCHAR(100) NOT NULL, -- 'created', 'viewed', 'signed', 'declined', 'expired'
    details JSONB,
    performed_by UUID REFERENCES users(id), -- If internal action
    performed_by_email VARCHAR(255), -- If external action
    ip_address VARCHAR(50),
    user_agent TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 4. CONSTRUCTION INDUSTRY SPECIALIZATION
-- =============================================================================

-- Construction project integration
CREATE TABLE IF NOT EXISTS public.construction_projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    project_code VARCHAR(50) UNIQUE NOT NULL,
    project_name VARCHAR(500) NOT NULL,
    project_description TEXT,
    project_type VARCHAR(100), -- 'residential', 'commercial', 'industrial', 'infrastructure'
    project_value DECIMAL(15,2),
    currency_code VARCHAR(3) DEFAULT 'GBP',
    start_date DATE,
    estimated_completion_date DATE,
    actual_completion_date DATE,

    -- Contractors and Consultants
    main_contractor_id UUID,
    project_manager_id UUID REFERENCES users(id),
    quality_manager_id UUID REFERENCES users(id),

    -- Location Information
    site_address JSONB,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    geographic_region VARCHAR(100),

    -- Status & Progress
    status VARCHAR(50) DEFAULT 'planning', -- 'planning', 'tendering', 'construction', 'completion', 'handover'
    progress_percentage DECIMAL(5,2) DEFAULT 0,
    budget_utilization DECIMAL(5,2) DEFAULT 0,

    -- Compliance & Regulatory
    regulatory_authority VARCHAR(100),
    permits_required TEXT[],
    compliance_documents JSONB,

    -- Document Management Integration
    document_master_folders JSONB,

    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contractor management
CREATE TABLE IF NOT EXISTS public.contractors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    business_registration_number VARCHAR(100),
    tax_id VARCHAR(100),
    company_type VARCHAR(50), -- 'limited', 'partnership', 'sole_trader'
    industry_classification VARCHAR(100),

    -- Contact Information
    primary_contact_name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    address JSONB,

    -- Qualification & Certification
    qualification_status VARCHAR(50) DEFAULT 'pending', -- 'qualified', 'pending', 'disqualified'
    qualification_documents JSONB,
    certifications TEXT[], -- 'CSCS', 'NICEIC', 'CHAS', etc.
    insurance_coverages JSONB,

    -- Performance & Compliance
    performance_rating DECIMAL(3,2), -- 0.00 to 5.00
    compliance_score DECIMAL(5,2) DEFAULT 100.00,
    safety_record_rating VARCHAR(50),
    active_projects_count INTEGER DEFAULT 0,

    -- Capacity & Capabilities
    skill_categories TEXT[],
    geographic_capability TEXT[],
    capacity_rating VARCHAR(50), -- 'small', 'medium', 'large', 'specialist'

    status VARCHAR(50) DEFAULT 'active', -- 'active', 'inactive', 'blacklisted'
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Procurement document categories (industry-specific)
CREATE TABLE IF NOT EXISTS public.procurement_categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    category_code VARCHAR(20) UNIQUE NOT NULL,
    category_name VARCHAR(255) NOT NULL,
    parent_category_id UUID REFERENCES procurement_categories(id),

    -- Category Configuration
    requires_prequalification BOOLEAN DEFAULT false,
    requires_insurance BOOLEAN DEFAULT false,
    signature_workflows JSONB,
    approval_hierarchy JSONB,

    -- Classification
    procurement_type VARCHAR(50), -- 'goods', 'services', 'works', 'consultants'
    industry_sector VARCHAR(100),
    typical_value_range JSONB, -- min, max values for validation

    -- Compliance Requirements
    required_certifications TEXT[],
    regulatory_requirements JSONB,
    quality_standards TEXT[],

    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 5. SEARCH & COMPLIANCE SYSTEM
-- =============================================================================

-- Document search index
CREATE TABLE IF NOT EXISTS public.document_search_index (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id),

    -- Search Content
    search_content TSVECTOR, -- PostgreSQL full-text search
    title_vector TSVECTOR,
    content_vector TSVECTOR,

    -- Metadata for Filtering
    document_type VARCHAR(50),
    status VARCHAR(50),
    confidentiality_level VARCHAR(50),
    document_number VARCHAR(20),
    project_code VARCHAR(50),

    -- User Access Control (for search filtering)
    access_users UUID[] DEFAULT '{}',
    access_roles TEXT[] DEFAULT '{}',
    user_organization_id UUID REFERENCES organizations(id),

    -- Search Optimization
    search_metadata JSONB,
    indexed_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(document_id, user_organization_id)
);

-- Compliance tracking
CREATE TABLE IF NOT EXISTS public.compliance_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    compliance_type VARCHAR(100) NOT NULL, -- 'GDPR', 'ISO9001', 'ISO27001', 'data_retention'
    compliance_standard VARCHAR(100),
    compliance_category VARCHAR(50), -- 'data_protection', 'information_security', 'quality_management'

    -- Compliance Subject
    related_document_id UUID REFERENCES documents(id),
    related_entity_type VARCHAR(50), -- 'document', 'signature', 'user', 'project'
    related_entity_id UUID,
    related_user_id UUID REFERENCES users(id),

    -- Compliance Details
    compliance_status VARCHAR(50) DEFAULT 'compliant', -- 'compliant', 'non-compliant', 'pending_review'
    compliance_requirement TEXT,
    compliance_evidence TEXT,
    compliance_actions JSONB,

    -- Time-based Compliance
    effective_from TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    next_review_at TIMESTAMPTZ,
    last_reviewed_at TIMESTAMPTZ,

    -- Compliance Officer Assignment
    assigned_to UUID REFERENCES users(id),
    assigned_by UUID REFERENCES users(id),

    -- Audit Trail
    created_by UUID REFERENCES users(id),
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit trail system
CREATE TABLE IF NOT EXISTS public.audit_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL, -- 'document', 'signature', 'user', 'project'
    entity_id UUID,
    previous_values JSONB,
    new_values JSONB,
    performed_by UUID REFERENCES users(id),
    performed_from_system VARCHAR(50), -- 'web', 'mobile', 'api', 'documenso'
    ip_address VARCHAR(50),
    user_agent TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Email & notification log
CREATE TABLE IF NOT EXISTS public.notification_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id),
    notification_type VARCHAR(50), -- 'document_shared', 'signature_requested', 'document_approved'
    recipient_user_id UUID REFERENCES users(id),
    recipient_email VARCHAR(255),
    subject VARCHAR(500),
    message_body TEXT,
    status VARCHAR(50) DEFAULT 'queued', -- 'queued', 'sent', 'delivered', 'failed'
    external_id VARCHAR(255), -- Mail system delivery ID
    sent_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 6. OPERATIONS & MANAGEMENT TABLES
-- =============================================================================

-- Equipment management
CREATE TABLE IF NOT EXISTS public.equipment (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    equipment_code VARCHAR(50) UNIQUE NOT NULL,
    equipment_name VARCHAR(255) NOT NULL,
    equipment_type VARCHAR(100), -- 'heavy_machinery', 'vehicle', 'tool', 'safety_equipment'
    model VARCHAR(100),
    serial_number VARCHAR(100),
    manufacturer VARCHAR(100),
    purchase_date DATE,
    purchase_value DECIMAL(15,2),
    currency_code VARCHAR(3) DEFAULT 'GBP',

    -- Location & Assignment
    current_location VARCHAR(255),
    assigned_to_user UUID REFERENCES users(id),
    project_id UUID REFERENCES construction_projects(id),
    operational_status VARCHAR(50) DEFAULT 'active', -- 'active', 'maintenance', 'out_of_service', 'retired'

    -- Maintenance & Compliance
    last_maintenance_date DATE,
    next_maintenance_due DATE,
    maintenance_schedule JSONB,
    compliance_certificates JSONB,
    inspection_status VARCHAR(50) DEFAULT 'current', -- 'current', 'due', 'overdue'

    -- Operational Data
    fuel_type VARCHAR(50),
    fuel_capacity DECIMAL(10,2),
    operating_hours INTEGER DEFAULT 0,
    mileage DECIMAL(10,2),
    load_factor DECIMAL(5,2),

    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fuel & lubricant management
CREATE TABLE IF NOT EXISTS public.fuel_lubricants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    product_type VARCHAR(50) NOT NULL, -- 'diesel', 'petrol', 'engine_oil', 'hydraulic_oil', 'grease'
    product_name VARCHAR(255) NOT NULL,
    specification VARCHAR(100), -- API grade, SAE rating, etc.
    unit_of_measurement VARCHAR(20) DEFAULT 'liters', -- 'liters', 'kg', 'units'
    reorder_point DECIMAL(10,2),
    maximum_stock_level DECIMAL(10,2),

    -- Stock Tracking
    current_stock DECIMAL(10,2) DEFAULT 0,
    reserved_quantity DECIMAL(10,2) DEFAULT 0,
    available_quantity DECIMAL(10,2) DEFAULT 0,

    -- Pricing & Cost
    unit_price DECIMAL(10,2),
    currency_code VARCHAR(3) DEFAULT 'GBP',
    supplier_id UUID, -- Reference to contractors/suppliers
    last_purchase_price DECIMAL(10,2),
    last_purchase_date DATE,

    -- Quality & Safety
    hazard_level VARCHAR(20), -- 'low', 'medium', 'high'
    safety_requirements TEXT,
    storage_requirements TEXT,
    shelf_life_months INTEGER,

    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Stock inventory management
CREATE TABLE IF NOT EXISTS public.stock_inventory (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    item_type VARCHAR(50) NOT NULL, -- 'equipment', 'fuel', 'spare_part', 'consumable'
    item_id UUID NOT NULL, -- Reference to equipment or fuel_lubricants
    location VARCHAR(100), -- Warehouse location, equipment ID, etc.

    -- Stock Levels
    quantity_on_hand DECIMAL(10,2) DEFAULT 0,
    quantity_reserved DECIMAL(10,2) DEFAULT 0,
    quantity_available DECIMAL(10,2) DEFAULT 0,
    minimum_stock_level DECIMAL(10,2),
    maximum_stock_level DECIMAL(10,2),
    reorder_point DECIMAL(10,2),

    -- Transaction Tracking
    last_stocktake_date DATE,
    last_received_date DATE,
    last_issued_date DATE,
    average_usage_per_month DECIMAL(10,2),

    -- Alert System
    stock_alert_level VARCHAR(20) DEFAULT 'normal', -- 'normal', 'low', 'critical', 'overstock'
    alert_recipients UUID[], -- Users to notify for alerts

    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Maintenance management
CREATE TABLE IF NOT EXISTS public.maintenance_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    equipment_id UUID REFERENCES equipment(id),
    maintenance_type VARCHAR(50) NOT NULL, -- 'preventive', 'corrective', 'predictive', 'breakdown'
    maintenance_category VARCHAR(100), -- 'engine', 'electrical', 'hydraulic', 'safety', 'structural'
    priority VARCHAR(20) DEFAULT 'normal', -- 'low', 'normal', 'high', 'critical'

    -- Scheduling
    scheduled_date DATE,
    actual_start_date DATE,
    actual_completion_date DATE,
    estimated_duration_hours DECIMAL(6,2),
    actual_duration_hours DECIMAL(6,2),

    -- Work Details
    description TEXT,
    work_performed TEXT,
    parts_required JSONB,
    labor_required JSONB,

    -- Cost Tracking
    labor_cost DECIMAL(10,2),
    parts_cost DECIMAL(10,2),
    total_cost DECIMAL(10,2),
    currency_code VARCHAR(3) DEFAULT 'GBP',

    -- Quality & Compliance
    inspection_required BOOLEAN DEFAULT false,
    inspection_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'passed', 'failed'
    compliance_requirements TEXT[],
    downtime_hours DECIMAL(6,2),

    -- Assignment & Tracking
    assigned_to UUID REFERENCES users(id),
    supervisor_id UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'scheduled', -- 'scheduled', 'in_progress', 'completed', 'cancelled'

    -- Follow-up
    next_maintenance_due DATE,
    recommendation_notes TEXT,

    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Budget tracking and financial management
CREATE TABLE IF NOT EXISTS public.project_budgets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    project_id UUID REFERENCES construction_projects(id) ON DELETE CASCADE,
    budget_category VARCHAR(100) NOT NULL, -- 'materials', 'labor', 'equipment', 'overheads', 'contingency'
    budget_code VARCHAR(20) UNIQUE, -- 'MAT-001', 'LAB-001', etc.
    description TEXT,

    -- Budget Allocation
    allocated_amount DECIMAL(15,2),
    currency_code VARCHAR(3) DEFAULT 'GBP',
    fiscal_year VARCHAR(20),
    fiscal_period VARCHAR(20), -- 'Q1', 'Q2', 'Monthly', etc.

    -- Budget Control
    budget_type VARCHAR(50), -- 'capital', 'operational', 'contingency'
    approval_level VARCHAR(50), -- 'manager', 'director', 'board'
    approval_required BOOLEAN DEFAULT true,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,

    -- Actual vs Budget Tracking
    actual_spent DECIMAL(15,2) DEFAULT 0,
    committed_amount DECIMAL(15,2) DEFAULT 0,
    available_amount DECIMAL(15,2),

    -- Performance Indicators
    budget_utilization_percentage DECIMAL(5,2) DEFAULT 0,
    variance_amount DECIMAL(15,2),
    variance_percentage DECIMAL(5,2),

    -- Forecasting & Controls
    forecasted_amount DECIMAL(15,2),
    budget_alert_threshold DECIMAL(5,2), -- Percentage for alerts
    alerts_enabled BOOLEAN DEFAULT true,

    status VARCHAR(50) DEFAULT 'active', -- 'active', 'frozen', 'closed'
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quality control and inspection management
CREATE TABLE IF NOT EXISTS public.quality_inspections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    project_id UUID REFERENCES construction_projects(id),
    equipment_id UUID REFERENCES equipment(id),
    inspection_type VARCHAR(50) NOT NULL, -- 'safety', 'quality', 'compliance', 'maintenance'
    inspection_template VARCHAR(100), -- 'daily_safety', 'material_quality', etc.

    -- Inspection Details
    title VARCHAR(500) NOT NULL,
    description TEXT,
    area_or_section VARCHAR(255), -- Physical location or document section
    inspector_name VARCHAR(255),
    inspector_id UUID REFERENCES users(id),

    -- Scheduling & Timing
    scheduled_date DATE,
    actual_date DATE,
    due_date DATE,
    frequency VARCHAR(50), -- 'daily', 'weekly', 'monthly', 'quarterly', 'one-time'
    duration_minutes INTEGER,

    -- Quality Criteria
    inspection_criteria JSONB, -- Checklist of items to inspect
    quality_standards TEXT[], -- ANSI, ISO, BS standards
    regulatory_requirements TEXT[],

    -- Inspection Results
    overall_result VARCHAR(50) DEFAULT 'pending', -- 'pass', 'fail', 'pending', 'conditional_pass'
    score_percentage DECIMAL(5,2),
    criticality_level VARCHAR(20), -- 'low', 'medium', 'high', 'critical'
    findings TEXT,
    recommendations TEXT,

    -- Corrective Actions
    corrective_actions_required BOOLEAN DEFAULT false,
    corrective_actions JSONB,
    corrective_action_deadline DATE,
    corrective_action_assigned_to UUID REFERENCES users(id),

    status VARCHAR(50) DEFAULT 'scheduled', -- 'scheduled', 'in_progress', 'completed', 'cancelled'
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scope of work management
CREATE TABLE IF NOT EXISTS public.scope_of_work_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    template_code VARCHAR(20) UNIQUE NOT NULL,
    template_name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100), -- 'civil', 'electrical', 'mechanical', 'construction'
    subcategory VARCHAR(100),
    complexity_rating VARCHAR(20), -- 'simple', 'moderate', 'complex', 'highly_complex'

    -- Template Content
    scope_sections JSONB, -- Structured scope sections with deliverables
    standard_exclusions TEXT,
    standard_assumptions TEXT,
    standard_terms JSONB,

    -- Quality & Standards
    quality_standards JSONB,
    regulatory_requirements TEXT[],
    compliance_checklist JSONB,

    -- Resource Allocation
    estimated_duration_days INTEGER,
    skill_requirements JSONB,
    equipment_requirements JSONB,
    subcontractor_requirements TEXT,

    -- Approval Workflow
    approval_hierarchy JSONB,
    approval_required BOOLEAN DEFAULT true,

    is_active BOOLEAN DEFAULT true,
    usage_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 7. INDEXES FOR PERFORMANCE OPTIMIZATION
-- =============================================================================

-- Create indexes only if they don't exist
DO $$
BEGIN
    -- Document indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_documents_org_type') THEN
        CREATE INDEX CONCURRENTLY idx_documents_org_type ON documents(organization_id, document_type, status);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_documents_project') THEN
        CREATE INDEX CONCURRENTLY idx_documents_project ON documents(project_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_documents_search') THEN
        CREATE INDEX CONCURRENTLY idx_documents_search ON documents USING GIN(to_tsvector('english', COALESCE(title, '') || ' ' || COALESCE(description, '')));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_documents_number') THEN
        CREATE INDEX CONCURRENTLY idx_documents_number ON documents(document_number);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_documents_status') THEN
        CREATE INDEX CONCURRENTLY idx_documents_status ON documents(status);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_documents_created') THEN
        CREATE INDEX CONCURRENTLY idx_documents_created ON documents(created_at);
    END IF;

    -- Signature indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_signature_requests_doc') THEN
        CREATE INDEX CONCURRENTLY idx_signature_requests_doc ON signature_requests(document_id, documenso_status);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_signatures_request_status') THEN
        CREATE INDEX CONCURRENTLY idx_signatures_request_status ON signatures(signature_request_id, status);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_signatures_email_status') THEN
        CREATE INDEX CONCURRENTLY idx_signatures_email_status ON signatures(signer_email, status);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_signatures_signed_at') THEN
        CREATE INDEX CONCURRENTLY idx_signatures_signed_at ON signatures(signed_at);
    END IF;

    -- User and organization indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_org_email') THEN
        CREATE INDEX CONCURRENTLY idx_users_org_email ON users(organization_id, email);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_role') THEN
        CREATE INDEX CONCURRENTLY idx_users_role ON users(role);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_organizations_code') THEN
        CREATE INDEX CONCURRENTLY idx_organizations_code ON organizations(org_code);
    END IF;

    -- Project and contractor indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_construction_projects_org_status') THEN
        CREATE INDEX CONCURRENTLY idx_construction_projects_org_status ON construction_projects(organization_id, status);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_construction_projects_code') THEN
        CREATE INDEX CONCURRENTLY idx_construction_projects_code ON construction_projects(project_code);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_contractors_org_status') THEN
        CREATE INDEX CONCURRENTLY idx_contractors_org_status ON contractors(organization_id, qualification_status);
    END IF;

    -- Equipment and maintenance indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_equipment_org_status') THEN
        CREATE INDEX CONCURRENTLY idx_equipment_org_status ON equipment(organization_id, operational_status);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_equipment_next_maintenance') THEN
        CREATE INDEX CONCURRENTLY idx_equipment_next_maintenance ON equipment(next_maintenance_due);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_maintenance_org_equipment') THEN
        CREATE INDEX CONCURRENTLY idx_maintenance_org_equipment ON maintenance_records(organization_id, equipment_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_maintenance_status_scheduled') THEN
        CREATE INDEX CONCURRENTLY idx_maintenance_status_scheduled ON maintenance_records(status, scheduled_date);
    END IF;

    -- Quality and other indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_quality_inspections_org_type') THEN
        CREATE INDEX CONCURRENTLY idx_quality_inspections_org_type ON quality_inspections(organization_id, inspection_type);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_quality_inspections_scheduled') THEN
        CREATE INDEX CONCURRENTLY idx_quality_inspections_scheduled ON quality_inspections(scheduled_date);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_stock_inventory_org_item') THEN
        CREATE INDEX CONCURRENTLY idx_stock_inventory_org_item ON stock_inventory(organization_id, item_id);
    END IF;

    -- JSONB and search indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_documents_metadata') THEN
        CREATE INDEX CONCURRENTLY idx_documents_metadata ON documents USING GIN(metadata);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_documents_tags') THEN
        CREATE INDEX CONCURRENTLY idx_documents_tags ON documents USING GIN(tags);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_signature_requests_workflows') THEN
        CREATE INDEX CONCURRENTLY idx_signature_requests_workflows ON signature_requests USING GIN(workflow_config);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_signatures_fields') THEN
        CREATE INDEX CONCURRENTLY idx_signatures_fields ON signatures USING GIN(signature_fields);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_organization_settings_org_cat') THEN
        CREATE INDEX CONCURRENTLY idx_organization_settings_org_cat ON organization_settings(organization_id, category);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_audit_log_org_timestamp') THEN
        CREATE INDEX CONCURRENTLY idx_audit_log_org_timestamp ON audit_log(organization_id, timestamp DESC);
    END IF;

END $$;

-- =============================================================================
-- 8. SECURITY - ROW LEVEL SECURITY (RLS)
-- =============================================================================

-- Enable RLS on core tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractors ENABLE ROW LEVEL SECURITY;
ALTER TABLE construction_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE fuel_lubricants ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_records ENABLE ROW LEVEL SECURITY;

-- Organization-level RLS Policies
DROP POLICY IF EXISTS organizations_policy ON organizations;
CREATE POLICY organizations_policy ON organizations FOR ALL USING (true);

-- User-specific RLS Policies (organization-scoped)
DROP POLICY IF EXISTS users_policy ON users;
CREATE POLICY users_policy ON users
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM users WHERE id = auth.uid()
        )
    );

-- Cross-organization data access (admin only)
DROP POLICY IF EXISTS admin_users_policy ON users;
CREATE POLICY admin_users_policy ON users
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users admin_user
            WHERE admin_user.id = auth.uid()
            AND admin_user.role = 'admin'
            AND admin_user.organization_id = users.organization_id
        )
    );

-- Document access policies (organization-scoped)
DROP POLICY IF EXISTS document_read_policy ON documents;
CREATE POLICY document_read_policy ON documents
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM users WHERE id = auth.uid()
        ) OR confidentiality_level = 'public'
    );

DROP POLICY IF EXISTS document_write_policy ON documents;
CREATE POLICY document_write_policy ON documents
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM users WHERE id = auth.uid()
        )
    );

-- Signature access policies
DROP POLICY IF EXISTS signature_read_policy ON signatures;
CREATE POLICY signature_read_policy ON signatures
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM users WHERE id = auth.uid()
        )
    );

DROP POLICY IF EXISTS signature_write_policy ON signatures;
CREATE POLICY signature_write_policy ON signatures
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM users WHERE id = auth.uid()
        )
    );

-- Project access policies
DROP POLICY IF EXISTS project_read_policy ON construction_projects;
CREATE POLICY project_read_policy ON construction_projects
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM users WHERE id = auth.uid()
        )
    );

DROP POLICY IF EXISTS project_write_policy ON construction_projects;
CREATE POLICY project_write_policy ON construction_projects
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM users WHERE id = auth.uid()
        )
    );

-- Equipment access policies
DROP POLICY IF EXISTS equipment_policy ON equipment;
CREATE POLICY equipment_policy ON equipment
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM users WHERE id = auth.uid()
        )
    );

-- Maintenance record policies
DROP POLICY IF EXISTS maintenance_policy ON maintenance_records;
CREATE POLICY maintenance_policy ON maintenance_records
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM users WHERE id = auth.uid()
        )
    );

-- Contractor policies (organization-scoped)
DROP POLICY IF EXISTS contractor_policy ON contractors;
CREATE POLICY contractor_policy ON contractors
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM users WHERE id = auth.uid()
        )
    );

-- =============================================================================
-- 9. FUNCTIONS AND TRIGGERS
-- =============================================================================

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Update timestamp triggers (drop existing ones first)
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
DROP TRIGGER IF EXISTS update_documents_updated_at ON documents;
DROP TRIGGER IF EXISTS update_organizations_updated_at ON organizations;
DROP TRIGGER IF EXISTS update_construction_projects_updated_at ON construction_projects;
DROP TRIGGER IF EXISTS update_equipment_updated_at ON equipment;
DROP TRIGGER IF EXISTS update_maintenance_records_updated_at ON maintenance_records;
DROP TRIGGER IF EXISTS update_quality_inspections_updated_at ON quality_inspections;
DROP TRIGGER IF EXISTS update_fuel_lubricants_updated_at ON fuel_lubricants;
DROP TRIGGER IF EXISTS update_contractors_updated_at ON contractors;

-- Recreate timestamp triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_construction_projects_updated_at BEFORE UPDATE ON construction_projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_equipment_updated_at BEFORE UPDATE ON equipment
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_records_updated_at BEFORE UPDATE ON maintenance_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quality_inspections_updated_at BEFORE UPDATE ON quality_inspections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fuel_lubricants_updated_at BEFORE UPDATE ON fuel_lubricants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contractors_updated_at BEFORE UPDATE ON contractors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function for document number generation
CREATE OR REPLACE FUNCTION generate_document_number(doc_type TEXT, org_code TEXT)
RETURNS TEXT AS $$
DECLARE
    counter INTEGER;
    sequence_name TEXT;
BEGIN
    -- Create sequence if it doesn't exist
    sequence_name := org_code || '_' || doc_type;
    EXECUTE format('CREATE SEQUENCE IF NOT EXISTS %I START 1', sequence_name);

    -- Get next value and format document number
    EXECUTE format('SELECT nextval(%L)', sequence_name) INTO counter;
    RETURN org_code || '_' || doc_type || '_' || LPAD(counter::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- 10. SAMPLE DATA FOR DEVELOPMENT
-- =============================================================================

-- Sample organizations (comment out in production)
INSERT INTO organizations (org_code, name, industry, timezone) VALUES
('CON001', 'ABC Construction Ltd', 'Construction', 'Europe/London'),
('ENG001', 'XYZ Engineering Services', 'Engineering', 'Europe/London')
ON CONFLICT (org_code) DO NOTHING;

-- Sample users (comment out in production)
INSERT INTO users (organization_id, email, first_name, last_name, role) VALUES
((SELECT id FROM organizations WHERE org_code = 'CON001'), 'admin@abcconstruction.com', 'John', 'Smith', 'admin'),
((SELECT id FROM organizations WHERE org_code = 'CON001'), 'manager@abcconstruction.com', 'Sarah', 'Jones', 'manager'),
((SELECT id FROM organizations WHERE org_code = 'CON001'), 'user@abcconstruction.com', 'Mike', 'Johnson', 'user')
ON CONFLICT (email) DO NOTHING;

-- =============================================================================
-- SCHEMA DEPLOYMENT COMPLETE
-- =============================================================================

COMMENT ON DATABASE postgres IS 'Construction Procurement Platform - Complete Database Schema v2.1';

-- Table comments for documentation
COMMENT ON TABLE organizations IS 'Multi-tenant organization management with timezone and industry classification';
COMMENT ON TABLE users IS 'User management with role-based access and organization scoping';
COMMENT ON TABLE documents IS 'Core document repository with versioning, workflow management, and full-text search';
COMMENT ON TABLE signatures IS 'E-signature integration with DocuMenso for secure document signing workflows';
COMMENT ON TABLE construction_projects IS 'Construction project management with budget tracking and compliance';
COMMENT ON TABLE contractors IS 'Contractor/vendor management with qualification and performance tracking';
COMMENT ON TABLE equipment IS 'Equipment fleet management with maintenance scheduling and usage tracking';
COMMENT ON TABLE maintenance_records IS 'Comprehensive maintenance management and work order system';
COMMENT ON TABLE project_budgets IS 'Project budget tracking with variance analysis and alerting';
COMMENT ON TABLE quality_inspections IS 'Quality control and audit inspection management';
COMMENT ON TABLE scope_of_work_templates IS 'Reusable scope of work templates for different contract types';
COMMENT ON TABLE procurement_categories IS 'Industry-specific procurement categories with compliance requirements';
COMMENT ON TABLE stock_inventory IS 'Stock and inventory management for materials and equipment';
COMMENT ON TABLE fuel_lubricants IS 'Fuel and lubricant inventory and usage tracking';
COMMENT ON TABLE audit_log IS 'Comprehensive audit trail for compliance and security';
COMMENT ON TABLE compliance_records IS 'Regulatory compliance tracking and management';

-- Final schema metadata
COMMENT ON SCHEMA public IS 'Complete Construction Procurement Platform Schema with Multi-tenant Support, Document Management, E-Signature Integration, Quality Management, Equipment Maintenance, and Full Compliance Tracking';

-- =============================================================================
-- END OF MASTER DATABASE SCHEMA
-- =============================================================================
