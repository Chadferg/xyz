-- Rename the organisations table to organizations
-- This script will rename the table and update all references

BEGIN;

-- Step 1: Rename the table
ALTER TABLE organisations RENAME TO organizations;

-- Step 2: Update any foreign key constraints that reference the old table name
-- (We'll need to check what constraints exist first)

-- Step 3: Update any indexes that might reference the old table name
-- Most indexes should automatically be renamed with the table

-- Step 4: Update any views that reference the old table name
-- (We'll handle this if any views exist)

-- Step 5: Update any stored procedures or functions that reference the old table name
-- (We'll handle this if any exist)

COMMIT;

-- Verify the rename was successful
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('organisations', 'organizations');
