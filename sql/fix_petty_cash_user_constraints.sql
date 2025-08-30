-- Fix Petty Cash Foreign Key Constraints
-- This script fixes foreign key constraint issues where petty_cash table
-- references a non-existent "users" table instead of "user_management"

-- =====================================================
-- DROP INCORRECT FOREIGN KEY CONSTRAINTS
-- =====================================================

-- Drop existing foreign key constraints that might be pointing to wrong table
DO $$
BEGIN
    -- Drop user_id constraint if it exists and points to wrong table
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
        JOIN information_schema.referential_constraints rc ON tc.constraint_name = rc.constraint_name
        JOIN information_schema.table_constraints tc2 ON rc.unique_constraint_name = tc2.constraint_name
        WHERE tc.table_name = 'petty_cash' 
        AND kcu.column_name = 'user_id'
        AND tc2.table_name = 'users'
    ) THEN
        ALTER TABLE petty_cash DROP CONSTRAINT petty_cash_user_id_fkey;
        RAISE NOTICE 'Dropped incorrect petty_cash_user_id_fkey constraint pointing to users table';
    END IF;

    -- Drop approver_id constraint if it exists and points to wrong table
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
        JOIN information_schema.referential_constraints rc ON tc.constraint_name = rc.constraint_name
        JOIN information_schema.table_constraints tc2 ON rc.unique_constraint_name = tc2.constraint_name
        WHERE tc.table_name = 'petty_cash' 
        AND kcu.column_name = 'approver_id'
        AND tc2.table_name = 'users'
    ) THEN
        ALTER TABLE petty_cash DROP CONSTRAINT petty_cash_approver_id_fkey;
        RAISE NOTICE 'Dropped incorrect petty_cash_approver_id_fkey constraint pointing to users table';
    END IF;
EXCEPTION
    WHEN others THEN
        RAISE NOTICE 'Could not drop some constraints: %', SQLERRM;
END $$;

-- =====================================================
-- CREATE CORRECT FOREIGN KEY CONSTRAINTS
-- =====================================================

-- Add correct foreign key constraint for user_id pointing to user_management
DO $$
BEGIN
    -- Only add if it doesn't already exist with correct reference
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
        JOIN information_schema.referential_constraints rc ON tc.constraint_name = rc.constraint_name
        JOIN information_schema.table_constraints tc2 ON rc.unique_constraint_name = tc2.constraint_name
        WHERE tc.table_name = 'petty_cash' 
        AND kcu.column_name = 'user_id'
        AND tc2.table_name = 'user_management'
    ) THEN
        ALTER TABLE petty_cash 
        ADD CONSTRAINT petty_cash_user_id_fkey 
        FOREIGN KEY (user_id) REFERENCES user_management(user_id);
        RAISE NOTICE 'Added correct petty_cash_user_id_fkey constraint pointing to user_management table';
    ELSE
        RAISE NOTICE 'Correct petty_cash_user_id_fkey constraint already exists';
    END IF;
EXCEPTION
    WHEN others THEN
        RAISE NOTICE 'Could not add user_id foreign key constraint: %', SQLERRM;
END $$;

-- Add correct foreign key constraint for approver_id pointing to user_management
DO $$
BEGIN
    -- Only add if it doesn't already exist with correct reference
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
        JOIN information_schema.referential_constraints rc ON tc.constraint_name = rc.constraint_name
        JOIN information_schema.table_constraints tc2 ON rc.unique_constraint_name = tc2.constraint_name
        WHERE tc.table_name = 'petty_cash' 
        AND kcu.column_name = 'approver_id'
        AND tc2.table_name = 'user_management'
    ) THEN
        ALTER TABLE petty_cash 
        ADD CONSTRAINT petty_cash_approver_id_fkey 
        FOREIGN KEY (approver_id) REFERENCES user_management(user_id);
        RAISE NOTICE 'Added correct petty_cash_approver_id_fkey constraint pointing to user_management table';
    ELSE
        RAISE NOTICE 'Correct petty_cash_approver_id_fkey constraint already exists';
    END IF;
EXCEPTION
    WHEN others THEN
        RAISE NOTICE 'Could not add approver_id foreign key constraint: %', SQLERRM;
END $$;

-- =====================================================
-- VERIFICATION
-- =====================================================

-- Verify the foreign key constraints are correctly set
SELECT 
    tc.constraint_name,
    kcu.column_name,
    tc2.table_name as referenced_table,
    kcu2.column_name as referenced_column
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.referential_constraints rc ON tc.constraint_name = rc.constraint_name
JOIN information_schema.table_constraints tc2 ON rc.unique_constraint_name = tc2.constraint_name
JOIN information_schema.key_column_usage kcu2 ON tc2.constraint_name = kcu2.constraint_name
WHERE tc.table_name = 'petty_cash' 
AND tc.constraint_type = 'FOREIGN KEY'
AND kcu.column_name IN ('user_id', 'approver_id')
ORDER BY kcu.column_name;
