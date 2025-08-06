-- =====================================================
-- CORRECTED SAFE Approach: Add New Sector Column Based on ACTUAL Schema
-- =====================================================
-- ACTUAL Pages table columns found:
-- - page_id, page_prefix, page_name, page_slug, sector_id
-- - organization_id (contains actual organization UUID) ✅ EXISTS
-- - organisation_name, sector_name, created_at, updated_at, display_order, parent_page_id
-- - organisation_id (contains sector UUID) ❌ CONFUSING - appears twice in schema!
--
-- SAFE SOLUTION: Add a new clearly named column and use it going forward

-- =====================================================
-- STEP 1: Add New Clear Column (Safe)
-- =====================================================

-- Add new clearly named sector column
ALTER TABLE pages ADD COLUMN IF NOT EXISTS sector_uuid UUID;

-- Copy existing data from confusing column to new clear column
-- Using the organisation_id that contains sector data
UPDATE pages 
SET sector_uuid = organisation_id 
WHERE organisation_id IS NOT NULL;

-- Add foreign key constraint (assuming it references organizations table as sectors)
ALTER TABLE pages ADD CONSTRAINT fk_pages_sector_uuid 
    FOREIGN KEY (sector_uuid) REFERENCES organizations(id);

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_pages_sector_uuid ON pages(sector_uuid);

-- Add clear documentation
COMMENT ON COLUMN pages.organization_id IS 'UUID of the organization this page belongs to (references organizations.id)';
COMMENT ON COLUMN pages.organisation_id IS 'DEPRECATED: Contains sector UUID - use sector_uuid instead';
COMMENT ON COLUMN pages.sector_uuid IS 'UUID of the sector this page belongs to (references organizations.id as sector) - USE THIS GOING FORWARD';

-- =====================================================
-- STEP 2: Create Helper View for Development
-- =====================================================

-- Create a view that shows both old and new columns for comparison
CREATE OR REPLACE VIEW pages_with_clear_columns AS
SELECT 
    page_id,
    page_prefix,
    page_name,
    page_slug,
    sector_id,
    organization_id,                    -- ✅ CORRECT: actual organization
    sector_uuid,                        -- ✅ NEW: clear sector reference
    organisation_id AS old_sector_id,   -- ❌ OLD: confusing name
    organisation_name,
    sector_name,
    created_at,
    updated_at,
    display_order,
    parent_page_id,
    -- Data consistency check
    CASE 
        WHEN organisation_id = sector_uuid THEN '✅ CONSISTENT'
        WHEN organisation_id IS NULL AND sector_uuid IS NULL THEN '⚪ BOTH_NULL'
        ELSE '❌ INCONSISTENT'
    END as data_consistency
FROM pages;

-- =====================================================
-- STEP 3: Verification Queries
-- =====================================================

-- Check data migration success
SELECT 
    data_consistency,
    COUNT(*) as count
FROM pages_with_clear_columns
GROUP BY data_consistency
ORDER BY data_consistency;

-- Show sample of migrated data
SELECT 
    page_name,
    organization_id,
    old_sector_id,
    sector_uuid,
    data_consistency
FROM pages_with_clear_columns
LIMIT 10;

-- =====================================================
-- STEP 4: Test the New Column Works
-- =====================================================

-- Verify the new column is populated correctly
SELECT 
    'Total pages' as metric,
    COUNT(*) as count
FROM pages

UNION ALL

SELECT 
    'Pages with organization_id' as metric,
    COUNT(*) as count
FROM pages 
WHERE organization_id IS NOT NULL

UNION ALL

SELECT 
    'Pages with old organisation_id' as metric,
    COUNT(*) as count
FROM pages 
WHERE organisation_id IS NOT NULL

UNION ALL

SELECT 
    'Pages with new sector_uuid' as metric,
    COUNT(*) as count
FROM pages 
WHERE sector_uuid IS NOT NULL

UNION ALL

SELECT 
    'Data consistency check' as metric,
    COUNT(*) as count
FROM pages 
WHERE organisation_id = sector_uuid OR (organisation_id IS NULL AND sector_uuid IS NULL);

-- =====================================================
-- STEP 5: Usage Guidelines for Developers
-- =====================================================

/*
GOING FORWARD - USE THESE COLUMNS:

✅ CORRECT USAGE:
- pages.organization_id  → for actual organization reference
- pages.sector_uuid      → for sector reference (NEW CLEAR COLUMN)

❌ AVOID THESE:
- pages.organisation_id  → confusing, contains sector UUID but named like organization

EXAMPLE QUERIES:

-- Get pages for a specific organization
SELECT * FROM pages WHERE organization_id = 'your-org-uuid';

-- Get pages for a specific sector (NEW WAY)
SELECT * FROM pages WHERE sector_uuid = 'your-sector-uuid';

-- Get pages for a specific sector (OLD CONFUSING WAY - AVOID)
SELECT * FROM pages WHERE organisation_id = 'your-sector-uuid';

JAVASCRIPT/SUPABASE QUERIES:

// ✅ CORRECT - Get pages by organization
const { data } = await supabase
  .from('pages')
  .select('*')
  .eq('organization_id', organizationId);

// ✅ CORRECT - Get pages by sector (NEW WAY)
const { data } = await supabase
  .from('pages')
  .select('*')
  .eq('sector_uuid', sectorId);

// ❌ AVOID - Old confusing way
const { data } = await supabase
  .from('pages')
  .select('*')
  .eq('organisation_id', sectorId);
*/

-- =====================================================
-- STEP 6: Completion Messages
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Safe sector column addition complete!';
    RAISE NOTICE '📋 New column "sector_uuid" added with clear naming';
    RAISE NOTICE '🔄 Existing code continues to work unchanged';
    RAISE NOTICE '🚀 New development should use "sector_uuid" for sector references';
    RAISE NOTICE '📖 Both organization_id and organisation_id columns preserved for compatibility';
END $$;
