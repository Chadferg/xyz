-- OPTIONAL: Convert user_profiles VIEW to TABLE
-- This is only needed if you want better performance and indexing capabilities
-- The travel arrangements page should work fine with the existing view

-- Step 1: Check what the current view contains
-- Run this first to see the view definition:
-- \d+ user_profiles

-- Step 2: Create a backup of the view definition
-- SELECT pg_get_viewdef('user_profiles', true);

-- Step 3: Drop the view and create a table instead
-- WARNING: This will temporarily break anything depending on user_profiles
BEGIN;

-- Check if it's a view or table and drop accordingly
DO $$ 
BEGIN
    -- Try to drop as view first
    IF EXISTS (SELECT 1 FROM information_schema.views WHERE table_name = 'user_profiles') THEN
        DROP VIEW user_profiles;
        RAISE NOTICE 'Dropped VIEW user_profiles';
    -- If it's a table, drop it
    ELSIF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles' AND table_type = 'BASE TABLE') THEN
        DROP TABLE user_profiles;
        RAISE NOTICE 'Dropped TABLE user_profiles';
    ELSE
        RAISE NOTICE 'user_profiles does not exist as view or table';
    END IF;
END $$;

-- Create the table based on your user_management data structure
-- Only include users that actually exist in auth.users table
CREATE TABLE user_profiles AS
SELECT 
    um.user_id,
    COALESCE(um.display_name, um.full_name, um.first_name || ' ' || um.last_name) as name,
    COALESCE(um.role, 'User') as role,
    um.employer as project_site,
    um.country as citizenship,
    um.security_clearance,
    false as frequent_traveler, -- Default value
    ARRAY[]::text[] as frequent_flyer_numbers, -- Default empty array
    um.created_at,
    um.updated_at
FROM user_management um
INNER JOIN auth.users au ON um.user_id = au.id
WHERE um.active = true AND um.status = 'active';

-- Add constraints and indexes
ALTER TABLE user_profiles 
ADD CONSTRAINT user_profiles_pkey PRIMARY KEY (user_id);

-- Add foreign key constraint only if you want it (optional - comment out if problematic)
-- ALTER TABLE user_profiles 
-- ADD CONSTRAINT user_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create indexes for better performance
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_user_profiles_role ON user_profiles(role);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create policy for user_profiles
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- If everything looks good, commit the transaction
COMMIT;

-- If something goes wrong, rollback instead:
-- ROLLBACK;
