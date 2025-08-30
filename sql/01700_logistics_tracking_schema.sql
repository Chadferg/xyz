-- =====================================================
-- 01700 Logistics Tracking System - Complete Database Schema
-- =====================================================
-- This SQL file creates all necessary tables for the logistics tracking system
-- integrating container tracking and vessel finder APIs

-- Enable RLS on all tables
-- Note: RLS policies should be added based on your security requirements

-- =====================================================
-- 1. VESSELS TABLE
-- =====================================================
-- Stores vessel/ship information from VesselFinder API
CREATE TABLE IF NOT EXISTS vessels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Core vessel identification
    imo VARCHAR(20) UNIQUE, -- International Maritime Organization number
    mmsi VARCHAR(20) UNIQUE, -- Maritime Mobile Service Identity
    vessel_name VARCHAR(255) NOT NULL,
    call_sign VARCHAR(20),
    
    -- Vessel specifications
    vessel_type VARCHAR(100),
    vessel_class VARCHAR(100),
    flag_country VARCHAR(100),
    gross_tonnage INTEGER,
    deadweight_tonnage INTEGER,
    length_overall DECIMAL(10,2),
    beam DECIMAL(10,2),
    draught DECIMAL(10,2),
    built_year INTEGER,
    
    -- Current position and status
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    speed_knots DECIMAL(5,2),
    course DECIMAL(5,2),
    heading DECIMAL(5,2),
    status VARCHAR(50),
    destination VARCHAR(255),
    eta TIMESTAMPTZ,
    
    -- API integration
    vesselfinder_id VARCHAR(50),
    last_position_update TIMESTAMPTZ,
    api_data JSONB, -- Store raw API response for flexibility
    
    -- Tracking metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    is_active BOOLEAN DEFAULT true,
    
    -- Organization context
    company_id UUID,
    organisation_id UUID,
    project_id UUID
);

-- =====================================================
-- 2. CONTAINERS TABLE
-- =====================================================
-- Stores container information and tracking data
CREATE TABLE IF NOT EXISTS containers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Container identification
    container_number VARCHAR(50) UNIQUE NOT NULL,
    container_type VARCHAR(50),
    container_size VARCHAR(20), -- 20ft, 40ft, 45ft, etc.
    iso_code VARCHAR(20),
    tare_weight DECIMAL(10,2),
    max_payload DECIMAL(10,2),
    
    -- Current status and location
    current_status VARCHAR(100),
    current_location VARCHAR(255),
    current_latitude DECIMAL(10,7),
    current_longitude DECIMAL(10,7),
    
    -- Vessel association
    vessel_id UUID REFERENCES vessels(id),
    vessel_name VARCHAR(255),
    
    -- Cargo information
    cargo_description TEXT,
    cargo_weight DECIMAL(10,2),
    cargo_value DECIMAL(15,2),
    cargo_currency VARCHAR(10) DEFAULT 'USD',
    
    -- Booking and shipping details
    booking_reference VARCHAR(100),
    bill_of_lading VARCHAR(100),
    shipper_name VARCHAR(255),
    consignee_name VARCHAR(255),
    notify_party VARCHAR(255),
    
    -- Route information
    port_of_loading VARCHAR(255),
    port_of_discharge VARCHAR(255),
    final_destination VARCHAR(255),
    estimated_arrival TIMESTAMPTZ,
    actual_arrival TIMESTAMPTZ,
    
    -- API integration
    container_tracking_id VARCHAR(50),
    last_tracking_update TIMESTAMPTZ,
    api_data JSONB, -- Store raw tracking API response
    
    -- Tracking metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    is_active BOOLEAN DEFAULT true,
    
    -- Organization context
    company_id UUID,
    organisation_id UUID,
    project_id UUID
);

-- =====================================================
-- 3. TRACKING_EVENTS TABLE
-- =====================================================
-- Stores historical tracking events for both vessels and containers
CREATE TABLE IF NOT EXISTS tracking_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Event classification
    event_type VARCHAR(50) NOT NULL, -- 'VESSEL_POSITION', 'CONTAINER_STATUS', 'PORT_ARRIVAL', etc.
    event_category VARCHAR(50) NOT NULL, -- 'VESSEL', 'CONTAINER'
    
    -- References
    vessel_id UUID REFERENCES vessels(id),
    container_id UUID REFERENCES containers(id),
    
    -- Event details
    event_timestamp TIMESTAMPTZ NOT NULL,
    event_description TEXT,
    event_location VARCHAR(255),
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    
    -- Status information
    status_code VARCHAR(50),
    status_description VARCHAR(255),
    
    -- Port/facility information
    port_code VARCHAR(20),
    port_name VARCHAR(255),
    facility_name VARCHAR(255),
    
    -- Additional data
    event_data JSONB, -- Store any additional event-specific data
    
    -- API source
    data_source VARCHAR(50), -- 'VESSELFINDER', 'CONTAINER_API', 'MANUAL'
    api_reference VARCHAR(100),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    
    -- Organization context
    company_id UUID,
    organisation_id UUID,
    project_id UUID
);

-- =====================================================
-- 4. LOGISTICS_SHIPMENTS TABLE
-- =====================================================
-- High-level shipment records linking containers and vessels
CREATE TABLE IF NOT EXISTS logistics_shipments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Shipment identification
    shipment_number VARCHAR(100) UNIQUE NOT NULL,
    shipment_name VARCHAR(255),
    shipment_type VARCHAR(50), -- 'IMPORT', 'EXPORT', 'TRANSSHIPMENT'
    
    -- Parties
    shipper_name VARCHAR(255),
    shipper_address TEXT,
    consignee_name VARCHAR(255),
    consignee_address TEXT,
    freight_forwarder VARCHAR(255),
    
    -- Route
    origin_port VARCHAR(255),
    destination_port VARCHAR(255),
    transit_ports TEXT[], -- Array of transit ports
    
    -- Dates
    booking_date DATE,
    planned_departure_date DATE,
    actual_departure_date DATE,
    planned_arrival_date DATE,
    actual_arrival_date DATE,
    
    -- Commercial information
    total_value DECIMAL(15,2),
    currency VARCHAR(10) DEFAULT 'USD',
    incoterms VARCHAR(20),
    payment_terms VARCHAR(100),
    
    -- Status
    shipment_status VARCHAR(50), -- 'PLANNING', 'BOOKED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'
    priority_level VARCHAR(20) DEFAULT 'NORMAL', -- 'LOW', 'NORMAL', 'HIGH', 'URGENT'
    
    -- Documentation
    documents_complete BOOLEAN DEFAULT false,
    customs_cleared BOOLEAN DEFAULT false,
    insurance_reference VARCHAR(100),
    
    -- Notes and comments
    notes TEXT,
    special_instructions TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    is_active BOOLEAN DEFAULT true,
    
    -- Organization context
    company_id UUID,
    organisation_id UUID,
    project_id UUID
);

-- =====================================================
-- 5. SHIPMENT_CONTAINERS TABLE
-- =====================================================
-- Junction table linking shipments to containers
CREATE TABLE IF NOT EXISTS shipment_containers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    shipment_id UUID REFERENCES logistics_shipments(id) ON DELETE CASCADE,
    container_id UUID REFERENCES containers(id) ON DELETE CASCADE,
    
    -- Container-specific shipment details
    sequence_number INTEGER,
    loading_order INTEGER,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    
    UNIQUE(shipment_id, container_id)
);

-- =====================================================
-- 6. LOGISTICS_ALERTS TABLE
-- =====================================================
-- System-generated alerts and notifications
CREATE TABLE IF NOT EXISTS logistics_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Alert classification
    alert_type VARCHAR(50) NOT NULL, -- 'DELAY', 'ROUTE_CHANGE', 'EXCEPTION', 'ARRIVAL', etc.
    severity VARCHAR(20) NOT NULL DEFAULT 'MEDIUM', -- 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    
    -- References
    shipment_id UUID REFERENCES logistics_shipments(id),
    vessel_id UUID REFERENCES vessels(id),
    container_id UUID REFERENCES containers(id),
    
    -- Alert details
    alert_title VARCHAR(255) NOT NULL,
    alert_description TEXT,
    alert_timestamp TIMESTAMPTZ DEFAULT NOW(),
    
    -- Status
    status VARCHAR(20) DEFAULT 'ACTIVE', -- 'ACTIVE', 'ACKNOWLEDGED', 'RESOLVED', 'DISMISSED'
    acknowledged_at TIMESTAMPTZ,
    acknowledged_by UUID REFERENCES auth.users(id),
    resolved_at TIMESTAMPTZ,
    resolved_by UUID REFERENCES auth.users(id),
    
    -- Actions
    action_required BOOLEAN DEFAULT false,
    action_description TEXT,
    due_date TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Organization context
    company_id UUID,
    organisation_id UUID,
    project_id UUID
);

-- =====================================================
-- 7. API_CREDENTIALS TABLE
-- =====================================================
-- Stores API credentials for external services
CREATE TABLE IF NOT EXISTS logistics_api_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- API identification
    api_provider VARCHAR(50) NOT NULL, -- 'VESSELFINDER', 'CONTAINER_TRACKING'
    api_name VARCHAR(100) NOT NULL,
    environment VARCHAR(20) DEFAULT 'production', -- 'development', 'staging', 'production'
    
    -- Credentials (encrypted)
    api_key TEXT,
    api_secret TEXT,
    username VARCHAR(100),
    password TEXT,
    base_url VARCHAR(255),
    
    -- Configuration
    rate_limit_per_minute INTEGER,
    rate_limit_per_hour INTEGER,
    rate_limit_per_day INTEGER,
    is_active BOOLEAN DEFAULT true,
    
    -- Usage tracking
    last_used TIMESTAMPTZ,
    total_requests INTEGER DEFAULT 0,
    successful_requests INTEGER DEFAULT 0,
    failed_requests INTEGER DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    
    -- Organization context
    company_id UUID,
    organisation_id UUID,
    
    UNIQUE(api_provider, api_name, environment, company_id, organisation_id)
);

-- =====================================================
-- 8. PORTS TABLE
-- =====================================================
-- Reference table for ports and terminals
CREATE TABLE IF NOT EXISTS ports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Port identification
    port_code VARCHAR(20) UNIQUE NOT NULL, -- UNLOCODE
    port_name VARCHAR(255) NOT NULL,
    country_code VARCHAR(10),
    country_name VARCHAR(100),
    
    -- Location
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    time_zone VARCHAR(50),
    
    -- Port details
    port_type VARCHAR(50), -- 'SEAPORT', 'AIRPORT', 'INLAND_PORT'
    facilities TEXT[],
    max_vessel_length DECIMAL(10,2),
    max_vessel_beam DECIMAL(10,2),
    max_draft DECIMAL(10,2),
    
    -- Operational information
    working_hours VARCHAR(100),
    customs_hours VARCHAR(100),
    services TEXT[],
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Vessels indexes
CREATE INDEX IF NOT EXISTS idx_vessels_imo ON vessels(imo);
CREATE INDEX IF NOT EXISTS idx_vessels_mmsi ON vessels(mmsi);
CREATE INDEX IF NOT EXISTS idx_vessels_name ON vessels(vessel_name);
CREATE INDEX IF NOT EXISTS idx_vessels_company ON vessels(company_id);
CREATE INDEX IF NOT EXISTS idx_vessels_organisation ON vessels(organisation_id);
CREATE INDEX IF NOT EXISTS idx_vessels_updated ON vessels(updated_at);

-- Containers indexes
CREATE INDEX IF NOT EXISTS idx_containers_number ON containers(container_number);
CREATE INDEX IF NOT EXISTS idx_containers_vessel ON containers(vessel_id);
CREATE INDEX IF NOT EXISTS idx_containers_status ON containers(current_status);
CREATE INDEX IF NOT EXISTS idx_containers_company ON containers(company_id);
CREATE INDEX IF NOT EXISTS idx_containers_organisation ON containers(organisation_id);
CREATE INDEX IF NOT EXISTS idx_containers_updated ON containers(updated_at);

-- Tracking events indexes
CREATE INDEX IF NOT EXISTS idx_tracking_events_vessel ON tracking_events(vessel_id);
CREATE INDEX IF NOT EXISTS idx_tracking_events_container ON tracking_events(container_id);
CREATE INDEX IF NOT EXISTS idx_tracking_events_timestamp ON tracking_events(event_timestamp);
CREATE INDEX IF NOT EXISTS idx_tracking_events_type ON tracking_events(event_type);
CREATE INDEX IF NOT EXISTS idx_tracking_events_category ON tracking_events(event_category);
CREATE INDEX IF NOT EXISTS idx_tracking_events_company ON tracking_events(company_id);

-- Shipments indexes
CREATE INDEX IF NOT EXISTS idx_shipments_number ON logistics_shipments(shipment_number);
CREATE INDEX IF NOT EXISTS idx_shipments_status ON logistics_shipments(shipment_status);
CREATE INDEX IF NOT EXISTS idx_shipments_company ON logistics_shipments(company_id);
CREATE INDEX IF NOT EXISTS idx_shipments_organisation ON logistics_shipments(organisation_id);
CREATE INDEX IF NOT EXISTS idx_shipments_departure ON logistics_shipments(planned_departure_date);
CREATE INDEX IF NOT EXISTS idx_shipments_arrival ON logistics_shipments(planned_arrival_date);

-- Alerts indexes
CREATE INDEX IF NOT EXISTS idx_alerts_type ON logistics_alerts(alert_type);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON logistics_alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON logistics_alerts(status);
CREATE INDEX IF NOT EXISTS idx_alerts_timestamp ON logistics_alerts(alert_timestamp);
CREATE INDEX IF NOT EXISTS idx_alerts_shipment ON logistics_alerts(shipment_id);
CREATE INDEX IF NOT EXISTS idx_alerts_company ON logistics_alerts(company_id);

-- Ports indexes
CREATE INDEX IF NOT EXISTS idx_ports_code ON ports(port_code);
CREATE INDEX IF NOT EXISTS idx_ports_country ON ports(country_code);
CREATE INDEX IF NOT EXISTS idx_ports_name ON ports(port_name);

-- =====================================================
-- TRIGGERS FOR UPDATED_AT
-- =====================================================

-- Function to update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_vessels_updated_at BEFORE UPDATE ON vessels FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_containers_updated_at BEFORE UPDATE ON containers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_shipments_updated_at BEFORE UPDATE ON logistics_shipments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_alerts_updated_at BEFORE UPDATE ON logistics_alerts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_api_credentials_updated_at BEFORE UPDATE ON logistics_api_credentials FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ports_updated_at BEFORE UPDATE ON ports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- COMMENTS ON TABLES
-- =====================================================

COMMENT ON TABLE vessels IS 'Stores vessel/ship information from VesselFinder API';
COMMENT ON TABLE containers IS 'Stores container information and tracking data';
COMMENT ON TABLE tracking_events IS 'Historical tracking events for vessels and containers';
COMMENT ON TABLE logistics_shipments IS 'High-level shipment records';
COMMENT ON TABLE shipment_containers IS 'Junction table linking shipments to containers';
COMMENT ON TABLE logistics_alerts IS 'System-generated alerts and notifications';
COMMENT ON TABLE logistics_api_credentials IS 'API credentials for external services';
COMMENT ON TABLE ports IS 'Reference table for ports and terminals';

-- =====================================================
-- SAMPLE DATA INSERTS
-- =====================================================

-- Insert sample ports (major global ports)
INSERT INTO ports (port_code, port_name, country_code, country_name, latitude, longitude, time_zone) VALUES
('SGSIN', 'Singapore', 'SG', 'Singapore', 1.290270, 103.851959, 'Asia/Singapore'),
('NLRTM', 'Rotterdam', 'NL', 'Netherlands', 51.924419, 4.477733, 'Europe/Amsterdam'),
('CNSHG', 'Shanghai', 'CN', 'China', 31.230416, 121.473701, 'Asia/Shanghai'),
('AEDXB', 'Dubai', 'AE', 'United Arab Emirates', 25.276987, 55.296249, 'Asia/Dubai'),
('USNYC', 'New York', 'US', 'United States', 40.712776, -74.005974, 'America/New_York'),
('DEHAM', 'Hamburg', 'DE', 'Germany', 53.551086, 9.993682, 'Europe/Berlin'),
('GBFXT', 'Felixstowe', 'GB', 'United Kingdom', 51.954407, 1.350551, 'Europe/London'),
('CNQIN', 'Qingdao', 'CN', 'China', 36.067082, 120.382639, 'Asia/Shanghai'),
('ZARDB', 'Richards Bay', 'ZA', 'South Africa', -28.783333, 32.077778, 'Africa/Johannesburg'),
('ZADUR', 'Durban', 'ZA', 'South Africa', -29.858680, 31.021840, 'Africa/Johannesburg')
ON CONFLICT (port_code) DO NOTHING;

-- Note: Additional sample data can be added as needed for testing
-- This includes sample vessels, containers, shipments, etc.
