-- Create timesheet_templates table
CREATE TABLE IF NOT EXISTS public.timesheet_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id),
    name TEXT NOT NULL,
    tasks JSONB, -- Array of task objects with description, project, hours, etc.
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add is_public column if it doesn't exist (for existing tables)
DO $$ 
BEGIN
    BEGIN
        ALTER TABLE public.timesheet_templates ADD COLUMN is_public BOOLEAN DEFAULT false;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'Column is_public already exists in timesheet_templates';
    END;
END $$;

-- Enable RLS
ALTER TABLE public.timesheet_templates ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own templates" ON public.timesheet_templates
    FOR SELECT USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Users can insert their own templates" ON public.timesheet_templates
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own templates" ON public.timesheet_templates
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own templates" ON public.timesheet_templates
    FOR DELETE USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_timesheet_templates_user_id ON public.timesheet_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_templates_is_public ON public.timesheet_templates(is_public);
CREATE INDEX IF NOT EXISTS idx_timesheet_templates_created_at ON public.timesheet_templates(created_at);

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_timesheet_templates_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_timesheet_templates_updated_at
    BEFORE UPDATE ON public.timesheet_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_timesheet_templates_updated_at();

-- Add sample data
INSERT INTO public.timesheet_templates (user_id, name, tasks, is_public)
VALUES 
    (NULL, 'Standard Engineering Week', '[{"description": "Engineering Design Review", "project": "Project A", "mon": 8, "tue": 8, "wed": 8, "thu": 8, "fri": 8, "sat": 0, "sun": 0}, {"description": "Documentation", "project": "Project A", "mon": 2, "tue": 2, "wed": 2, "thu": 2, "fri": 2, "sat": 0, "sun": 0}]'::jsonb, true),
    (NULL, 'Construction Site Week', '[{"description": "Site Supervision", "project": "Construction Project", "mon": 10, "tue": 10, "wed": 10, "thu": 10, "fri": 10, "sat": 0, "sun": 0}, {"description": "Safety Inspections", "project": "Construction Project", "mon": 2, "tue": 2, "wed": 2, "thu": 2, "fri": 2, "sat": 0, "sun": 0}]'::jsonb, true)
ON CONFLICT DO NOTHING;
