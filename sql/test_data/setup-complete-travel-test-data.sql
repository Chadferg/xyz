-- Complete setup script for travel arrangements testing
-- This script handles all dependencies and creates a proper test environment

-- Step 1: Create the mock development user in auth.users if it doesn't exist
-- Note: This is for development only and bypasses normal Supabase auth
INSERT INTO  (
    id,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    role
) VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    'dev@example.com',
    '$2a$10$dummy.hash.for.development.user.only', -- Dummy password hash
    NOW(),
    NOW(),
    NOW(),
    '{"provider": "email", "providers": ["email"]}',
    '{"name": "Development User"}',
    false,
    'authenticated'
) ON CONFLICT (id) DO NOTHING;

-- Step 2: Create user profile for the mock user
INSERT INTO user_profiles (
    user_id,
    name,
    role,
    project_site,
    citizenship,
    security_clearance,
    frequent_traveler,
    frequent_flyer_numbers,
    created_at,
    updated_at
) VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    'Development User',
    'Developer',
    'Development Site',
    'South African',
    'Basic',
    true,
    ARRAY['AA123456789'],
    NOW(),
    NOW()
) ON CONFLICT (user_id) DO UPDATE SET
    name = EXCLUDED.name,
    role = EXCLUDED.role,
    project_site = EXCLUDED.project_site,
    citizenship = EXCLUDED.citizenship,
    security_clearance = EXCLUDED.security_clearance,
    frequent_traveler = EXCLUDED.frequent_traveler,
    frequent_flyer_numbers = EXCLUDED.frequent_flyer_numbers,
    updated_at = NOW();

-- Step 3: Insert test travel requests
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

-- Step 4: Insert test travel templates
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

-- Step 5: Verify the setup worked
SELECT 'Mock user created:' as status, email, id FROM auth.users WHERE id = '550e8400-e29b-41d4-a716-446655440000';

SELECT 'User profile created:' as status, name, role FROM user_profiles WHERE user_id = '550e8400-e29b-41d4-a716-446655440000';

SELECT 'Travel requests inserted:' as status, COUNT(*) as count FROM travel_requests WHERE user_id = '550e8400-e29b-41d4-a716-446655440000';

SELECT 'Travel templates inserted:' as status, COUNT(*) as count FROM travel_templates WHERE user_id = '550e8400-e29b-41d4-a716-446655440000';

-- Step 6: Show the test data
SELECT 
    'Travel Requests:' as type,
    purpose,
    destination,
    start_date::text,
    end_date::text,
    status,
    created_at::text
FROM travel_requests 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY created_at DESC;

SELECT 
    'Travel Templates:' as type,
    name,
    purpose,
    transport_mode,
    created_at::text
FROM travel_templates 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY created_at DESC;

-- Show status summary
SELECT 
    'Status Summary:' as info,
    status,
    COUNT(*) as count
FROM travel_requests 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
GROUP BY status
ORDER BY status;
