-- Create travel_requests table
CREATE TABLE IF NOT EXISTS travel_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL,
    destination TEXT,
    start_date DATE,
    end_date DATE,
    travelers TEXT[] DEFAULT '{}',
    transport_mode TEXT DEFAULT 'domestic',
    domestic_transport TEXT,
    international_transport TEXT,
    project_transport TEXT,
    accommodation TEXT,
    special_requirements TEXT,
    citizenship TEXT,
    security_clearance TEXT,
    frequent_traveler BOOLEAN DEFAULT false,
    frequent_flyer_numbers TEXT[] DEFAULT '{}',
    project_site TEXT,
    project_id UUID,
    visa_required BOOLEAN DEFAULT false,
    visa_check_completed BOOLEAN DEFAULT false,
    health_check_required BOOLEAN DEFAULT false,
    health_check_passed BOOLEAN DEFAULT false,
    route_preferences JSONB DEFAULT '[]',
    flight_segments JSONB DEFAULT '[]',
    has_return_leg BOOLEAN DEFAULT false,
    return_segments JSONB DEFAULT '[]',
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create travel_templates table
CREATE TABLE IF NOT EXISTS travel_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    purpose TEXT,
    destination TEXT,
    travelers TEXT[] DEFAULT '{}',
    transport_mode TEXT DEFAULT 'domestic',
    domestic_transport TEXT,
    international_transport TEXT,
    project_transport TEXT,
    accommodation TEXT,
    special_requirements TEXT,
    citizenship TEXT,
    security_clearance TEXT,
    frequent_traveler BOOLEAN DEFAULT false,
    frequent_flyer_numbers TEXT[] DEFAULT '{}',
    project_site TEXT,
    visa_required BOOLEAN DEFAULT false,
    visa_check_completed BOOLEAN DEFAULT false,
    health_check_required BOOLEAN DEFAULT false,
    health_check_passed BOOLEAN DEFAULT false,
    departure_location TEXT,
    arrival_location TEXT,
    route_preferences JSONB DEFAULT '[]',
    flight_segments JSONB DEFAULT '[]',
    has_return_leg BOOLEAN DEFAULT false,
    return_segments JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Fix existing projects table or create it with proper UUID generation
DO $$ 
BEGIN
    -- Check if projects table exists
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'projects') THEN
        -- Table exists, ensure it has proper UUID default
        BEGIN
            ALTER TABLE projects ALTER COLUMN id SET DEFAULT gen_random_uuid();
        EXCEPTION
            WHEN others THEN
                -- If it fails, the column might already have the default or be incompatible
                RAISE NOTICE 'Could not set UUID default on existing projects table: %', SQLERRM;
        END;
    ELSE
        -- Create the table from scratch
        CREATE TABLE projects (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            name TEXT NOT NULL,
            project_type TEXT,
            description TEXT,
            status TEXT DEFAULT 'active',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
    END IF;
END $$;

-- Create user_profiles table if not exists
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

-- Add sample projects with explicit UUID generation to avoid conflicts
INSERT INTO projects (id, name, project_type) VALUES
(gen_random_uuid(), 'Construction Site Alpha', 'construction'),
(gen_random_uuid(), 'Mining Operation Beta', 'mining'),
(gen_random_uuid(), 'Infrastructure Project Gamma', 'infrastructure'),
(gen_random_uuid(), 'Energy Plant Delta', 'energy')
ON CONFLICT (id) DO NOTHING;

-- Add some sample travel requests for development/testing (only if in development)
INSERT INTO travel_requests (
    purpose, destination, start_date, end_date, travelers, 
    transport_mode, accommodation, status
) VALUES
('site-inspection', 'Cape Town', '2025-09-01', '2025-09-03', ARRAY['John Doe'], 'domestic', 'Hotel Cape Grace', 'pending'),
('client-meeting', 'Durban', '2025-09-15', '2025-09-16', ARRAY['Jane Smith'], 'domestic', 'Hilton Durban', 'approved'),
('equipment-delivery', 'Port Elizabeth', '2025-08-25', '2025-08-27', ARRAY['Mike Johnson', 'Sarah Wilson'], 'domestic', 'City Lodge', 'rejected')
ON CONFLICT (id) DO NOTHING;

-- Add some sample travel templates for development/testing
INSERT INTO travel_templates (
    name, purpose, transport_mode, accommodation, 
    citizenship, security_clearance, frequent_traveler
) VALUES
('Standard Site Visit', 'site-inspection', 'domestic', 'Standard Business Hotel', 'South African', 'Basic', false),
('International Business Trip', 'client-meeting', 'international', 'Premium Hotel', 'South African', 'Enhanced', true),
('Equipment Transport', 'equipment-delivery', 'project-specific', 'Budget Accommodation', 'South African', 'Basic', false)
ON CONFLICT (id) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_travel_requests_user_id ON travel_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_travel_requests_status ON travel_requests(status);
CREATE INDEX IF NOT EXISTS idx_travel_requests_created_at ON travel_requests(created_at);
CREATE INDEX IF NOT EXISTS idx_travel_templates_user_id ON travel_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);

-- Enable Row Level Security
ALTER TABLE travel_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE travel_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DO $$ 
BEGIN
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

-- Projects table can be read by all authenticated users
CREATE POLICY "Authenticated users can view projects" ON projects
    FOR SELECT USING (auth.role() = 'authenticated');
