-- FINAL RLS Fix for Contracts Post Award Table
-- Run this in Supabase SQL Editor to fix the remaining policy issue
-- This resolves the "permission denied for table users" error

-- Fix the RLS policy for contracts table
DROP POLICY IF EXISTS contracts_post_data_read_policy ON a_00435_contracts_post_data;

CREATE POLICY contracts_post_data_read_policy ON a_00435_contracts_post_data
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- Grant permissions to authenticated users
GRANT SELECT ON a_00435_contracts_post_data TO authenticated;

-- Enable RLS if not already enabled
ALTER TABLE a_00435_contracts_post_data ENABLE ROW LEVEL SECURITY;
