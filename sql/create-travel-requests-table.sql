-- Create travel_requests table
CREATE TABLE IF NOT EXISTS public.travel_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id),
    name TEXT,
    purpose TEXT,
    destination TEXT,
    start_date DATE,
    end_date DATE,
    travelers TEXT[],
    transport_mode TEXT,
    domestic_transport TEXT,
    international_transport TEXT,
    project_transport TEXT,
    accommodation TEXT,
    special_requirements TEXT,
    citizenship TEXT,
    security_clearance TEXT,
    frequent_traveler BOOLEAN DEFAULT false,
    frequent_flyer_numbers TEXT[],
    project_site TEXT,
    visa_required BOOLEAN DEFAULT false,
    visa_check_completed BOOLEAN DEFAULT false,
    health_check_required BOOLEAN DEFAULT false,
    health_check_passed BOOLEAN DEFAULT false,
    departure_location TEXT,
    arrival_location TEXT,
    route_preferences TEXT[],
    flight_segments JSONB,
    has_return_leg BOOLEAN DEFAULT false,
    return_segments JSONB,
    status TEXT DEFAULT 'pending',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.travel_requests ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own travel requests" ON public.travel_requests
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own travel requests" ON public.travel_requests
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own travel requests" ON public.travel_requests
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own travel requests" ON public.travel_requests
    FOR DELETE USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_travel_requests_user_id ON public.travel_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_travel_requests_status ON public.travel_requests(status);
CREATE INDEX IF NOT EXISTS idx_travel_requests_dates ON public.travel_requests(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_travel_requests_created_at ON public.travel_requests(created_at);

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_travel_requests_updated_at
    BEFORE UPDATE ON public.travel_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
