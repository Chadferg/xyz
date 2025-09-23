-- If you want automated SQL execution in the future, create this function:

CREATE OR REPLACE FUNCTION public.exec_sql(sql_statement text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    result jsonb := '{"status": "error"}';
BEGIN
    -- Safe SQL execution logic here
END;
$$;

-- Then run: node scripts/setup-form-completions-data.js
-- 🚀 CREATE form_completions TABLE - Run This on YOUR Device

CREATE TABLE IF NOT EXISTS form_completions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    template_type VARCHAR(100) DEFAULT 'completion',
    status VARCHAR(50) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'in_progress', 'completed', 'rejected')),
    priority VARCHAR(20) DEFAULT 'normal'
        CHECK (priority IN ('urgent', 'high', 'normal', 'low')),

    -- Optional project reference
    project_id UUID,
    project_name VARCHAR(255),

    -- Assignment and dates
    assigned_to UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_date TIMESTAMP WITH TIME ZONE,

    -- Metadata
    created_by UUID,
    updated_by UUID,

    -- Additional fields
    reference_number VARCHAR(100),
    tags TEXT[] DEFAULT '{}',
    form_data JSONB DEFAULT '{}',
    comments TEXT
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_form_completions_status ON form_completions (status);
CREATE INDEX IF NOT EXISTS idx_form_completions_priority ON form_completions (priority);
CREATE INDEX IF NOT EXISTS idx_form_completions_created_at ON form_completions (created_at DESC);

-- Enable security
ALTER TABLE form_completions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view form completions" ON form_completions FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert form completions" ON form_completions FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated users can update form completions" ON form_completions FOR UPDATE USING (true);

-- Insert 3 sample records to test
INSERT INTO form_completions (
    title, description, template_type, status, priority,
    project_name, reference_number, form_data
) VALUES
('Monthly Safety Inspection - Floor 1', 'Fire extinguishers and safety checklist', 'inspection', 'pending', 'urgent', 'Office Complex Alpha', 'SI-001', '{"checklist": ["extinguishers", "exits"]}'),
('PPE Equipment Inventory', 'Monthly PPE inventory validation', 'assessment', 'in_progress', 'high', 'Industrial Park Gamma', 'PPE-002', '{"equipment": ["helmets", "gloves"]}'),
('First Aid Training', 'Emergency response training session', 'training', 'completed', 'normal', 'Residential Tower Beta', 'FAT-003', '{"hours": 16}');

-- Verify creation
SELECT COUNT(*) as forms_count FROM form_completions;
