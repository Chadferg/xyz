-- =====================================================
-- Add organization_id Column to Pages Table - SAFE VERSION
-- =====================================================
-- Problem: The previous script failed because it tried to reference
-- a UUID that doesn't exist in the organizations table.
--
-- SOLUTION: Add organization_id column but populate it more carefully
-- This approach:
-- 1. Adds the column without foreign key constraint first
-- 2. Populates it with valid organization IDs only
-- 3. Adds the foreign key constraint after data is clean

-- =====================================================
-- STEP 1: Add organization_id Column (No Constraint Yet)
-- =====================================================

-- Add organization_id column to pages table (no foreign key yet)
ALTER TABLE pages ADD COLUMN IF NOT EXISTS organization_id UUID;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_pages_organization_id ON pages(organization_id);

-- Add clear documentation
COMMENT ON COLUMN pages.organization_id IS 'UUID of the organization this page belongs to (references organizations.id)';
COMMENT ON COLUMN pages.organisation_id IS 'UUID of the sector this page belongs to (references organizations.id as sector)';
COMMENT ON COLUMN pages.sector_uuid IS 'UUID of the sector this page belongs to (references organizations.id as sector) - CLEAR NAMING';

-- =====================================================
-- STEP 2: Check What Organizations Actually Exist
-- =====================================================

DO $$
DECLARE
    org_count INTEGER;
    org_record RECORD;
BEGIN
    -- Check how many organizations exist
    SELECT COUNT(*) INTO org_count FROM organizations;
    RAISE NOTICE 'Found % organizations in the database', org_count;
    
    -- List all organizations
    RAISE NOTICE 'Available organizations:';
    FOR org_record IN 
        SELECT id, name, is_active 
        FROM organizations 
        ORDER BY name
    LOOP
        RAISE NOTICE '- % (ID: %, Active: %)', org_record.name, org_record.id, org_record.is_active;
    END LOOP;
END $$;

-- =====================================================
-- STEP 3: Populate organization_id with Valid Data Only
-- =====================================================

DO $$
DECLARE
    default_org_id UUID;
    pages_updated INTEGER := 0;
    org_name TEXT;
BEGIN
    -- Try to find a suitable default organization in order of preference
    
    -- 1. Try EPCM organization first
    SELECT id, name INTO default_org_id, org_name 
    FROM organizations 
    WHERE name ILIKE '%epcm%' AND is_active = true
    LIMIT 1;
    
    -- 2. If no EPCM, try Shared
    IF default_org_id IS NULL THEN
        SELECT id, name INTO default_org_id, org_name 
        FROM organizations 
        WHERE name ILIKE '%shared%' AND is_active = true
        LIMIT 1;
    END IF;
    
    -- 3. If no Shared, try Construction
    IF default_org_id IS NULL THEN
        SELECT id, name INTO default_org_id, org_name 
        FROM organizations 
        WHERE name ILIKE '%construction%' AND is_active = true
        LIMIT 1;
    END IF;
    
    -- 4. If none of the above, use the first active organization
    IF default_org_id IS NULL THEN
        SELECT id, name INTO default_org_id, org_name 
        FROM organizations 
        WHERE is_active = true
        ORDER BY created_at ASC
        LIMIT 1;
    END IF;
    
    -- 5. If still no active organizations, use any organization
    IF default_org_id IS NULL THEN
        SELECT id, name INTO default_org_id, org_name 
        FROM organizations 
        ORDER BY created_at ASC
        LIMIT 1;
    END IF;
    
    -- Check if we found a valid organization
    IF default_org_id IS NULL THEN
        RAISE EXCEPTION 'No organizations found in the database. Cannot proceed.';
    END IF;
    
    RAISE NOTICE 'Using organization: % (ID: %)', org_name, default_org_id;
    
    -- Update all pages to have the default organization
    UPDATE pages 
    SET organization_id = default_org_id 
    WHERE organization_id IS NULL;
    
    GET DIAGNOSTICS pages_updated = ROW_COUNT;
    RAISE NOTICE 'Updated % pages with organization_id', pages_updated;
    
    -- Verify the organization_id exists in organizations table
    IF NOT EXISTS (SELECT 1 FROM organizations WHERE id = default_org_id) THEN
        RAISE EXCEPTION 'Selected organization ID % does not exist in organizations table', default_org_id;
    END IF;
    
    RAISE NOTICE 'Verification passed: organization_id references valid organization';
    
END $$;

-- =====================================================
-- STEP 4: Add Foreign Key Constraint (Now Safe)
-- =====================================================

-- Now that we have valid data, add the foreign key constraint
DO $$
BEGIN
    -- Check if constraint already exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_pages_organization_id' 
        AND table_name = 'pages'
    ) THEN
        ALTER TABLE pages ADD CONSTRAINT fk_pages_organization_id 
            FOREIGN KEY (organization_id) REFERENCES organizations(id);
        RAISE NOTICE 'Foreign key constraint added successfully';
    ELSE
        RAISE NOTICE 'Foreign key constraint already exists';
    END IF;
END $$;

-- =====================================================
-- STEP 5: Create Helper View for Development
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
    -- Get organization name (safe join)
    COALESCE((SELECT name FROM organizations WHERE id = pages.organization_id), 'Unknown Organization') as organization_name,
    -- Get sector name (safe join)
    COALESCE((SELECT name FROM organizations WHERE id = pages.sector_uuid), 'Unknown Sector') as sector_name_clear
FROM pages;

-- =====================================================
-- STEP 6: Verification Queries
-- =====================================================

-- Check the new column is populated correctly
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
    'Pages with valid organization_id' as metric,
    COUNT(*) as count
FROM pages p
WHERE p.organization_id IS NOT NULL 
AND EXISTS (SELECT 1 FROM organizations o WHERE o.id = p.organization_id)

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

-- Show sample data with organization names
SELECT 
    page_name,
    organization_id,
    sector_uuid,
    organisation_id as old_sector_id,
    COALESCE((SELECT name FROM organizations WHERE id = pages.organization_id), 'Unknown') as org_name,
    COALESCE((SELECT name FROM organizations WHERE id = pages.sector_uuid), 'Unknown') as sector_name
FROM pages 
LIMIT 10;

-- =====================================================
-- STEP 7: Final Validation
-- =====================================================

DO $$
DECLARE
    invalid_refs INTEGER;
BEGIN
    -- Check for any invalid organization_id references
    SELECT COUNT(*) INTO invalid_refs
    FROM pages p
    WHERE p.organization_id IS NOT NULL 
    AND NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = p.organization_id);
    
    IF invalid_refs > 0 THEN
        RAISE WARNING 'Found % pages with invalid organization_id references', invalid_refs;
    ELSE
        RAISE NOTICE '✅ All organization_id references are valid';
    END IF;
END $$;

-- =====================================================
-- STEP 8: Completion Messages
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ organization_id column added successfully!';
    RAISE NOTICE '📋 New column "organization_id" added for actual organization references';
    RAISE NOTICE '🔄 All existing pages assigned to valid organization';
    RAISE NOTICE '🚀 Accordion system can now use organization_id for proper mapping';
    RAISE NOTICE '📖 View "pages_with_organization_mapping" created for easy reference';
    RAISE NOTICE '🔒 Foreign key constraint added safely';
END $$;
