-- =====================================================
-- Comprehensive Fix for Confusing organisation_id Column Names
-- =====================================================
-- Problem: The pages table has confusing column names:
-- - organization_id (contains actual organization UUID) 
-- - organisation_id (contains sector UUID - NOT organization!)
--
-- This script provides a comprehensive solution to rename the confusing
-- organisation_id column to sector_id throughout the entire codebase

-- =====================================================
-- STEP 1: Database Schema Changes
-- =====================================================

-- Add new clearly named column
ALTER TABLE pages ADD COLUMN IF NOT EXISTS sector_id_new UUID;

-- Copy data from confusing column to new column
UPDATE pages SET sector_id_new = organisation_id WHERE organisation_id IS NOT NULL;

-- Add foreign key constraint to new column (assuming it references organizations table as sectors)
ALTER TABLE pages ADD CONSTRAINT fk_pages_sector_id_new 
    FOREIGN KEY (sector_id_new) REFERENCES organizations(id);

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_pages_sector_id_new ON pages(sector_id_new);

-- Add comments for clarity
COMMENT ON COLUMN pages.organization_id IS 'UUID of the organization this page belongs to (references organizations.id)';
COMMENT ON COLUMN pages.organisation_id IS 'UUID of the sector - DEPRECATED, use sector_id_new instead';
COMMENT ON COLUMN pages.sector_id_new IS 'UUID of the sector this page belongs to (references organizations.id as sector)';

-- =====================================================
-- STEP 2: Create Migration Verification View
-- =====================================================

CREATE OR REPLACE VIEW pages_migration_check AS
SELECT 
    page_id,
    page_name,
    organization_id,
    organisation_id AS old_sector_id,
    sector_id_new AS new_sector_id,
    -- Verify data consistency
    CASE 
        WHEN organisation_id = sector_id_new THEN 'CONSISTENT'
        WHEN organisation_id IS NULL AND sector_id_new IS NULL THEN 'BOTH_NULL'
        ELSE 'INCONSISTENT'
    END as migration_status,
    -- Get organization name
    (SELECT name FROM organizations WHERE id = pages.organization_id) as org_name,
    -- Get sector name (from old column)
    (SELECT name FROM organizations WHERE id = pages.organisation_id) as old_sector_name,
    -- Get sector name (from new column)
    (SELECT name FROM organizations WHERE id = pages.sector_id_new) as new_sector_name
FROM pages;

-- =====================================================
-- STEP 3: Verification Queries
-- =====================================================

-- Check migration status
SELECT 
    migration_status,
    COUNT(*) as count
FROM pages_migration_check
GROUP BY migration_status;

-- Show sample data
SELECT * FROM pages_migration_check LIMIT 10;

-- =====================================================
-- STEP 4: Files That Need Code Updates
-- =====================================================

/*
The following files contain references to 'organisation_id' and need to be updated:

JAVASCRIPT FILES (151 occurrences):
1. client/src/services/activeEntitiesService.js
2. client/src/pages/00900-document-control/components/00900-entities-active-page.js
3. client/src/pages/00435-contracts-post-award/components/modals/00435-02-UpsertFileModal.js
4. test-epcm-data-investigation.js
5. test-pages-table-investigation.js
6. client/src/common/js/config/00200-organisation-config.js
7. client/src/common/js/ui/00200-ui-display-settings-enhanced.js
8. backup files (can be ignored)

SQL FILES (300+ occurrences):
1. All migration scripts in sql/ directory
2. Table creation scripts
3. Data population scripts
4. Constraint and index creation scripts

RECOMMENDED APPROACH:
1. Run this SQL script first to create the new column
2. Update JavaScript files to use the new column name
3. Update SQL scripts to use the new column name
4. Test thoroughly
5. Drop the old confusing column when ready

JAVASCRIPT CODE CHANGES NEEDED:
- Replace 'organisation_id' with 'sector_id' where it refers to sector
- Keep 'organization_id' where it refers to actual organization
- Update all database queries and references
*/

-- =====================================================
-- STEP 5: Safe Cleanup (Run only after code is updated)
-- =====================================================

/*
-- DANGER: Only run these after all code has been updated!

-- Drop old confusing column
-- ALTER TABLE pages DROP COLUMN organisation_id;

-- Rename new column to final name
-- ALTER TABLE pages RENAME COLUMN sector_id_new TO sector_id;

-- Update constraint name
-- ALTER TABLE pages RENAME CONSTRAINT fk_pages_sector_id_new TO fk_pages_sector_id;

-- Update index name
-- DROP INDEX IF EXISTS idx_pages_sector_id_new;
-- CREATE INDEX idx_pages_sector_id ON pages(sector_id);

-- Update comment
-- COMMENT ON COLUMN pages.sector_id IS 'UUID of the sector this page belongs to (references organizations.id as sector)';
*/

-- =====================================================
-- STEP 6: Code Update Templates
-- =====================================================

/*
JAVASCRIPT FIND/REPLACE PATTERNS:

1. For pages table queries:
   FIND: organisation_id
   REPLACE: sector_id (when referring to sector)
   
2. For active entities:
   FIND: organisation_id
   REPLACE: organization_id (when referring to actual organization)

3. Database column references:
   FIND: page.organisation_id
   REPLACE: page.sector_id

4. Query filters:
   FIND: .eq('organisation_id', 
   REPLACE: .eq('sector_id',

SQL FIND/REPLACE PATTERNS:

1. Column references:
   FIND: organisation_id
   REPLACE: sector_id (in pages table context)

2. Foreign key constraints:
   FIND: REFERENCES organisations(id)
   REPLACE: REFERENCES organizations(id) (standardize table name)

3. Index names:
   FIND: idx_*_organisation_id
   REPLACE: idx_*_sector_id
*/

-- =====================================================
-- STEP 7: Testing Queries
-- =====================================================

-- Test data consistency after migration
SELECT 
    'Pages with organization_id' as description,
    COUNT(*) as count
FROM pages 
WHERE organization_id IS NOT NULL

UNION ALL

SELECT 
    'Pages with old organisation_id' as description,
    COUNT(*) as count
FROM pages 
WHERE organisation_id IS NOT NULL

UNION ALL

SELECT 
    'Pages with new sector_id_new' as description,
    COUNT(*) as count
FROM pages 
WHERE sector_id_new IS NOT NULL;

-- Check for any data loss
SELECT 
    page_name,
    organization_id,
    organisation_id,
    sector_id_new
FROM pages 
WHERE (organisation_id IS NOT NULL AND sector_id_new IS NULL)
   OR (organisation_id IS NULL AND sector_id_new IS NOT NULL);

RAISE NOTICE 'Migration preparation complete. Review the verification queries before proceeding with code changes.';
