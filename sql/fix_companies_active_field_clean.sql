-- Fix companies table to add missing active field and update existing records
-- Run this SQL directly in Supabase SQL Editor

-- Add active column if it doesn't exist
ALTER TABLE companies 
ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE;

-- Update all existing companies to have active = true where it's null
UPDATE companies 
SET active = TRUE 
WHERE active IS NULL;

-- Verify the results
SELECT 
    id,
    name,
    active,
    created_at,
    updated_at
FROM companies 
ORDER BY name;
