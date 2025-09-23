-- Multi-Source Tender Integration Database Schema
-- Core tables for managing integrations with OCDS, eTenders, and CSD systems

-- Integration sources table
CREATE TABLE IF NOT EXISTS integration_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    base_url VARCHAR(500),
    api_key_encrypted TEXT,
    username_encrypted TEXT,
    password_encrypted TEXT,
    integration_type VARCHAR(50) NOT NULL CHECK (integration_type IN ('api', 'web_scraping', 'manual')),
    status VARCHAR(50) DEFAULT 'inactive' CHECK (status IN ('active', 'inactive', 'error', 'syncing')),
    config JSONB DEFAULT '{}',
    last_sync_at TIMESTAMPTZ,
    last_successful_sync_at TIMESTAMPTZ,
    last_error TEXT,
    sync_interval_minutes INTEGER DEFAULT 60,
    rate_limit_per_minute INTEGER DEFAULT 60,
    timeout_seconds INTEGER DEFAULT 30,
    retry_attempts INTEGER DEFAULT 3,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Integration sync history table
CREATE TABLE IF NOT EXISTS integration_sync_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_source_id UUID REFERENCES integration_sources(id) ON DELETE CASCADE,
    sync_type VARCHAR(50) DEFAULT 'scheduled' CHECK (sync_type IN ('scheduled', 'manual', 'webhook')),
    status VARCHAR(50) NOT NULL CHECK (status IN ('running', 'completed', 'failed', 'cancelled')),
    records_processed INTEGER DEFAULT 0,
    records_created INTEGER DEFAULT 0,
    records_updated INTEGER DEFAULT 0,
    records_failed INTEGER DEFAULT 0,
    start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_time TIMESTAMPTZ,
    duration_seconds INTEGER,
    error_message TEXT,
    sync_metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Multi-source tenders table (extends existing tenders table)
CREATE TABLE IF NOT EXISTS multi_source_tenders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tender_id UUID REFERENCES tenders(id) ON DELETE CASCADE,
    source_id UUID REFERENCES integration_sources(id) ON DELETE SET NULL,
    external_id VARCHAR(255) NOT NULL, -- ID from the source system
    source_system VARCHAR(50) NOT NULL, -- 'ocds', 'etenders', 'csd'
    source_data JSONB NOT NULL, -- Raw data from the source system
    transformed_data JSONB, -- Transformed data in internal format
    data_quality_score DECIMAL(3,2) CHECK (data_quality_score >= 0 AND data_quality_score <= 1),
    conflict_resolution VARCHAR(50) DEFAULT 'latest_wins' CHECK (conflict_resolution IN ('latest_wins', 'manual', 'merge')),
    last_conflict_at TIMESTAMPTZ,
    conflict_notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tender_id, source_system, external_id)
);

-- Supplier verification table for CSD integration
CREATE TABLE IF NOT EXISTS supplier_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_id INTEGER REFERENCES suppliers(id) ON DELETE CASCADE,
    source_id UUID REFERENCES integration_sources(id) ON DELETE SET NULL,
    external_supplier_id VARCHAR(255) NOT NULL,
    source_system VARCHAR(50) NOT NULL DEFAULT 'csd',
    verification_data JSONB NOT NULL,
    verification_status VARCHAR(50) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'expired', 'rejected')),
    bbbee_level VARCHAR(20),
    tax_compliant BOOLEAN,
    bbbee_compliant BOOLEAN,
    cidb_registered BOOLEAN,
    expiry_date DATE,
    last_verified_at TIMESTAMPTZ,
    verification_certificate_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(supplier_id, source_system, external_supplier_id)
);

-- Insert default integration sources
INSERT INTO integration_sources (source_id, name, description, integration_type, status, sync_interval_minutes, rate_limit_per_minute, timeout_seconds)
VALUES
    ('ocds', 'Open Contracting Data Standard', 'South African government OCDS API for standardized tender data', 'api', 'inactive', 60, 100, 30),
    ('etenders', 'eTenders Portal', 'National Treasury eTenders portal for government procurement', 'web_scraping', 'inactive', 30, 30, 45),
    ('csd', 'Central Supplier Database', 'CSD for supplier verification and compliance', 'api', 'inactive', 120, 50, 20)
ON CONFLICT (source_id) DO NOTHING;

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_integration_sources_status ON integration_sources(status);
CREATE INDEX IF NOT EXISTS idx_integration_sources_type ON integration_sources(integration_type);
CREATE INDEX IF NOT EXISTS idx_integration_sync_history_source ON integration_sync_history(integration_source_id);
CREATE INDEX IF NOT EXISTS idx_integration_sync_history_status ON integration_sync_history(status);
CREATE INDEX IF NOT EXISTS idx_multi_source_tenders_source ON multi_source_tenders(source_system, external_id);
CREATE INDEX IF NOT EXISTS idx_supplier_verifications_status ON supplier_verifications(verification_status);
