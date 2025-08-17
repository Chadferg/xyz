-- =====================================================
-- Fix Confusing Column Names in Pages Table
-- =====================================================
-- The pages table currently has confusing column names:
-- - organization_id (contains actual organization UUID) 
-- - organisation_id (contains sector UUID)
--
-- This script renames organisation_id to sector_id for clarity

-- =====================================================
-- Option 1: Rename organisation_id to sector_id (RECOMMENDED)
-- =====================================================

-- Step 1: Add new column with clear name
ALTER TABLE pages ADD COLUMN IF NOT EXISTS sector_uuid UUID;

-- Step 2: Copy data from confusing column to new column
UPDATE pages SET sector_uuid = organisation_id WHERE organisation_id IS NOT NULL;

-- Step 3: Add foreign key constraint to new column
ALTER TABLE pages ADD CONSTRAINT fk_pages_sector_uuid 
    FOREIGN KEY (sector_uuid) REFERENCES organizations(id);

-- Step 4: Drop the confusing column (CAREFUL - this will break existing code!)
-- ALTER TABLE pages DROP COLUMN organisation_id;

-- Step 5: Rename new column to final name
-- ALTER TABLE pages RENAME COLUMN sector_uuid TO sector_id;

-- =====================================================
-- Option 2: Just add comments for clarity (SAFER)
-- =====================================================

COMMENT ON COLUMN pages.organization_id IS 'UUID of the organization this page belongs to (references organizations.id)';
COMMENT ON COLUMN pages.organisation_id IS 'UUID of the sector this page belongs to (should be renamed to sector_id for clarity)';

-- =====================================================
-- Option 3: Create a view with clearer column names
-- =====================================================

CREATE OR REPLACE VIEW pages_clear AS
SELECT 
    page_id,
    page_prefix,
    page_name,
    page_slug,
    sector_id,
    organization_id,
    organisation_id AS sector_uuid, -- Make it clear this is sector, not organization
    organisation_name,
    sector_name,
    created_at,
    updated_at,
    display_order,
    parent_page_id
FROM pages;

-- =====================================================
-- Verification Query
-- =====================================================

-- Check the data to confirm our understanding
SELECT 
    page_name,
    organization_id,
    organisation_id,
    organisation_name,
    sector_name,
    -- Verify organization_id links to organizations table
    (SELECT name FROM organizations WHERE id = pages.organization_id) as org_name_from_orgs_table,
    -- Verify organisation_id links to organizations table (as sector)
    (SELECT name FROM organizations WHERE id = pages.organisation_id) as sector_name_from_orgs_table
FROM pages 
LIMIT 5;
