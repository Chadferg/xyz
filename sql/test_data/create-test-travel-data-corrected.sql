-- Corrected test travel request data for development/testing
-- Using the mock user UUID: 550e8400-e29b-41d4-a716-446655440000
-- This version handles schema variations and uses simpler data types

-- First, let's ensure we have the proper tables (run table creation if needed)
-- If your tables already exist, these will be ignored

-- Insert test travel requests with our dev user UUID
INSERT INTO travel_requests (
    user_id,
    purpose,
    destination,
    start_date,
    end_date,
    travelers,
    transport_mode,
    domestic_transport,
    accommodation,
    special_requirements,
    citizenship,
    security_clearance,
    frequent_traveler,
    frequent_flyer_numbers,
    project_site,
    visa_required,
    visa_check_completed,
    health_check_required,
    health_check_passed,
    status,
    created_at
) VALUES
-- Test Request 1: Approved site inspection
(
    '550e8400-e29b-41d4-a716-446655440000',
    'site-inspection',
    'Cape Town Mining Site',
    '2025-09-01',
    '2025-09-03',
    ARRAY['Development User'],
    'domestic',
    'rental_vehicle',
    'City Lodge Cape Town',
    'Require hard hat and safety boots',
    'South African',
    'Basic',
    true,
    ARRAY['AA123456789'],
    'Development Site',
    false,
    false,
    false,
    false,
    'approved',
    '2025-08-15 10:30:00'
),

-- Test Request 2: Pending client meeting
(
    '550e8400-e29b-41d4-a716-446655440000',
    'client-meeting',
    'Durban Client Office',
    '2025-09-15',
    '2025-09-16',
    ARRAY['Development User', 'Project Manager'],
    'domestic',
    'regional_flight',
    'Hilton Durban',
    'Meeting room required',
    'South African',
    'Basic',
    true,
    ARRAY['AA123456789'],
    'Development Site',
    false,
    false,
    false,
    false,
    'pending',
    '2025-08-16 14:20:00'
),

-- Test Request 3: Rejected equipment delivery
(
    '550e8400-e29b-41d4-a716-446655440000',
    'equipment-delivery',
    'Port Elizabeth Industrial Zone',
    '2025-08-25',
    '2025-08-27',
    ARRAY['Development User', 'Equipment Specialist'],
    'project-specific',
    null,
    'Road Lodge Port Elizabeth',
    'Heavy equipment transport required',
    'South African',
    'Basic',
    false,
    ARRAY[]::text[],
    'Development Site',
    false,
    false,
    false,
    false,
    'rejected',
    '2025-08-10 09:15:00'
),

-- Test Request 4: International training trip
(
    '550e8400-e29b-41d4-a716-446655440000',
    'training',
    'Botswana Mining Academy',
    '2025-10-05',
    '2025-10-10',
    ARRAY['Development User'],
    'international',
    null,
    'Gaborone Hotel',
    'Mining safety certification course',
    'South African',
    'Enhanced',
    true,
    ARRAY['AA123456789', 'BA987654321'],
    'Development Site',
    true,
    true,
    true,
    true,
    'pending',
    '2025-08-17 08:45:00'
),

-- Test Request 5: Conference attendance (approved)
(
    '550e8400-e29b-41d4-a716-446655440000',
    'conference',
    'Mining Expo 2025 - Sandton Convention Centre',
    '2025-11-12',
    '2025-11-14',
    ARRAY['Development User'],
    'domestic',
    'rental_vehicle',
    'Sandton Sun Hotel',
    'VIP access pass required',
    'South African',
    'Basic',
    true,
    ARRAY['AA123456789'],
    'Development Site',
    false,
    false,
    false,
    false,
    'approved',
    '2025-08-12 16:30:00'
)
ON CONFLICT DO NOTHING;

-- Insert test travel templates with our dev user UUID
INSERT INTO travel_templates (
    user_id,
    name,
    purpose,
    destination,
    travelers,
    transport_mode,
    domestic_transport,
    accommodation,
    special_requirements,
    citizenship,
    security_clearance,
    frequent_traveler,
    frequent_flyer_numbers,
    project_site,
    visa_required,
    visa_check_completed,
    health_check_required,
    health_check_passed,
    created_at
) VALUES
-- Template 1: Standard Site Visit
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Standard Site Visit',
    'site-inspection',
    'Regional Mining Site',
    ARRAY['Development User'],
    'domestic',
    'rental_vehicle',
    'Standard Business Hotel',
    'Standard safety equipment required',
    'South African',
    'Basic',
    false,
    ARRAY[]::text[],
    'Development Site',
    false,
    false,
    false,
    false,
    '2025-08-01 10:00:00'
),

-- Template 2: International Business Trip
(
    '550e8400-e29b-41d4-a716-446655440000',
    'International Business Trip',
    'client-meeting',
    'International Office',
    ARRAY['Development User'],
    'international',
    null,
    'Premium International Hotel',
    'Business visa and health check required',
    'South African',
    'Enhanced',
    true,
    ARRAY['AA123456789'],
    'Development Site',
    true,
    false,
    true,
    false,
    '2025-08-05 14:30:00'
)
ON CONFLICT DO NOTHING;

-- Verify the inserted data
SELECT 
    id,
    purpose,
    destination,
    start_date,
    end_date,
    status,
    created_at
FROM travel_requests 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY created_at DESC;

SELECT 
    id,
    name,
    purpose,
    transport_mode,
    created_at
FROM travel_templates 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY created_at DESC;

-- Show the counts for verification
SELECT 
    status,
    COUNT(*) as count
FROM travel_requests 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
GROUP BY status
ORDER BY status;
