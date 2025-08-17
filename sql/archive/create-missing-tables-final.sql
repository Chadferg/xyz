-- Final SQL script based on actual database schema
-- Projects table already exists with: company_id, name, project_type, created_at, updated_at, id
-- Travel tables already exist: travel_requests, travel_templates, travel_airports, etc.

-- Create user_profiles table if it doesn't exist (needed for user data)
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    name TEXT,
    role TEXT DEFAULT 'User',
    project_site TEXT,
    citizenship TEXT,
    security_clearance TEXT,
    frequent_traveler BOOLEAN DEFAULT false,
    frequent_flyer_numbers TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add sample travel requests (only if the table is empty to avoid duplicates)
INSERT INTO travel_requests (
    purpose, destination, start_date, end_date, travelers, 
    transport_mode, accommodation, status
) 
SELECT 
    'site-inspection', 'Cape Town', '2025-09-01', '2025-09-03', ARRAY['John Doe'], 
    'domestic', 'Hotel Cape Grace', 'pending'
WHERE NOT EXISTS (SELECT 1 FROM travel_requests WHERE purpose = 'site-inspection' AND destination = 'Cape Town');

INSERT INTO travel_requests (
    purpose, destination, start_date, end_date, travelers, 
    transport_mode, accommodation, status
) 
SELECT 
    'client-meeting', 'Durban', '2025-09-15', '2025-09-16', ARRAY['Jane Smith'], 
    'domestic', 'Hilton Durban', 'approved'
WHERE NOT EXISTS (SELECT 1 FROM travel_requests WHERE purpose = 'client-meeting' AND destination = 'Durban');

INSERT INTO travel_requests (
    purpose, destination, start_date, end_date, travelers, 
    transport_mode, accommodation, status
) 
SELECT 
    'equipment-delivery', 'Port Elizabeth', '2025-08-25', '2025-08-27', ARRAY['Mike Johnson', 'Sarah Wilson'], 
    'domestic', 'City Lodge', 'rejected'
WHERE NOT EXISTS (SELECT 1 FROM travel_requests WHERE purpose = 'equipment-delivery' AND destination = 'Port Elizabeth');

-- Add sample travel templates (only if the table is empty)
INSERT INTO travel_templates (
    name, purpose, transport_mode, accommodation, 
    citizenship, security_clearance, frequent_traveler
) 
SELECT 
    'Standard Site Visit', 'site-inspection', 'domestic', 'Standard Business Hotel', 
    'South African', 'Basic', false
WHERE NOT EXISTS (SELECT 1 FROM travel_templates WHERE name = 'Standard Site Visit');

INSERT INTO travel_templates (
    name, purpose, transport_mode, accommodation, 
    citizenship, security_clearance, frequent_traveler
) 
SELECT 
    'International Business Trip', 'client-meeting', 'international', 'Premium Hotel', 
    'South African', 'Enhanced', true
WHERE NOT EXISTS (SELECT 1 FROM travel_templates WHERE name = 'International Business Trip');

INSERT INTO travel_templates (
    name, purpose, transport_mode, accommodation, 
    citizenship, security_clearance, frequent_traveler
) 
SELECT 
    'Equipment Transport', 'equipment-delivery', 'project-specific', 'Budget Accommodation', 
    'South African', 'Basic', false
WHERE NOT EXISTS (SELECT 1 FROM travel_templates WHERE name = 'Equipment Transport');

-- Create indexes for better performance (only if they don't exist)
CREATE INDEX IF NOT EXISTS idx_travel_requests_user_id ON travel_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_travel_requests_status ON travel_requests(status);
CREATE INDEX IF NOT EXISTS idx_travel_requests_created_at ON travel_requests(created_at);
CREATE INDEX IF NOT EXISTS idx_travel_templates_user_id ON travel_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);

-- Enable Row Level Security (these commands are idempotent)
ALTER TABLE travel_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE travel_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Drop and recreate policies to avoid conflicts
DO $$ 
BEGIN
    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Users can view own travel requests" ON travel_requests;
    DROP POLICY IF EXISTS "Users can insert own travel requests" ON travel_requests;
    DROP POLICY IF EXISTS "Users can update own travel requests" ON travel_requests;
    
    DROP POLICY IF EXISTS "Users can view own travel templates and public templates" ON travel_templates;
    DROP POLICY IF EXISTS "Users can insert own travel templates" ON travel_templates;
    DROP POLICY IF EXISTS "Users can update own travel templates" ON travel_templates;
    DROP POLICY IF EXISTS "Users can delete own travel templates" ON travel_templates;
    
    DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
    DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
    DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
    
    DROP POLICY IF EXISTS "Authenticated users can view projects" ON projects;
EXCEPTION
    WHEN others THEN
        RAISE NOTICE 'Some policies did not exist, continuing...';
END $$;

-- Create policies for travel_requests
CREATE POLICY "Users can view own travel requests" ON travel_requests
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own travel requests" ON travel_requests
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own travel requests" ON travel_requests
    FOR UPDATE USING (auth.uid() = user_id);

-- Create policies for travel_templates
CREATE POLICY "Users can view own travel templates and public templates" ON travel_templates
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert own travel templates" ON travel_templates
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own travel templates" ON travel_templates
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own travel templates" ON travel_templates
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for user_profiles
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- Projects table can be read by all authenticated users (existing table)
CREATE POLICY "Authenticated users can view projects" ON projects
    FOR SELECT USING (auth.role() = 'authenticated');
