-- Populate form_completions table with 10 mock records
-- Run after table creation

INSERT INTO form_completions (
    id,
    title,
    description,
    template_type,
    status,
    priority,
    project_id,
    project_name,
    assigned_to,
    created_at,
    reference_number,
    form_data
) VALUES
-- Urgent Safety Inspection Forms
(gen_random_uuid(), 'Monthly Safety Inspection - Main Floor',
 'Monthly inspection checklist for main production floor areas',
 'inspection', 'pending', 'urgent',
 'proj_001', 'Office Complex Alpha',
 '00000000-0000-0000-0000-000000000001',
 NOW() - INTERVAL '7 days',
 'SI-2025-001',
 '{"checklist": ["Fire extinguishers", "Emergency exits", "Electrical panels", "Floor conditions"], "notes": "Priority area for safety compliance"}'),

(gen_random_uuid(), 'Hazard Assessment - Construction Area',
 'Comprehensive hazard assessment for new construction zone',
 'assessment', 'in_progress', 'high',
 'proj_002', 'Residential Tower Beta',
 '00000000-0000-0000-0000-000000000001',
 NOW() - INTERVAL '5 days',
 'HA-2025-002',
 '{"hazards": ["Fall hazards", "Electrical work", "Equipment operation"], "risk_level": "high", "deadline": "2025-02-20"}'),

-- Normal Priority Forms
(gen_random_uuid(), 'Equipment Training - Forklift Certification',
 'Training completion form for new forklift operators',
 'completion', 'pending', 'normal',
 'proj_003', 'Industrial Park Gamma',
 '00000000-0000-0000-0000-000000000002',
 NOW() - INTERVAL '10 days',
 'TC-2025-003',
 '{"equipment_type": "forklift", "trainer": "Safety Supervisor Joe", "required_days": 3, "competency_level": "beginner"}'),

(gen_random_uuid(), 'Personal Protective Equipment (PPE) Inventory',
 'Monthly inventory and inspection of all PPE items',
 'assessment', 'completed', 'normal',
 'proj_001', 'Office Complex Alpha',
 '00000000-0000-0000-0000-000000000002',
 NOW() - INTERVAL '15 days',
 'IN-2025-004',
 '{"items_checked": ["helmets", "gloves", "goggles", "boots"], "condition": "good", "next_inventory": "2025-02-15"}'),

(gen_random_uuid(), 'Incident Investigation - Minor Spill',
 'Investigation report for chemical spill in storage area',
 'investigation', 'completed', 'normal',
 'proj_002', 'Residential Tower Beta',
 '00000000-0000-0000-0000-000000000003',
 NOW() - INTERVAL '8 days',
 'II-2025-005',
 '{"incident_date": "2025-01-12", "location": "Storage Area B", "severity": "minor", "root_cause": "Improper container handling", "corrective_actions": ["Enhanced training", "Better labeling"]}'),

-- High Priority Safety Training Forms
(gen_random_uuid(), 'First Aid Training - Emergency Response',
 'Mandatory first aid and emergency response training program',
 'training', 'pending', 'high',
 'proj_003', 'Industrial Park Gamma',
 '00000000-0000-0000-0000-000000000003',
 NOW() - INTERVAL '3 days',
 'FT-2025-006',
 '{"program_type": "Basic First Aid", "duration_hours": 16, "certification_required": true, "next_refresh": "2025-07-15"}'),

-- Low Priority Compliance Forms
(gen_random_uuid(), 'Safety Signage Maintenance Check',
 'Quarterly inspection of safety signage throughout facility',
 'inspection', 'pending', 'low',
 'proj_001', 'Office Complex Alpha',
 '00000000-0000-0000-0000-000000000004',
 NOW() - INTERVAL '20 days',
 'SM-2025-007',
 '{"signs_inspected": 85, "signs_replaced": 12, "next_check": "2025-04-15", "compliance_status": "98%"}'),

(gen_random_uuid(), 'Noise Level Monitoring Report',
 'Weekly noise monitoring in different facility zones',
 'assessment', 'in_progress', 'normal',
 'proj_002', 'Residential Tower Beta',
 '00000000-0000-0000-0000-000000000004',
 NOW() - INTERVAL '12 days',
 'NM-2025-008',
 '{"zones_measured": ["Production Floor", "Office Areas", "Maintenance Shop"], "highest_level": 85, "action_required": false}'),

(gen_random_uuid(), 'Fire Evacuation Drill - Warehouse',
 'Scheduled fire evacuation drill for warehouse personnel',
 'drill', 'completed', 'normal',
 'proj_003', 'Industrial Park Gamma',
 '00000000-0000-0000-0000-000000000005',
 NOW() - INTERVAL '30 days',
 'FD-2025-009',
 '{"participants": 45, "evacuation_time": 4.2, "issues_notified": ["2 with mobility assistance"], "improvement_areas": ["Better coordination"]}')


-- Emergency Equipment Maintenance
(gen_random_uuid(), 'Emergency Shower and Eyewash Inspection',
 'Monthly inspection of emergency safety showers and eyewash stations',
 'inspection', 'pending', 'urgent',
 'proj_001', 'Office Complex Alpha',
 '00000000-0000-0000-0000-000000000005',
 NOW() - INTERVAL '1 day',
 'ES-2025-010',
 '{"stations_tested": 12, "water_temperature": 25.5, "flow_pressure": "good", "next_service": "2025-02-08", "critical_maintenance_required": true}');

-- Update completed_date for completed forms
UPDATE form_completions
SET completed_date = updated_at - INTERVAL '1 hour'
WHERE status = 'completed';

-- Add some tags for categorization
UPDATE form_completions SET tags = '{"safety", "inspection"}' WHERE template_type = 'inspection';
UPDATE form_completions SET tags = '{"safety", "training"}' WHERE template_type = 'training';
UPDATE form_completions SET tags = '{"safety", "assessment"}' WHERE template_type = 'assessment';

-- Add a few comments
UPDATE form_completions SET comments = 'This is a time-sensitive inspection that requires immediate attention' WHERE priority = 'urgent';
UPDATE form_completions SET comments = 'Completed as scheduled with no issues found' WHERE status = 'completed' AND comments IS NULL LIMIT 3;
