-- Step 1: First, let's check if the companies table exists and its current structure
-- This migration will convert the companies table from integer IDs to UUIDs

-- Step 2: Create a backup of existing data
CREATE TEMP TABLE companies_backup AS SELECT * FROM companies;

-- Step 3: Drop the existing companies table (this will cascade to dependent tables)
DROP TABLE IF EXISTS companies CASCADE;

-- Step 4: Recreate the companies table with UUID primary key
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    active BOOLEAN DEFAULT true
);

-- Step 5: Insert the backed up data (new UUIDs will be generated)
INSERT INTO companies (name, created_at, updated_at, active)
SELECT name, created_at, updated_at, active FROM companies_backup;

-- Step 6: Create any necessary indexes
CREATE INDEX IF NOT EXISTS idx_companies_name ON companies(name);
CREATE INDEX IF NOT EXISTS idx_companies_active ON companies(active);

-- Step 7: Grant permissions
GRANT ALL ON companies TO authenticated;
GRANT ALL ON companies TO anon;

-- Step 8: Verify the migration
SELECT 'Companies table recreated with UUID IDs' as status;
SELECT 'Total companies:' as info, count(*) as count FROM companies;
SELECT 'Sample company with UUID:' as info, id, name FROM companies LIMIT 1;
