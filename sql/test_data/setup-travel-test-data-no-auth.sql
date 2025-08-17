-- Travel Test Data Setup (without auth.users dependency)
-- This script creates test data for travel functionality without requiring access to auth.users table

-- First, let's ensure the travel tables exist
-- (Skip if already created)

-- Insert or update a test user profile (without foreign key dependency)
-- Using UUID that matches the dev mock user in the React component
INSERT INTO user_profiles (
  user_id,
  name,
  email,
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
  'dev@example.com',
  'Developer',
  'Development Site',
  'South African',
  'Basic',
  true,
  ARRAY['AA123456789', 'SA987654321'],
  NOW(),
  NOW()
) 
ON CONFLICT (user_id) 
DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  role = EXCLUDED.role,
  project_site = EXCLUDED.project_site,
  citizenship = EXCLUDED.citizenship,
  security_clearance = EXCLUDED.security_clearance,
  frequent_traveler = EXCLUDED.frequent_traveler,
  frequent_flyer_numbers = EXCLUDED.frequent_flyer_numbers,
  updated_at = NOW();

-- Insert test travel requests for "Previous bookings" functionality
INSERT INTO travel_requests (
  id,
  user_id,
  purpose,
  destination,
  start_date,
  end_date,
  travelers,
  transport_mode,
  domestic_transport,
  international_transport,
  project_transport,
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
  route_preferences,
  flight_segments,
  has_return_leg,
  return_segments,
  status,
  created_at,
  updated_at
) VALUES 
-- Request 1: Approved site inspection
(
  '11111111-1111-1111-1111-111111111111',
  '550e8400-e29b-41d4-a716-446655440000',
  'site-inspection',
  'Cape Town Construction Site',
  '2025-09-15',
  '2025-09-18',
  ARRAY['Development User', 'Site Engineer'],
  'domestic',
  'rental_vehicle',
  NULL,
  NULL,
  'Protea Hotel Sea Point',
  'Security escort required for site access',
  'South African',
  'Basic',
  true,
  ARRAY['AA123456789'],
  'Development Site',
  false,
  false,
  false,
  false,
  ARRAY[]::text[],
  '[
    {
      "id": 1,
      "type": "outbound",
      "departureLocation": "Johannesburg",
      "arrivalLocation": "Cape Town",
      "departureDate": "2025-09-15",
      "departureTime": "08:00",
      "arrivalDate": "2025-09-15",
      "arrivalTime": "10:15",
      "airline": "South African Airways",
      "flightNumber": "SA301",
      "frequentFlyerNumber": "AA123456789",
      "class": "economy",
      "isDomestic": true,
      "notes": "Window seat preferred"
    }
  ]'::jsonb,
  true,
  '[
    {
      "id": 1,
      "type": "return",
      "departureLocation": "Cape Town",
      "arrivalLocation": "Johannesburg",
      "departureDate": "2025-09-18",
      "departureTime": "18:30",
      "arrivalDate": "2025-09-18",
      "arrivalTime": "20:45",
      "airline": "South African Airways",
      "flightNumber": "SA314",
      "frequentFlyerNumber": "AA123456789",
      "class": "economy",
      "isDomestic": true,
      "notes": "Aisle seat preferred"
    }
  ]'::jsonb,
  'approved',
  NOW() - INTERVAL '10 days',
  NOW() - INTERVAL '8 days'
),
-- Request 2: Pending client meeting
(
  '22222222-2222-2222-2222-222222222222',
  '550e8400-e29b-41d4-a716-446655440000',
  'client-meeting',
  'Durban Corporate Office',
  '2025-10-05',
  '2025-10-06',
  ARRAY['Development User'],
  'domestic',
  'regional_flight',
  NULL,
  NULL,
  'Hilton Durban',
  'Early morning meeting, need airport pickup',
  'South African',
  'Basic',
  true,
  ARRAY['AA123456789'],
  'Development Site',
  false,
  false,
  false,
  false,
  ARRAY[]::text[],
  '[
    {
      "id": 1,
      "type": "outbound",
      "departureLocation": "Johannesburg",
      "arrivalLocation": "Durban",
      "departureDate": "2025-10-05",
      "departureTime": "06:30",
      "arrivalDate": "2025-10-05",
      "arrivalTime": "07:45",
      "airline": "FlySafair",
      "flightNumber": "FA142",
      "frequentFlyerNumber": "",
      "class": "economy",
      "isDomestic": true,
      "notes": "Early flight for 9am meeting"
    }
  ]'::jsonb,
  true,
  '[
    {
      "id": 1,
      "type": "return",
      "departureLocation": "Durban",
      "arrivalLocation": "Johannesburg",
      "departureDate": "2025-10-06",
      "departureTime": "17:00",
      "arrivalTime": "18:15",
      "airline": "FlySafair",
      "flightNumber": "FA151",
      "frequentFlyerNumber": "",
      "class": "economy",
      "isDomestic": true,
      "notes": "Late departure after meetings"
    }
  ]'::jsonb,
  'pending',
  NOW() - INTERVAL '3 days',
  NOW() - INTERVAL '3 days'
),
-- Request 3: Approved international conference
(
  '33333333-3333-3333-3333-333333333333',
  '550e8400-e29b-41d4-a716-446655440000',
  'conference',
  'London, UK - Construction Expo',
  '2025-11-12',
  '2025-11-16',
  ARRAY['Development User'],
  'international',
  NULL,
  'flight',
  NULL,
  'Premier Inn London County Hall',
  'Visa and health documentation required',
  'South African',
  'Basic',
  true,
  ARRAY['AA123456789', 'BA987654321'],
  'Development Site',
  true,
  true,
  true,
  true,
  ARRAY[]::text[],
  '[
    {
      "id": 1,
      "type": "outbound",
      "departureLocation": "Johannesburg",
      "arrivalLocation": "London Heathrow",
      "departureDate": "2025-11-12",
      "departureTime": "20:50",
      "arrivalDate": "2025-11-13",
      "arrivalTime": "06:35",
      "airline": "British Airways",
      "flightNumber": "BA056",
      "frequentFlyerNumber": "BA987654321",
      "class": "economy",
      "isDomestic": false,
      "notes": "Overnight flight, meal preference: vegetarian"
    }
  ]'::jsonb,
  true,
  '[
    {
      "id": 1,
      "type": "return",
      "departureLocation": "London Heathrow",
      "arrivalLocation": "Johannesburg",
      "departureDate": "2025-11-16",
      "departureTime": "21:00",
      "arrivalDate": "2025-11-17",
      "arrivalTime": "10:25",
      "airline": "British Airways",
      "flightNumber": "BA055",
      "frequentFlyerNumber": "BA987654321",
      "class": "economy",
      "isDomestic": false,
      "notes": "Return flight, extra luggage allowance needed"
    }
  ]'::jsonb,
  'approved',
  NOW() - INTERVAL '15 days',
  NOW() - INTERVAL '12 days'
),
-- Request 4: Pending equipment delivery
(
  '44444444-4444-4444-4444-444444444444',
  '550e8400-e29b-41d4-a716-446655440000',
  'equipment-delivery',
  'Remote Mining Site - Northern Cape',
  '2025-08-25',
  '2025-08-27',
  ARRAY['Development User', 'Equipment Specialist'],
  'project-specific',
  NULL,
  NULL,
  'charter_flight',
  'On-site accommodation',
  'Heavy equipment transport, security clearance required',
  'South African',
  'Basic',
  true,
  ARRAY['AA123456789'],
  'Development Site',
  false,
  false,
  true,
  true,
  ARRAY['eq-002', 'eq-003'],
  '[
    {
      "id": 1,
      "type": "outbound",
      "departureLocation": "Johannesburg Lanseria",
      "arrivalLocation": "Remote Airstrip",
      "departureDate": "2025-08-25",
      "departureTime": "07:00",
      "arrivalDate": "2025-08-25",
      "arrivalTime": "09:30",
      "airline": "Charter Company",
      "flightNumber": "CHARTER001",
      "frequentFlyerNumber": "",
      "class": "economy",
      "isDomestic": true,
      "notes": "Equipment cargo flight, security escort required"
    }
  ]'::jsonb,
  true,
  '[
    {
      "id": 1,
      "type": "return",
      "departureLocation": "Remote Airstrip",
      "arrivalLocation": "Johannesburg Lanseria",
      "departureDate": "2025-08-27",
      "departureTime": "16:00",
      "arrivalDate": "2025-08-27",
      "arrivalTime": "18:30",
      "airline": "Charter Company",
      "flightNumber": "CHARTER002",
      "frequentFlyerNumber": "",
      "class": "economy",
      "isDomestic": true,
      "notes": "Return charter flight"
    }
  ]'::jsonb,
  'pending',
  NOW() - INTERVAL '5 days',
  NOW() - INTERVAL '5 days'
),
-- Request 5: Rejected training request
(
  '55555555-5555-5555-5555-555555555555',
  '550e8400-e29b-41d4-a716-446655440000',
  'training',
  'Pretoria Training Center',
  '2025-08-30',
  '2025-09-01',
  ARRAY['Development User'],
  'domestic',
  'rental_vehicle',
  NULL,
  NULL,
  'Guest House Accommodation',
  'Training course on new construction techniques',
  'South African',
  'Basic',
  true,
  ARRAY['AA123456789'],
  'Development Site',
  false,
  false,
  false,
  false,
  ARRAY[]::text[],
  '[
    {
      "id": 1,
      "type": "outbound",
      "departureLocation": "Johannesburg",
      "arrivalLocation": "Pretoria",
      "departureDate": "2025-08-30",
      "departureTime": "",
      "arrivalDate": "2025-08-30",
      "arrivalTime": "",
      "airline": "",
      "flightNumber": "",
      "frequentFlyerNumber": "",
      "class": "economy",
      "isDomestic": true,
      "notes": "Road transport preferred"
    }
  ]'::jsonb,
  false,
  '[]'::jsonb,
  'rejected',
  NOW() - INTERVAL '7 days',
  NOW() - INTERVAL '6 days'
)
ON CONFLICT (id) DO NOTHING;

-- Insert test travel templates for template management functionality  
INSERT INTO travel_templates (
  id,
  user_id,
  name,
  purpose,
  destination,
  travelers,
  transport_mode,
  domestic_transport,
  international_transport,
  project_transport,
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
  route_preferences,
  flight_segments,
  has_return_leg,
  return_segments,
  created_at,
  updated_at
) VALUES
-- Template 1: Standard Site Inspection
(
  'aaaa1111-aaaa-1111-aaaa-111111111111',
  '550e8400-e29b-41d4-a716-446655440000',
  'Standard Site Inspection Template',
  'site-inspection',
  '',
  ARRAY['Development User'],
  'domestic',
  'rental_vehicle',
  NULL,
  NULL,
  '',
  'Security escort required for site access',
  'South African',
  'Basic',
  true,
  ARRAY['AA123456789'],
  'Development Site',
  false,
  false,
  false,
  false,
  ARRAY[]::text[],
  '[
    {
      "id": 1,
      "type": "outbound",
      "departureLocation": "",
      "arrivalLocation": "",
      "departureDate": "",
      "departureTime": "08:00",
      "arrivalDate": "",
      "arrivalTime": "",
      "airline": "South African Airways",
      "flightNumber": "",
      "frequentFlyerNumber": "AA123456789",
      "class": "economy",
      "isDomestic": true,
      "notes": "Standard morning departure"
    }
  ]'::jsonb,
  true,
  '[
    {
      "id": 1,
      "type": "return",
      "departureLocation": "",
      "arrivalLocation": "",
      "departureDate": "",
      "departureTime": "18:00",
      "arrivalDate": "",
      "arrivalTime": "",
      "airline": "South African Airways",
      "flightNumber": "",
      "frequentFlyerNumber": "AA123456789",
      "class": "economy",
      "isDomestic": true,
      "notes": "Standard evening return"
    }
  ]'::jsonb,
  NOW() - INTERVAL '20 days',
  NOW() - INTERVAL '20 days'
),
-- Template 2: International Business Trip
(
  'bbbb2222-bbbb-2222-bbbb-222222222222',
  '550e8400-e29b-41d4-a716-446655440000',
  'International Business Trip Template',
  'client-meeting',
  '',
  ARRAY['Development User'],
  'international',
  NULL,
  'flight',
  NULL,
  '',
  'Visa and health documentation required',
  'South African',
  'Basic',
  true,
  ARRAY['AA123456789', 'BA987654321'],
  'Development Site',
  true,
  false,
  true,
  false,
  ARRAY[]::text[],
  '[
    {
      "id": 1,
      "type": "outbound",
      "departureLocation": "Johannesburg",
      "arrivalLocation": "",
      "departureDate": "",
      "departureTime": "20:00",
      "arrivalDate": "",
      "arrivalTime": "",
      "airline": "British Airways",
      "flightNumber": "",
      "frequentFlyerNumber": "BA987654321",
      "class": "economy",
      "isDomestic": false,
      "notes": "Overnight flight preferred, meal preference: vegetarian"
    }
  ]'::jsonb,
  true,
  '[
    {
      "id": 1,
      "type": "return",
      "departureLocation": "",
      "arrivalLocation": "Johannesburg",
      "departureDate": "",
      "departureTime": "21:00",
      "arrivalDate": "",
      "arrivalTime": "",
      "airline": "British Airways",
      "flightNumber": "",
      "frequentFlyerNumber": "BA987654321",
      "class": "economy",
      "isDomestic": false,
      "notes": "Return flight, extra luggage allowance needed"
    }
  ]'::jsonb,
  NOW() - INTERVAL '25 days',
  NOW() - INTERVAL '25 days'
)
ON CONFLICT (id) DO NOTHING;

-- Verification queries to check the data was inserted correctly
SELECT 'User Profiles Count' as table_name, COUNT(*) as count FROM user_profiles WHERE user_id = '550e8400-e29b-41d4-a716-446655440000';
SELECT 'Travel Requests Count' as table_name, COUNT(*) as count FROM travel_requests WHERE user_id = '550e8400-e29b-41d4-a716-446655440000';
SELECT 'Travel Templates Count' as table_name, COUNT(*) as count FROM travel_templates WHERE user_id = '550e8400-e29b-41d4-a716-446655440000';

-- Show sample data
SELECT 'Recent Travel Requests' as info;
SELECT id, purpose, destination, status, created_at FROM travel_requests WHERE user_id = '550e8400-e29b-41d4-a716-446655440000' ORDER BY created_at DESC LIMIT 3;

SELECT 'Available Templates' as info;  
SELECT id, name, purpose, created_at FROM travel_templates WHERE user_id = '550e8400-e29b-41d4-a716-446655440000' ORDER BY created_at DESC;

-- Success message
SELECT 'SUCCESS: Test data for travel functionality has been created successfully!' as result;
