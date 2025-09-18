-- Create form_completions table for Form Completion Tracker
-- Runs in sequence after other schema files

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
    assigned_to UUID, -- References user_management.id
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_date TIMESTAMP WITH TIME ZONE,

    -- Metadata
    created_by UUID, -- References user_management.id
    updated_by UUID,

    -- Additional fields
    reference_number VARCHAR(100),
    tags TEXT[] DEFAULT '{}',
    form_data JSONB DEFAULT '{}', -- Store form field values as JSON

    -- Soft delete
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP WITH TIME ZONE,

    -- Comments/notes
    comments TEXT,

    -- Custom fields for extensibility
    custom_fields JSONB DEFAULT '{}'
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_form_completions_status ON form_completions (status);
CREATE INDEX IF NOT EXISTS idx_form_completions_priority ON form_completions (priority);
CREATE INDEX IF NOT EXISTS idx_form_completions_assigned_to ON form_completions (assigned_to);
CREATE INDEX IF NOT EXISTS idx_form_completions_created_at ON form_completions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_form_completions_project_id ON form_completions (project_id);
CREATE INDEX IF NOT EXISTS idx_form_completions_template_type ON form_completions (template_type);

-- Add trigger for updated_at timestamp
CREATE OR REPLACE FUNCTION update_form_completions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_form_completions_updated_at
    BEFORE UPDATE ON form_completions
    FOR EACH ROW
    EXECUTE FUNCTION update_form_completions_updated_at();

-- Enable Row Level Security (RLS)
ALTER TABLE form_completions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own form completions" ON form_completions
    FOR SELECT USING (
        assigned_to = auth.uid() OR
        created_by = auth.uid() OR
        auth.jwt() ->> 'role' = 'admin'
    );

CREATE POLICY "Users can create form completions" ON form_completions
    FOR INSERT WITH CHECK (
        created_by = auth.uid() OR
        auth.jwt() ->> 'role' = 'admin'
    );

CREATE POLICY "Users can update their assigned form completions" ON form_completions
    FOR UPDATE USING (
        assigned_to = auth.uid() OR
        created_by = auth.uid() OR
        auth.jwt() ->> 'role' = 'admin'
    );

CREATE POLICY "Users can delete their own form completions" ON form_completions
    FOR DELETE USING (
        created_by = auth.uid() OR
        auth.jwt() ->> 'role' = 'admin'
    );

-- Comments for documentation
COMMENT ON TABLE form_completions IS 'Table for storing form completion records and tracking their lifecycle';
COMMENT ON COLUMN form_completions.title IS 'Human-readable form title';
COMMENT ON COLUMN form_completions.template_type IS 'Type of form template (completion, assessment, inspection)';
COMMENT ON COLUMN form_completions.status IS 'Current status of the form (pending, in_progress, completed, rejected)';
COMMENT ON COLUMN form_completions.priority IS 'Priority level (urgent, high, normal, low)';
COMMENT ON COLUMN form_completions.form_data IS 'JSON storage for form field values and answers';
