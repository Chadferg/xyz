-- Fix companies table to add missing active field and update existing records
-- This script ensures all companies have the active field properly set

-- First, check if the active column exists, if not add it
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'companies' 
        AND column_name = 'active'
    ) THEN
        ALTER TABLE companies ADD COLUMN active BOOLEAN DEFAULT TRUE;
        RAISE NOTICE 'Added active column to companies table';
    ELSE
        RAISE NOTICE 'Active column already exists in companies table';
    END IF;
END $$;

-- Update all existing companies to have active = true if it's null
UPDATE companies 
SET active = TRUE 
WHERE active IS NULL;

-- Verify the update
SELECT 
    id,
    name,
    active,
    created_at,
    updated_at
FROM companies 
ORDER BY name;

-- Show count of active vs inactive companies
SELECT 
    active,
    COUNT(*) as count
FROM companies 
GROUP BY active
ORDER BY active;
