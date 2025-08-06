-- Simple migration to convert companies table to use UUIDs
-- Run this directly in your Supabase SQL editor

-- Step 1: Create a backup table
CREATE TABLE companies_backup AS SELECT * FROM companies;

-- Step 2: Drop existing companies table
DROP TABLE companies CASCADE;

-- Step 3: Recreate companies table with UUID primary key
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    active BOOLEAN DEFAULT true
);

-- Step 4: Insert data from backup (new UUIDs will be auto-generated)
INSERT INTO companies (name, created_at, updated_at, active)
SELECT name, created_at, updated_at, active FROM companies_backup;

-- Step 5: Create indexes
CREATE INDEX idx_companies_name ON companies(name);
CREATE INDEX idx_companies_active ON companies(active);

-- Step 6: Grant permissions
GRANT ALL ON companies TO authenticated;
GRANT ALL ON companies TO anon;

-- Step 7: Clean up backup table
DROP TABLE companies_backup;

-- Step 8: Verify results
SELECT 'Migration completed. Sample companies:' as status;
SELECT id, name FROM companies LIMIT 3;
