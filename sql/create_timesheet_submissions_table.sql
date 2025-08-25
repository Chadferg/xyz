-- Create timesheet submissions table for approval workflow
CREATE TABLE IF NOT EXISTS timesheet_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    week_key VARCHAR(20) NOT NULL, -- Format: YYYY-WXX (e.g., 2025-W34)
    week_start_date DATE NOT NULL,
    week_end_date DATE NOT NULL,
    tasks JSONB NOT NULL, -- Array of task objects with description, project, hours, etc.
    total_hours DECIMAL(5,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'draft', -- draft, submitted, approved, rejected
    submitted_at TIMESTAMP WITH TIME ZONE,
    approved_at TIMESTAMP WITH TIME ZONE,
    rejected_at TIMESTAMP WITH TIME ZONE,
    approver_id UUID REFERENCES auth.users(id),
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_timesheet_submissions_user_id ON timesheet_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_submissions_week_key ON timesheet_submissions(week_key);
CREATE INDEX IF NOT EXISTS idx_timesheet_submissions_status ON timesheet_submissions(status);
CREATE INDEX IF NOT EXISTS idx_timesheet_submissions_created_at ON timesheet_submissions(created_at);

-- Enable RLS
ALTER TABLE timesheet_submissions ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own timesheet submissions" ON timesheet_submissions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own timesheet submissions" ON timesheet_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own timesheet submissions" ON timesheet_submissions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own timesheet submissions" ON timesheet_submissions
    FOR DELETE USING (auth.uid() = user_id);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_timesheet_submissions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_timesheet_submissions_updated_at
    BEFORE UPDATE ON timesheet_submissions
    FOR EACH ROW
    EXECUTE FUNCTION update_timesheet_submissions_updated_at();

-- Add comments for documentation
COMMENT ON TABLE timesheet_submissions IS 'Timesheet submissions for approval workflow';
COMMENT ON COLUMN timesheet_submissions.id IS 'Unique identifier for the submission';
COMMENT ON COLUMN timesheet_submissions.user_id IS 'Reference to the user who submitted';
COMMENT ON COLUMN timesheet_submissions.week_key IS 'Week identifier in YYYY-WXX format';
COMMENT ON COLUMN timesheet_submissions.week_start_date IS 'Start date of the week';
COMMENT ON COLUMN timesheet_submissions.week_end_date IS 'End date of the week';
COMMENT ON COLUMN timesheet_submissions.tasks IS 'JSON array of tasks for the week';
COMMENT ON COLUMN timesheet_submissions.total_hours IS 'Total hours for the week';
COMMENT ON COLUMN timesheet_submissions.status IS 'Current status: draft, submitted, approved, rejected';
COMMENT ON COLUMN timesheet_submissions.submitted_at IS 'When the timesheet was submitted';
COMMENT ON COLUMN timesheet_submissions.approved_at IS 'When the timesheet was approved';
COMMENT ON COLUMN timesheet_submissions.rejected_at IS 'When the timesheet was rejected';
COMMENT ON COLUMN timesheet_submissions.approver_id IS 'Reference to the approver';
COMMENT ON COLUMN timesheet_submissions.rejection_reason IS 'Reason for rejection if rejected';
