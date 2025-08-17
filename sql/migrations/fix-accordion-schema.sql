-- Fix Accordion Schema Issues
-- This script removes the unique constraint on page_prefix and adds the missing is_active column

-- Step 1: Remove the unique constraint on page_prefix to allow hierarchical structure
ALTER TABLE pages DROP CONSTRAINT IF EXISTS pages_page_prefix_key;

-- Step 2: Add the missing is_active column that the accordion transformation logic expects
ALTER TABLE pages ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Step 3: Update existing pages to be active
UPDATE pages SET is_active = true WHERE is_active IS NULL;

-- Verify the changes
SELECT 
    'Schema fixes completed' as status,
    COUNT(*) as total_pages,
    COUNT(CASE WHEN is_active = true THEN 1 END) as active_pages
FROM pages;
