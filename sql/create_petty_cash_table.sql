-- Create petty cash table for reimbursement workflow
CREATE TABLE IF NOT EXISTS petty_cash (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID, -- Optional project association
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    category VARCHAR(50) NOT NULL, -- office-supplies, travel, meals, transport, miscellaneous
    description TEXT NOT NULL,
    receipt_url TEXT, -- URL to stored receipt file
    receipt_filename VARCHAR(255), -- Original filename of receipt
    status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_at TIMESTAMP WITH TIME ZONE,
    rejected_at TIMESTAMP WITH TIME ZONE,
    approver_id UUID REFERENCES auth.users(id),
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_petty_cash_user_id ON petty_cash(user_id);
CREATE INDEX IF NOT EXISTS idx_petty_cash_project_id ON petty_cash(project_id);
CREATE INDEX IF NOT EXISTS idx_petty_cash_status ON petty_cash(status);
CREATE INDEX IF NOT EXISTS idx_petty_cash_date ON petty_cash(date);
CREATE INDEX IF NOT EXISTS idx_petty_cash_created_at ON petty_cash(created_at);

-- Enable RLS
ALTER TABLE petty_cash ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own petty cash requests" ON petty_cash
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own petty cash requests" ON petty_cash
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own petty cash requests" ON petty_cash
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own petty cash requests" ON petty_cash
    FOR DELETE USING (auth.uid() = user_id);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_petty_cash_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_petty_cash_updated_at
    BEFORE UPDATE ON petty_cash
    FOR EACH ROW
    EXECUTE FUNCTION update_petty_cash_updated_at();

-- Add comments for documentation
COMMENT ON TABLE petty_cash IS 'Petty cash reimbursement requests';
COMMENT ON COLUMN petty_cash.id IS 'Unique identifier for the request';
COMMENT ON COLUMN petty_cash.project_id IS 'Optional project association';
COMMENT ON COLUMN petty_cash.user_id IS 'Reference to the user who submitted';
COMMENT ON COLUMN petty_cash.date IS 'Date of the expense';
COMMENT ON COLUMN petty_cash.amount IS 'Amount of the expense';
COMMENT ON COLUMN petty_cash.category IS 'Category of expense: office-supplies, travel, meals, transport, miscellaneous';
COMMENT ON COLUMN petty_cash.description IS 'Description of the expense';
COMMENT ON COLUMN petty_cash.receipt_url IS 'URL to stored receipt file';
COMMENT ON COLUMN petty_cash.receipt_filename IS 'Original filename of receipt';
COMMENT ON COLUMN petty_cash.status IS 'Current status: pending, approved, rejected';
COMMENT ON COLUMN petty_cash.submitted_at IS 'When the request was submitted';
COMMENT ON COLUMN petty_cash.approved_at IS 'When the request was approved';
COMMENT ON COLUMN petty_cash.rejected_at IS 'When the request was rejected';
COMMENT ON COLUMN petty_cash.approver_id IS 'Reference to the approver';
COMMENT ON COLUMN petty_cash.rejection_reason IS 'Reason for rejection if rejected';
