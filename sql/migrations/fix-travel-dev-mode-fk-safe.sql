-- Fix Travel Arrangements Dev Mode Issues (Foreign Key Safe Version)
-- This script handles the foreign key constraint issue

-- First, let's check if there's a users table and what it looks like
-- Option 1: Try to add the mock user to the users table if it exists
DO $$
BEGIN
    -- Check if users table exists and try to insert the mock user
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users' AND table_schema = 'public') THEN
        -- Try to insert into users table
        INSERT INTO users (id, email, created_at, updated_at) VALUES (
            '550e8400-e29b-41d4-a716-446655440000',
            'dev@example.com',
            NOW(),
            NOW()
        ) ON CONFLICT (id) DO NOTHING;
        
        RAISE NOTICE 'Added mock user to users table';
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Could not add to users table: %', SQLERRM;
END $$;

-- Add the mock user to user_profiles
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

-- Alternative approach: Temporarily disable foreign key checks for dev data
-- Option 1: Update existing data to link to mock user (only if mock user exists in users table)
DO $$
BEGIN
    -- Check if the mock user exists in users table before updating
    IF EXISTS (SELECT 1 FROM users WHERE id = '550e8400-e29b-41d4-a716-446655440000') THEN
        -- Update existing travel_requests to link to the mock user
        UPDATE travel_requests 
        SET user_id = '550e8400-e29b-41d4-a716-446655440000'
        WHERE user_id IS NULL;
        
        -- Update existing travel_templates to link to the mock user  
        UPDATE travel_templates 
        SET user_id = '550e8400-e29b-41d4-a716-446655440000'
        WHERE user_id IS NULL;
        
        RAISE NOTICE 'Successfully linked travel data to mock user';
    ELSE
        RAISE NOTICE 'Mock user not found in users table, keeping user_id as NULL for dev mode';
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Error updating travel data: %', SQLERRM;
END $$;

-- Verify the changes
SELECT 'Mock User in user_profiles' as check_type, COUNT(*) as count
FROM user_profiles 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000';

-- Check if mock user exists in users table
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users' AND table_schema = 'public') THEN
        PERFORM (SELECT COUNT(*) FROM users WHERE id = '550e8400-e29b-41d4-a716-446655440000');
        RAISE NOTICE 'Mock user exists in users table';
    ELSE
        RAISE NOTICE 'No users table found';
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Could not check users table: %', SQLERRM;
END $$;

-- Show current data state
SELECT 'Travel Requests with mock user' as info, COUNT(*) as count
FROM travel_requests 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000';

SELECT 'Travel Requests with NULL user' as info, COUNT(*) as count
FROM travel_requests 
WHERE user_id IS NULL;

SELECT 'Travel Templates with mock user' as info, COUNT(*) as count
FROM travel_templates 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000';

SELECT 'Travel Templates with NULL user' as info, COUNT(*) as count
FROM travel_templates 
WHERE user_id IS NULL;
