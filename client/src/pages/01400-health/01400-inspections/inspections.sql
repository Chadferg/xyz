-- Inspections Table Schema
-- This SQL file defines the proposed database structure for the inspections system

-- Main inspections table
CREATE TABLE IF NOT EXISTS inspections (
    id SERIAL PRIMARY KEY,
    inspection_id VARCHAR(50) UNIQUE NOT NULL,
    project_id VARCHAR(50) NOT NULL,
    inspection_type VARCHAR(100) NOT NULL,
    scheduled_date DATE NOT NULL,
    completed_date DATE,
    inspector_id VARCHAR(50),
    facility VARCHAR(255),
    status VARCHAR(50) DEFAULT 'pending',
    priority VARCHAR(20) DEFAULT 'medium',
    notes TEXT,
    findings_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50)
);

-- Inspection items table (individual items within an inspection)
CREATE TABLE IF NOT EXISTS inspection_items (
    id SERIAL PRIMARY KEY,
    inspection_id VARCHAR(50) NOT NULL,
    item_id VARCHAR(50) UNIQUE NOT NULL,
    item_type VARCHAR(100) NOT NULL,
    description TEXT,
    location VARCHAR(255),
    status VARCHAR(50) DEFAULT 'pending',
    priority VARCHAR(20) DEFAULT 'medium',
    assigned_to VARCHAR(50),
    due_date DATE,
    completed_date DATE,
    notes TEXT,
    media_urls JSONB, -- Store array of media file URLs
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (inspection_id) REFERENCES inspections(inspection_id)
);

-- Defects table (defects found during inspections)
CREATE TABLE IF NOT EXISTS defects (
    id SERIAL PRIMARY KEY,
    defect_id VARCHAR(50) UNIQUE NOT NULL,
    inspection_item_id VARCHAR(50) NOT NULL,
    defect_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) DEFAULT 'medium',
    description TEXT NOT NULL,
    location VARCHAR(255),
    assigned_to VARCHAR(50),
    status VARCHAR(50) DEFAULT 'open',
    priority VARCHAR(20) DEFAULT 'medium',
    due_date DATE,
    resolved_date DATE,
    resolution_notes TEXT,
    cost_estimate DECIMAL(10,2),
    media_urls JSONB, -- Store array of media file URLs
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    FOREIGN KEY (inspection_item_id) REFERENCES inspection_items(item_id)
);

-- Risk assessments table
CREATE TABLE IF NOT EXISTS risk_assessments (
    id SERIAL PRIMARY KEY,
    risk_id VARCHAR(50) UNIQUE NOT NULL,
    inspection_id VARCHAR(50) NOT NULL,
    project_id VARCHAR(50) NOT NULL,
    risk_level VARCHAR(20) NOT NULL,
    probability DECIMAL(3,2),
    impact DECIMAL(3,2),
    description TEXT,
    mitigation_plan TEXT,
    assigned_to VARCHAR(50),
    status VARCHAR(50) DEFAULT 'active',
    review_date DATE,
    closed_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    FOREIGN KEY (inspection_id) REFERENCES inspections(inspection_id)
);

-- Compliance reports table
CREATE TABLE IF NOT EXISTS compliance_reports (
    id SERIAL PRIMARY KEY,
    report_id VARCHAR(50) UNIQUE NOT NULL,
    project_id VARCHAR(50) NOT NULL,
    inspection_id VARCHAR(50),
    report_period VARCHAR(50),
    compliance_rate DECIMAL(5,2),
    inspections_completed INTEGER,
    total_inspections INTEGER,
    defects_found INTEGER,
    critical_findings INTEGER,
    recommendations JSONB, -- Store array of recommendation strings
    regulations JSONB, -- Store array of regulation strings
    status VARCHAR(50) DEFAULT 'generated',
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Media files table (for storing inspection-related media)
CREATE TABLE IF NOT EXISTS inspection_media (
    id SERIAL PRIMARY KEY,
    media_id VARCHAR(50) UNIQUE NOT NULL,
    inspection_id VARCHAR(50),
    inspection_item_id VARCHAR(50),
    defect_id VARCHAR(50),
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size INTEGER,
    file_url TEXT NOT NULL,
    storage_path TEXT,
    description TEXT,
    tags JSONB, -- Store array of tag strings
    uploaded_by VARCHAR(50),
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_inspections_project_id ON inspections(project_id);
CREATE INDEX IF NOT EXISTS idx_inspections_status ON inspections(status);
CREATE INDEX IF NOT EXISTS idx_inspections_scheduled_date ON inspections(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_inspections_inspector_id ON inspections(inspector_id);
CREATE INDEX IF NOT EXISTS idx_inspection_items_inspection_id ON inspection_items(inspection_id);
CREATE INDEX IF NOT EXISTS idx_inspection_items_status ON inspection_items(status);
CREATE INDEX IF NOT EXISTS idx_defects_inspection_item_id ON defects(inspection_item_id);
CREATE INDEX IF NOT EXISTS idx_defects_status ON defects(status);
CREATE INDEX IF NOT EXISTS idx_defects_severity ON defects(severity);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_inspection_id ON risk_assessments(inspection_id);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_project_id ON risk_assessments(project_id);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_risk_level ON risk_assessments(risk_level);
CREATE INDEX IF NOT EXISTS idx_compliance_reports_project_id ON compliance_reports(project_id);
CREATE INDEX IF NOT EXISTS idx_compliance_reports_generated_at ON compliance_reports(generated_at);
CREATE INDEX IF NOT EXISTS idx_inspection_media_inspection_id ON inspection_media(inspection_id);
CREATE INDEX IF NOT EXISTS idx_inspection_media_defect_id ON inspection_media(defect_id);

-- Sample data for testing
INSERT INTO inspections (inspection_id, project_id, inspection_type, scheduled_date, facility, status, priority, notes, findings_count) VALUES
('INS-001', 'PROJ-001', 'Safety Inspection', '2025-08-20', 'Main Building - Floor 3', 'completed', 'high', 'Routine safety inspection', 2),
('INS-002', 'PROJ-001', 'Equipment Check', '2025-08-19', 'Warehouse A', 'in_progress', 'medium', 'Monthly equipment check', 1),
('INS-003', 'PROJ-002', 'Environmental', '2025-08-18', 'Laboratory Complex', 'pending', 'low', 'Environmental compliance check', 0);

INSERT INTO inspection_items (inspection_id, item_id, item_type, description, location, status, priority) VALUES
('INS-001', 'ITEM-001-01', 'Safety Equipment', 'Check fire extinguishers', 'Floor 3 Corridor', 'completed', 'high'),
('INS-001', 'ITEM-001-02', 'Electrical Safety', 'Inspect electrical panels', 'Electrical Room B', 'completed', 'high'),
('INS-002', 'ITEM-002-01', 'Equipment Maintenance', 'Lubricate conveyor belts', 'Warehouse A', 'in_progress', 'medium');

INSERT INTO defects (defect_id, inspection_item_id, defect_type, severity, description, location, status, priority) VALUES
('DEF-001', 'ITEM-001-01', 'Fire Safety', 'high', 'Fire extinguisher pressure low', 'Floor 3 Corridor', 'open', 'high'),
('DEF-002', 'ITEM-001-02', 'Electrical', 'medium', 'Loose electrical connection', 'Electrical Room B', 'assigned', 'medium');

-- Update findings count in inspections table
UPDATE inspections SET findings_count = 2 WHERE inspection_id = 'INS-001';
UPDATE inspections SET findings_count = 1 WHERE inspection_id = 'INS-002';
