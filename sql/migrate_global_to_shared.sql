-- Migration script to rename "Global" to "Shared"
-- This script updates all references from "Global" to "Shared" in the database

-- Start transaction
BEGIN;

-- Update companies table
UPDATE companies 
SET name = 'Organisations - Shared' 
WHERE name = 'Organisations - Global';

-- Update sectors table  
UPDATE sectors 
SET sector_name = 'Shared' 
WHERE sector_name = 'Global';

-- Update pages table - organization name
UPDATE pages 
SET organisation_name = 'Organisations - Shared'
WHERE organisation_name = 'Organisations - Global';

-- Update pages table - sector name
UPDATE pages 
SET sector_name = 'Shared'
WHERE sector_name = 'Global';

-- Verify the changes
SELECT 'Companies updated:' as description, COUNT(*) as count 
FROM companies 
WHERE name = 'Organisations - Shared';

SELECT 'Sectors updated:' as description, COUNT(*) as count 
FROM sectors 
WHERE sector_name = 'Shared';

SELECT 'Pages with Shared organization:' as description, COUNT(*) as count 
FROM pages 
WHERE organisation_name = 'Organisations - Shared';

SELECT 'Pages with Shared sector:' as description, COUNT(*) as count 
FROM pages 
WHERE sector_name = 'Shared';

-- Commit the transaction
COMMIT;

-- Display final verification
SELECT 'Final verification - All Global references should be 0:' as status;

SELECT 'Companies with Global:' as description, COUNT(*) as count 
FROM companies 
WHERE name LIKE '%Global%';

SELECT 'Sectors with Global:' as description, COUNT(*) as count 
FROM sectors 
WHERE sector_name LIKE '%Global%';

SELECT 'Pages with Global organization:' as description, COUNT(*) as count 
FROM pages 
WHERE organisation_name LIKE '%Global%';

SELECT 'Pages with Global sector:' as description, COUNT(*) as count 
FROM pages 
WHERE sector_name LIKE '%Global%';
