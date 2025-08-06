-- Migration script to convert organization IDs from integer to UUID
BEGIN;

-- Step 1: Add UUID column if not exists
ALTER TABLE organisations ADD COLUMN IF NOT EXISTS uuid UUID;

-- Step 2: Generate UUIDs for existing records
UPDATE organisations SET uuid = gen_random_uuid() WHERE uuid IS NULL;

-- Step 3: Update foreign keys in all related tables
-- First add temporary UUID column
ALTER TABLE document_types_by_discipline ADD COLUMN IF NOT EXISTS company_uuid UUID;

-- Update temporary column with UUID values
UPDATE document_types_by_discipline d
SET company_uuid = o.uuid
FROM organisations o
WHERE d.company_id::text = o.id::text;

-- Verify counts match
SELECT COUNT(*) FROM document_types_by_discipline WHERE company_id IS NOT NULL;
SELECT COUNT(*) FROM document_types_by_discipline WHERE company_uuid IS NOT NULL;

-- When ready, drop old column and rename new one
-- ALTER TABLE document_types_by_discipline DROP COLUMN company_id;
-- ALTER TABLE document_types_by_discipline RENAME COLUMN company_uuid TO company_id;

-- Step 4: Verify no records were missed (using temporary column)
SELECT COUNT(*) FROM document_types_by_discipline 
WHERE company_uuid IS NULL AND company_id IS NOT NULL;

-- Step 5: Drop old integer column (after verifying all updates)
-- ALTER TABLE organisations DROP COLUMN id;

-- Step 6: Rename uuid column to id
-- ALTER TABLE organisations RENAME COLUMN uuid TO id;

COMMIT;

-- Note: Additional tables may need updating - verify all foreign key references
-- Run this in production during maintenance window

-- Step 4: Optional - Drop old id column after verifying all references are updated
-- ALTER TABLE organisations DROP COLUMN id;

-- Step 5: Optional - Rename uuid column to id
-- ALTER TABLE organisations RENAME COLUMN uuid TO id;

COMMIT;

-- Note: Run this in production during maintenance window
-- Consider running in batches for large tables
