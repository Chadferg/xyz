-- Create travel_templates table
CREATE TABLE IF NOT EXISTS public.travel_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id),
    name TEXT NOT NULL,
    purpose TEXT,
    destination TEXT,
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.travel_templates ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own templates" ON public.travel_templates
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own templates" ON public.travel_templates
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own templates" ON public.travel_templates
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own templates" ON public.travel_templates
    FOR DELETE USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_travel_templates_user_id ON public.travel_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_travel_templates_created_at ON public.travel_templates(created_at);

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_travel_templates_updated_at
    BEFORE UPDATE ON public.travel_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
