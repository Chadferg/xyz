-- =====================================================
-- FIX PETTY CASH FOREIGN KEY CONSTRAINTS
-- This script drops and recreates the petty_cash table with correct constraints
-- =====================================================

-- First check if the table exists and what constraints it has
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'petty_cash') THEN
        RAISE NOTICE 'petty_cash table exists - checking constraints...';
        
        -- Show current foreign key constraints
        PERFORM 1 FROM information_schema.table_constraints 
        WHERE table_name = 'petty_cash' 
        AND constraint_type = 'FOREIGN KEY'
        AND constraint_name LIKE '%user_id%';
        
        IF FOUND THEN
            RAISE NOTICE 'Found foreign key constraints - table needs to be recreated';
        ELSE
            RAISE NOTICE 'No user_id foreign key constraints found';
        END IF;
    ELSE
        RAISE NOTICE 'petty_cash table does not exist';
    END IF;
END $$;

-- =====================================================
-- STEP 1: DROP EXISTING TABLE AND CONSTRAINTS
-- =====================================================



-- Drop the table and all dependent objects
DROP TABLE IF EXISTS petty_cash CASCADE;

-- Drop any remaining functions that might reference the old table
DROP FUNCTION IF EXISTS update_petty_cash_timestamp() CASCADE;
DROP FUNCTION IF EXISTS set_petty_cash_approval_timestamp() CASCADE;


-- =====================================================
-- STEP 2: RECREATE TABLE WITH CORRECT CONSTRAINTS
-- =====================================================


CREATE TABLE petty_cash (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    project_id TEXT,
    user_id UUID REFERENCES user_management(user_id),
    date DATE NOT NULL,
    amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    category VARCHAR(50) NOT NULL CHECK (category IN ('office-supplies', 'travel', 'meals', 'transport', 'miscellaneous')),
    description TEXT NOT NULL,
    receipt_url TEXT,
    receipt_filename VARCHAR(255),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_at TIMESTAMP WITH TIME ZONE,
    rejected_at TIMESTAMP WITH TIME ZONE,
    approver_id UUID REFERENCES user_management(user_id),
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    project_name VARCHAR(255),
    user_name VARCHAR(255),
    
    -- Constraints
    CONSTRAINT valid_approval_state CHECK (
        (status = 'approved' AND approved_at IS NOT NULL AND approver_id IS NOT NULL) OR
        (status = 'rejected' AND rejected_at IS NOT NULL AND approver_id IS NOT NULL AND rejection_reason IS NOT NULL) OR
        (status = 'pending' AND approved_at IS NULL AND rejected_at IS NULL)
    )
);

-- =====================================================
-- STEP 3: CREATE INDEXES
-- =====================================================



CREATE INDEX IF NOT EXISTS idx_petty_cash_user_id ON petty_cash(user_id);
CREATE INDEX IF NOT EXISTS idx_petty_cash_status ON petty_cash(status);
CREATE INDEX IF NOT EXISTS idx_petty_cash_date ON petty_cash(date DESC);
CREATE INDEX IF NOT EXISTS idx_petty_cash_category ON petty_cash(category);
CREATE INDEX IF NOT EXISTS idx_petty_cash_project_id ON petty_cash(project_id);
CREATE INDEX IF NOT EXISTS idx_petty_cash_approver ON petty_cash(approver_id);
CREATE INDEX IF NOT EXISTS idx_petty_cash_submitted_at ON petty_cash(submitted_at DESC);

-- =====================================================
-- STEP 4: CREATE FUNCTIONS AND TRIGGERS
-- =====================================================



-- Update timestamp trigger
CREATE OR REPLACE FUNCTION update_petty_cash_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Automatic approval timestamp trigger
CREATE OR REPLACE FUNCTION set_petty_cash_approval_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    -- Set approved_at when status changes to approved
    IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
        NEW.approved_at = NOW();
        NEW.rejected_at = NULL;
    END IF;
    
    -- Set rejected_at when status changes to rejected
    IF NEW.status = 'rejected' AND OLD.status != 'rejected' THEN
        NEW.rejected_at = NOW();
        NEW.approved_at = NULL;
    END IF;
    
    -- Clear timestamps when status changes to pending
    IF NEW.status = 'pending' THEN
        NEW.approved_at = NULL;
        NEW.rejected_at = NULL;
        NEW.rejection_reason = NULL;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;



CREATE TRIGGER trigger_update_petty_cash_timestamp
    BEFORE UPDATE ON petty_cash
    FOR EACH ROW
    EXECUTE FUNCTION update_petty_cash_timestamp();

CREATE TRIGGER trigger_set_petty_cash_approval_timestamp
    BEFORE UPDATE ON petty_cash
    FOR EACH ROW
    EXECUTE FUNCTION set_petty_cash_approval_timestamp();

-- =====================================================
-- STEP 5: ENABLE ROW LEVEL SECURITY
-- =====================================================

\echo 'Setting up Row Level Security...'
-- Enable RLS
ALTER TABLE petty_cash ENABLE ROW LEVEL SECURITY;

-- Users can view their own requests
CREATE POLICY "users_can_view_own_requests" ON petty_cash
    FOR SELECT USING (auth.uid() = user_id);

-- Users can create their own requests
CREATE POLICY "users_can_create_requests" ON petty_cash
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending requests
CREATE POLICY "users_can_update_own_pending_requests" ON petty_cash
    FOR UPDATE USING (
        auth.uid() = user_id AND 
        status = 'pending'
    );

-- Approvers can view all requests (managers/admins)
CREATE POLICY "approvers_can_view_all_requests" ON petty_cash
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_management um 
            WHERE um.user_id = auth.uid() 
            AND (um.role IN ('admin', 'manager', 'finance_admin', 'approver'))
        )
    );

-- Approvers can update request status
CREATE POLICY "approvers_can_update_status" ON petty_cash
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM user_management um 
            WHERE um.user_id = auth.uid() 
            AND (um.role IN ('admin', 'manager', 'finance_admin', 'approver'))
        )
    );

-- =====================================================
-- STEP 6: ADD COMMENTS
-- =====================================================

COMMENT ON TABLE petty_cash IS 'Petty cash reimbursement requests with approval workflow';
COMMENT ON COLUMN petty_cash.id IS 'Unique identifier for petty cash request';
COMMENT ON COLUMN petty_cash.project_id IS 'Associated project identifier';
COMMENT ON COLUMN petty_cash.user_id IS 'User who submitted the request';
COMMENT ON COLUMN petty_cash.date IS 'Date when the expense occurred';
COMMENT ON COLUMN petty_cash.amount IS 'Amount in local currency (ZAR)';
COMMENT ON COLUMN petty_cash.category IS 'Expense category for reporting';
COMMENT ON COLUMN petty_cash.description IS 'Detailed description of the expense';
COMMENT ON COLUMN petty_cash.receipt_url IS 'URL to uploaded receipt document';
COMMENT ON COLUMN petty_cash.status IS 'Current approval status of the request';
COMMENT ON COLUMN petty_cash.rejection_reason IS 'Reason provided when request is rejected';

-- =====================================================
-- STEP 7: VERIFY THE FIX
-- =====================================================


-- Check that the table exists
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_name = 'petty_cash';

-- Verify foreign key constraints point to correct table
SELECT 
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
    AND tc.table_name = 'petty_cash'
ORDER BY tc.constraint_name;



-- =====================================================
-- INSTRUCTIONS
-- =====================================================

/*
NEXT STEPS:

1. Run this script first: 
   psql -d your_database -f sql/fix_petty_cash_constraints.sql

2. Ensure test users exist:
   psql -d your_database -f sql/populate_user_management_test_data.sql

3. Then populate petty cash test data:
   psql -d your_database -f sql/populate_petty_cash_test_data.sql

The foreign key error should be resolved after running these scripts in order.
*/
