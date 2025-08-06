-- =====================================================
-- Fix organization_id Data Cleanup - DIAGNOSTIC AND REPAIR
-- =====================================================
-- Problem: The pages table already has organization_id values that don't exist
-- in the organizations table, causing foreign key constraint failures.
--
-- SOLUTION: Clean up the existing data first, then add constraints safely

-- =====================================================
-- STEP 1: DIAGNOSTIC - Check Current State
-- =====================================================

DO $$
DECLARE
    pages_with_org_id INTEGER;
    invalid_org_refs INTEGER;
    org_count INTEGER;
    org_record RECORD;
BEGIN
    RAISE NOTICE '=== DIAGNOSTIC REPORT ===';
    
    -- Check if organization_id column exists
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'pages' AND column_name = 'organization_id'
    ) THEN
        RAISE NOTICE '✅ organization_id column already exists';
        
        -- Count pages with organization_id
        SELECT COUNT(*) INTO pages_with_org_id 
        FROM pages 
        WHERE organization_id IS NOT NULL;
        RAISE NOTICE 'Pages with organization_id: %', pages_with_org_id;
        
        -- Count invalid references
        SELECT COUNT(*) INTO invalid_org_refs
        FROM pages p
        WHERE p.organization_id IS NOT NULL 
        AND NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = p.organization_id);
        RAISE NOTICE '❌ Pages with INVALID organization_id: %', invalid_org_refs;
        
        -- Show invalid organization IDs
        IF invalid_org_refs > 0 THEN
            RAISE NOTICE 'Invalid organization IDs found:';
            FOR org_record IN 
                SELECT DISTINCT p.organization_id, COUNT(*) as page_count
                FROM pages p
                WHERE p.organization_id IS NOT NULL 
                AND NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = p.organization_id)
                GROUP BY p.organization_id
            LOOP
                RAISE NOTICE '- % (used by % pages)', org_record.organization_id, org_record.page_count;
            END LOOP;
        END IF;
        
    ELSE
        RAISE NOTICE '❌ organization_id column does not exist';
    END IF;
    
    -- Check organizations table
    SELECT COUNT(*) INTO org_count FROM organizations;
    RAISE NOTICE 'Total organizations available: %', org_count;
    
    RAISE NOTICE 'Available organizations:';
    FOR org_record IN 
        SELECT id, name, is_active 
        FROM organizations 
        ORDER BY name
        LIMIT 10
    LOOP
        RAISE NOTICE '- % (ID: %, Active: %)', org_record.name, org_record.id, org_record.is_active;
    END LOOP;
    
    RAISE NOTICE '=== END DIAGNOSTIC ===';
END $$;

-- =====================================================
-- STEP 2: CLEANUP - Fix Invalid organization_id Values
-- =====================================================

DO $$
DECLARE
    default_org_id UUID;
    org_name TEXT;
    invalid_refs INTEGER;
    pages_updated INTEGER := 0;
BEGIN
    RAISE NOTICE '=== STARTING CLEANUP ===';
    
    -- Find a valid default organization
    SELECT id, name INTO default_org_id, org_name 
    FROM organizations 
    WHERE is_active = true
    ORDER BY 
        CASE 
            WHEN name ILIKE '%epcm%' THEN 1
            WHEN name ILIKE '%shared%' THEN 2
            WHEN name ILIKE '%construction%' THEN 3
            ELSE 4
        END,
        created_at ASC
    LIMIT 1;
    
    -- If no active organizations, use any organization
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
    
    RAISE NOTICE 'Using default organization: % (ID: %)', org_name, default_org_id;
    
    -- Count invalid references before cleanup
    SELECT COUNT(*) INTO invalid_refs
    FROM pages p
    WHERE p.organization_id IS NOT NULL 
    AND NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = p.organization_id);
    
    IF invalid_refs > 0 THEN
        RAISE NOTICE 'Fixing % pages with invalid organization_id references', invalid_refs;
        
        -- Update invalid organization_id values to valid default
        UPDATE pages 
        SET organization_id = default_org_id 
        WHERE organization_id IS NOT NULL 
        AND NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = pages.organization_id);
        
        GET DIAGNOSTICS pages_updated = ROW_COUNT;
        RAISE NOTICE 'Updated % pages with valid organization_id', pages_updated;
    ELSE
        RAISE NOTICE '✅ No invalid organization_id references found';
    END IF;
    
    -- Set NULL organization_id values to default
    UPDATE pages 
    SET organization_id = default_org_id 
    WHERE organization_id IS NULL;
    
    GET DIAGNOSTICS pages_updated = ROW_COUNT;
    RAISE NOTICE 'Set organization_id for % pages that had NULL values', pages_updated;
    
    RAISE NOTICE '=== CLEANUP COMPLETE ===';
END $$;

-- =====================================================
-- STEP 3: VERIFY CLEANUP SUCCESS
-- =====================================================

DO $$
DECLARE
    invalid_refs INTEGER;
    total_pages INTEGER;
    pages_with_org INTEGER;
BEGIN
    RAISE NOTICE '=== VERIFICATION ===';
    
    -- Count total pages
    SELECT COUNT(*) INTO total_pages FROM pages;
    RAISE NOTICE 'Total pages: %', total_pages;
    
    -- Count pages with organization_id
    SELECT COUNT(*) INTO pages_with_org 
    FROM pages 
    WHERE organization_id IS NOT NULL;
    RAISE NOTICE 'Pages with organization_id: %', pages_with_org;
    
    -- Check for any remaining invalid references
    SELECT COUNT(*) INTO invalid_refs
    FROM pages p
    WHERE p.organization_id IS NOT NULL 
    AND NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = p.organization_id);
    
    IF invalid_refs > 0 THEN
        RAISE WARNING '❌ Still found % pages with invalid organization_id references', invalid_refs;
    ELSE
        RAISE NOTICE '✅ All organization_id references are now valid';
    END IF;
    
    RAISE NOTICE '=== VERIFICATION COMPLETE ===';
END $$;

-- =====================================================
-- STEP 4: SAFELY ADD FOREIGN KEY CONSTRAINT
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=== ADDING FOREIGN KEY CONSTRAINT ===';
    
    -- Drop existing constraint if it exists (in case of partial previous runs)
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_pages_organization_id' 
        AND table_name = 'pages'
    ) THEN
        ALTER TABLE pages DROP CONSTRAINT fk_pages_organization_id;
        RAISE NOTICE 'Dropped existing foreign key constraint';
    END IF;
    
    -- Add the foreign key constraint
    ALTER TABLE pages ADD CONSTRAINT fk_pages_organization_id 
        FOREIGN KEY (organization_id) REFERENCES organizations(id);
    
    RAISE NOTICE '✅ Foreign key constraint added successfully';
    
    RAISE NOTICE '=== CONSTRAINT ADDITION COMPLETE ===';
END $$;

-- =====================================================
-- STEP 5: FINAL VERIFICATION AND SAMPLE DATA
-- =====================================================

-- Show final statistics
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
    'Pages with invalid organization_id' as metric,
    COUNT(*) as count
FROM pages p
WHERE p.organization_id IS NOT NULL 
AND NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = p.organization_id);

-- Show sample data with organization names
SELECT 
    page_name,
    organization_id,
    (SELECT name FROM organizations WHERE id = pages.organization_id) as org_name
FROM pages 
WHERE organization_id IS NOT NULL
LIMIT 10;

-- =====================================================
-- STEP 6: CREATE HELPER VIEW
-- =====================================================

CREATE OR REPLACE VIEW pages_with_organization_mapping AS
SELECT 
    page_id,
    page_prefix,
    page_name,
    page_slug,
    sector_id,
    organization_id,                    -- ✅ CLEAN: actual organization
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
-- STEP 7: SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '🎉 SUCCESS! organization_id column is now clean and properly constrained';
    RAISE NOTICE '✅ All invalid references have been fixed';
    RAISE NOTICE '✅ Foreign key constraint is in place';
    RAISE NOTICE '✅ Helper view created for development';
    RAISE NOTICE '🚀 EPCM accordion system should now work properly';
END $$;
