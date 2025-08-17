-- Complete table rename from organisations to organizations
-- This script renames the table and updates all related references

BEGIN;

-- Step 1: Rename the main table
ALTER TABLE organisations RENAME TO organizations;

-- Step 2: Check if user_organisations table exists and rename it too
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_organisations') THEN
        ALTER TABLE user_organisations RENAME TO user_organizations;
        -- Update the column name if it references the old table
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_organizations' AND column_name = 'organisation_id') THEN
            ALTER TABLE user_organizations RENAME COLUMN organisation_id TO organization_id;
        END IF;
    END IF;
END $$;

-- Step 3: Update any foreign key constraints that might reference the old names
-- This will be handled automatically by PostgreSQL when we rename the table

-- Step 4: Verify the changes
SELECT 'Tables after rename:' as status;
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('organisations', 'organizations', 'user_organisations', 'user_organizations');

SELECT 'Columns in organizations table:' as status;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'organizations' 
AND table_schema = 'public';

COMMIT;
