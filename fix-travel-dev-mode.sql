-- Fix Travel Arrangements Dev Mode Issues
-- This script adds the mock user and links existing travel data to it

-- 1. Add the mock user that the React component expects in dev mode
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
  ARRAY['AA123456789', 'SA987654321'],
  NOW(),
  NOW()
) 
ON CONFLICT (user_id) 
DO UPDATE SET
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  project_site = EXCLUDED.project_site,
  citizenship = EXCLUDED.citizenship,
  security_clearance = EXCLUDED.security_clearance,
  frequent_traveler = EXCLUDED.frequent_traveler,
  frequent_flyer_numbers = EXCLUDED.frequent_flyer_numbers,
  updated_at = NOW();

-- 2. Update existing travel_requests to link to the mock user (for dev mode testing)
UPDATE travel_requests 
SET user_id = '550e8400-e29b-41d4-a716-446655440000'
WHERE user_id IS NULL;

-- 3. Update existing travel_templates to link to the mock user (for dev mode testing)
UPDATE travel_templates 
SET user_id = '550e8400-e29b-41d4-a716-446655440000'
WHERE user_id IS NULL;

-- 4. Verify the changes
SELECT 'User Profile Created' as action, name, user_id 
FROM user_profiles 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000';

SELECT 'Travel Requests Linked' as action, COUNT(*) as count, user_id
FROM travel_requests 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
GROUP BY user_id;

SELECT 'Travel Templates Linked' as action, COUNT(*) as count, user_id
FROM travel_templates 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
GROUP BY user_id;

-- 5. Show sample data that should now be accessible in dev mode
SELECT 'Sample Travel Request' as info, id, purpose, destination, status
FROM travel_requests 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
LIMIT 2;

SELECT 'Sample Travel Template' as info, id, name, purpose
FROM travel_templates 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
LIMIT 2;
