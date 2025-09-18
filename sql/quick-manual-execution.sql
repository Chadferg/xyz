-- 🚀 Quick Manual Execution - Complete SQL Setup
-- ========================================================
-- Copy this ENTIRE file content and paste into Supabase SQL Editor
-- Then click "Run" and you'll have your table + data ready!

-- Part 1: Create the form_completions table
-- ========================================================
CREATE TABLE IF NOT EXISTS form_completions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    template_type VARCHAR(100) DEFAULT 'completion',
    status VARCHAR(50) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'in_progress', 'completed', 'rejected')),
    priority VARCHAR(20) DEFAULT 'normal'
        CHECK (priority IN ('urgent', 'high', 'normal', 'low')),

    -- Optional project reference
    project_id UUID,
    project_name VARCHAR(255),

    -- Assignment and dates
    assigned_to UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_date TIMESTAMP WITH TIME ZONE,

    -- Metadata
    created_by UUID,
    updated_by UUID,

    -- Additional fields
    reference_number VARCHAR(100),
    tags TEXT[] DEFAULT '{}',
    form_data JSONB DEFAULT '{}',
    comments TEXT
);

COMMENT ON TABLE form_completions IS 'Table for storing form completion records and tracking their lifecycle';

-- Part 2: Performance indexes
-- ========================================================
CREATE INDEX IF NOT EXISTS idx_form_completions_status ON form_completions (status);
CREATE INDEX IF NOT EXISTS idx_form_completions_priority ON form_completions (priority);
CREATE INDEX IF NOT EXISTS idx_form_completions_created_at ON form_completions (created_at DESC);

-- Part 3: Automatic timestamp updates
-- ========================================================
CREATE OR REPLACE FUNCTION update_form_completions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_form_completions_updated_at
    BEFORE UPDATE ON form_completions
    FOR EACH ROW
    EXECUTE FUNCTION update_form_completions_updated_at();

-- Part 4: Security (Row Level Security)
-- ========================================================
ALTER TABLE form_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view form completions" ON form_completions
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert form completions" ON form_completions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated users can update form completions" ON form_completions
    FOR UPDATE USING (true);

-- Part 5: Insert 10 mock form records
-- ========================================================
INSERT INTO form_completions (
    title, description, template_type, status, priority,
    project_name, assigned_to, reference_number,
    tags, form_data, comments
) VALUES
('Monthly Safety Inspection - Main Floor', 'Monthly inspection checklist for main production floor areas', 'inspection', 'pending', 'urgent', 'Office Complex Alpha', NULL, 'SI-2025-001', '{"safety", "inspection"}', '{"checklist": ["Fire extinguishers", "Emergency exits", "Electrical panels"], "notes": "Priority area for safety compliance"}', 'This is a time-sensitive inspection that requires immediate attention'),

('Hazard Assessment - Construction Area', 'Comprehensive hazard assessment for new construction zone', 'assessment', 'in_progress', 'high', 'Residential Tower Beta', NULL, 'HA-2025-002', '{"safety", "assessment"}', '{"hazards": ["Fall hazards", "Electrical work"], "risk_level": "high"}', 'High-risk construction area requiring immediate assessment'),

('Equipment Training - Forklift Certification', 'Training completion form for new forklift operators', 'training', 'pending', 'normal', 'Industrial Park Gamma', NULL, 'TC-2025-003', '{"safety", "training"}', '{"equipment_type": "forklift", "trainer": "Safety Supervisor Joe"}', 'Standard safety training for equipment operation'),

('Personal Protective Equipment (PPE) Inventory', 'Monthly inventory and inspection of all PPE items', 'assessment', 'completed', 'normal', 'Office Complex Alpha', NULL, 'IN-2025-004', '{"safety", "inventory"}', '{"items_checked": ["helmets", "gloves", "goggles", "boots"], "condition": "good"}', 'Completed as scheduled with all items in good condition'),

('Incident Investigation - Minor Spill', 'Investigation report for chemical spill in storage area', 'investigation', 'completed', 'normal', 'Residential Tower Beta', NULL, 'II-2025-005', '{"safety", "incident"}', '{"incident_date": "2025-01-12", "severity": "minor"}', 'Completed as scheduled with no issues found'),

('First Aid Training - Emergency Response', 'Mandatory first aid and emergency response training program', 'training', 'pending', 'high', 'Industrial Park Gamma', NULL, 'FT-2025-006', '{"safety", "training"}', '{"program_type": "Basic First Aid", "duration_hours": 16}', 'Required annual retraining for emergency response team'),

('Safety Signage Maintenance Check', 'Quarterly inspection of safety signage throughout facility', 'inspection', 'pending', 'low', 'Office Complex Alpha', NULL, 'SM-2025-007', '{"safety", "maintenance"}', '{"signs_inspected": 85, "signs_replaced": 12}', 'Scheduled quarterly maintenance check'),

('Noise Level Monitoring Report', 'Weekly noise monitoring in different facility zones', 'assessment', 'in_progress', 'normal', 'Residential Tower Beta', NULL, 'NM-2025-008', '{"safety", "monitoring"}', '{"highest_level": 85, "action_required": false}', 'Ongoing weekly monitoring as per safety protocol'),

('Fire Evacuation Drill - Warehouse', 'Scheduled fire evacuation drill for warehouse personnel', 'drill', 'completed', 'normal', 'Industrial Park Gamma', NULL, 'FD-2025-009', '{"safety", "drill"}', '{"participants": 45, "evacuation_time": 3.8}', 'Completed as scheduled with excellent participation'),

('Emergency Shower and Eyewash Inspection', 'Monthly inspection of emergency safety showers and eyewash stations', 'inspection', 'pending', 'urgent', 'Office Complex Alpha', NULL, 'ES-2025-010', '{"safety", "emergency"}', '{"stations_tested": 12, "critical_maintenance_required": true}', 'Time-sensitive inspection - equipment service required this week');

-- Part 6: Verification query
-- ========================================================
SELECT
    template_type,
    status,
    priority,
    COUNT(*) as count
FROM form_completions
GROUP BY template_type, status, priority
ORDER BY template_type, status;

-- Expected: You should see 10 rows total
