-- =====================================================
-- Add organization_id Column to Pages Table
-- =====================================================
-- Problem: The pages table doesn't have an organization_id column
-- but the accordion system needs it to properly map pages to organizations.
--
-- SOLUTION: Add organization_id column for actual organization references
-- This approach:
-- 1. Adds the missing organization_id column
-- 2. Provides clear organization references for the accordion system
-- 3. Doesn't break any existing code
-- 4. Enables proper EPCM accordion functionality

-- =====================================================
-- STEP 1: Add organization_id Column
-- =====================================================

-- Add organization_id column to pages table
ALTER TABLE pages ADD COLUMN IF NOT EXISTS organization_id UUID;

-- Add foreign key constraint to organizations table
ALTER TABLE pages ADD CONSTRAINT fk_pages_organization_id 
    FOREIGN KEY (organization_id) REFERENCES organizations(id);

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_pages_organization_id ON pages(organization_id);

-- Add clear documentation
COMMENT ON COLUMN pages.organization_id IS 'UUID of the organization this page belongs to (references organizations.id)';
COMMENT ON COLUMN pages.organisation_id IS 'UUID of the sector this page belongs to (references organizations.id as sector)';
COMMENT ON COLUMN pages.sector_uuid IS 'UUID of the sector this page belongs to (references organizations.id as sector) - CLEAR NAMING';

-- =====================================================
-- STEP 2: Populate organization_id with Default Values
-- =====================================================

-- For now, we'll set all pages to belong to the EPCM organization
-- You can update this later with more specific mappings

DO $$
DECLARE
    epcm_org_id UUID;
    shared_org_id UUID;
    pages_updated INTEGER := 0;
BEGIN
    -- Find EPCM organization
    SELECT id INTO epcm_org_id 
    FROM organizations 
    WHERE name ILIKE '%epcm%' 
    LIMIT 1;
    
    -- Find Shared organization as fallback
    SELECT id INTO shared_org_id 
    FROM organizations 
    WHERE name ILIKE '%shared%' 
    LIMIT 1;
    
    -- Use EPCM if found, otherwise use Shared, otherwise use first organization
    IF epcm_org_id IS NULL THEN
        IF shared_org_id IS NOT NULL THEN
            epcm_org_id := shared_org_id;
            RAISE NOTICE 'Using Shared organization as default: %', epcm_org_id;
        ELSE
            SELECT id INTO epcm_org_id FROM organizations LIMIT 1;
            RAISE NOTICE 'Using first available organization as default: %', epcm_org_id;
        END IF;
    ELSE
        RAISE NOTICE 'Using EPCM organization as default: %', epcm_org_id;
    END IF;
    
    -- Update all pages to have the default organization
    UPDATE pages 
    SET organization_id = epcm_org_id 
    WHERE organization_id IS NULL;
    
    GET DIAGNOSTICS pages_updated = ROW_COUNT;
    RAISE NOTICE 'Updated % pages with organization_id', pages_updated;
END $$;

-- =====================================================
-- STEP 3: Create Helper View for Development
-- =====================================================

-- Create a view that shows the clear column structure
CREATE OR REPLACE VIEW pages_with_organization_mapping AS
SELECT 
    page_id,
    page_prefix,
    page_name,
    page_slug,
    sector_id,
    organization_id,                    -- ✅ NEW: actual organization
    sector_uuid,                        -- ✅ CLEAR: sector reference
    organisation_id AS old_sector_id,   -- ❌ CONFUSING: sector but named like org
    organisation_name,
    sector_name,
    created_at,
    updated_at,
    display_order,
    parent_page_id,
    -- Get organization name
    (SELECT name FROM organizations WHERE id = pages.organization_id) as organization_name,
    -- Get sector name (from sector_uuid)
    (SELECT name FROM organizations WHERE id = pages.sector_uuid) as sector_name_clear
FROM pages;

-- =====================================================
-- STEP 4: Verification Queries
-- =====================================================

-- Check the new column is populated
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
    'Pages with sector_uuid' as metric,
    COUNT(*) as count
FROM pages 
WHERE sector_uuid IS NOT NULL

UNION ALL

SELECT 
    'Pages with old organisation_id' as metric,
    COUNT(*) as count
FROM pages 
WHERE organisation_id IS NOT NULL;

-- Show sample data
SELECT 
    page_name,
    organization_id,
    sector_uuid,
    organisation_id as old_sector_id,
    (SELECT name FROM organizations WHERE id = pages.organization_id) as org_name,
    (SELECT name FROM organizations WHERE id = pages.sector_uuid) as sector_name
FROM pages 
LIMIT 10;

-- =====================================================
-- STEP 5: Usage Guidelines
-- =====================================================

/*
NOW YOU HAVE CLEAR COLUMNS:

✅ CORRECT USAGE:
- pages.organization_id  → for actual organization reference (NEW)
- pages.sector_uuid      → for sector reference (CLEAR NAMING)

❌ DEPRECATED (But Still Works):
- pages.organisation_id  → confusing, contains sector UUID but named like organization

EXAMPLE QUERIES:

-- Get pages for a specific organization (NEW)
SELECT * FROM pages WHERE organization_id = 'your-org-uuid';

-- Get pages for a specific sector (CLEAR)
SELECT * FROM pages WHERE sector_uuid = 'your-sector-uuid';

-- Get pages for a specific sector (OLD CONFUSING WAY - AVOID)
SELECT * FROM pages WHERE organisation_id = 'your-sector-uuid';

JAVASCRIPT/SUPABASE QUERIES:

// ✅ CORRECT - Get pages by organization (NEW)
const { data } = await supabase
  .from('pages')
  .select('*')
  .eq('organization_id', organizationId);

// ✅ CORRECT - Get pages by sector (CLEAR)
const { data } = await supabase
  .from('pages')
  .select('*')
  .eq('sector_uuid', sectorId);
*/

-- =====================================================
-- STEP 6: Completion Messages
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ organization_id column added successfully!';
    RAISE NOTICE '📋 New column "organization_id" added for actual organization references';
    RAISE NOTICE '🔄 All existing pages assigned to default organization';
    RAISE NOTICE '🚀 Accordion system can now use organization_id for proper mapping';
    RAISE NOTICE '📖 View "pages_with_organization_mapping" created for easy reference';
END $$;
