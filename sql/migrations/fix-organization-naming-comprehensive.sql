-- Comprehensive fix for organization/organisation naming inconsistencies
-- This script standardizes all naming to American spelling "organization"

-- 1. First, let's check what tables and columns exist with "organisation" naming
-- Note: This is informational - actual column renames will follow

-- 2. Rename any tables that use "organisation" to "organization"
-- Check if organisations table exists and rename it
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'organisations') THEN
        ALTER TABLE organisations RENAME TO organizations;
        RAISE NOTICE 'Renamed table: organisations -> organizations';
    ELSE
        RAISE NOTICE 'Table organisations does not exist, skipping rename';
    END IF;
END $$;

-- 3. Update column names in all affected tables to use "organization" instead of "organisation"

-- Update pages table if it has organisation_id column
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'pages' AND column_name = 'organisation_id') THEN
        ALTER TABLE pages RENAME COLUMN organisation_id TO organization_id;
        RAISE NOTICE 'Renamed column in pages: organisation_id -> organization_id';
    ELSE
        RAISE NOTICE 'Column organisation_id does not exist in pages table';
    END IF;
END $$;

-- Update any other tables that might have organisation columns
-- Check companies table
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'companies' AND column_name = 'organisation_type') THEN
        ALTER TABLE companies RENAME COLUMN organisation_type TO organization_type;
        RAISE NOTICE 'Renamed column in companies: organisation_type -> organization_type';
    ELSE
        RAISE NOTICE 'Column organisation_type does not exist in companies table';
    END IF;
END $$;

-- Update sectors table if it has organisation-related columns
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'sectors' AND column_name = 'organisation_id') THEN
        ALTER TABLE sectors RENAME COLUMN organisation_id TO organization_id;
        RAISE NOTICE 'Renamed column in sectors: organisation_id -> organization_id';
    ELSE
        RAISE NOTICE 'Column organisation_id does not exist in sectors table';
    END IF;
END $$;

-- Update any foreign key constraints that reference the old column names
-- This will be handled automatically by PostgreSQL when we rename columns

-- 4. Update any indexes that might reference the old column names
-- PostgreSQL automatically updates index names when columns are renamed

-- 5. Update any views that might reference the old column/table names
-- Note: Views would need to be dropped and recreated if they reference renamed tables/columns
-- This should be done carefully in production

-- 6. Create organizations table if it doesn't exist (standardized structure)
CREATE TABLE IF NOT EXISTS organizations (
    organization_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_name VARCHAR(255) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT true,
    sector_id UUID REFERENCES sectors(sector_id),
    is_template BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Ensure pages table has correct organization_id column
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'pages' AND column_name = 'organization_id') THEN
        ALTER TABLE pages ADD COLUMN organization_id UUID REFERENCES organizations(organization_id);
        RAISE NOTICE 'Added organization_id column to pages table';
    ELSE
        RAISE NOTICE 'organization_id column already exists in pages table';
    END IF;
END $$;

-- 8. Insert default organizations if they don't exist
INSERT INTO organizations (organization_name, is_active, is_template) VALUES
    ('Organizations - Shared', true, false),
    ('Organizations - EPCM', true, false),
    ('Organizations - Contractors', true, false),
    ('Organizations - Judicial', true, false),
    ('Organizations - All', true, false)
ON CONFLICT (organization_name) DO NOTHING;

-- 9. Update any existing data that might reference old organization names
UPDATE organizations SET organization_name = REPLACE(organization_name, 'Organisations', 'Organizations') 
WHERE organization_name LIKE '%Organisations%';

-- 10. Create or update any necessary indexes
CREATE INDEX IF NOT EXISTS idx_pages_organization_id ON pages(organization_id);
CREATE INDEX IF NOT EXISTS idx_organizations_sector_id ON organizations(sector_id);
CREATE INDEX IF NOT EXISTS idx_organizations_name ON organizations(organization_name);

-- 11. Update any stored procedures or functions that might reference old names
-- This would need to be done based on specific procedures in the database

COMMIT;
