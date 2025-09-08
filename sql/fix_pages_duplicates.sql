-- Fix duplicate records in pages table
-- This script identifies and removes duplicate pages based on page_prefix and organisation_id

-- First, let me check what duplicates exist
SELECT
    page_prefix,
    organisation_id,
    COUNT(*) as duplicate_count
FROM pages
GROUP BY page_prefix, organisation_id
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC;

-- Create a backup table before cleanup (optional but recommended)
-- CREATE TABLE pages_backup AS SELECT * FROM pages;

-- Remove duplicates, keeping the first occurrence (lowest page_id)
DELETE FROM pages
WHERE page_id NOT IN (
    SELECT MIN(page_id)
    FROM pages
    GROUP BY page_prefix, organisation_id
);

-- Verify the cleanup
SELECT
    page_prefix,
    organisation_id,
    COUNT(*) as remaining_count
FROM pages
GROUP BY page_prefix, organisation_id
HAVING COUNT(*) > 1
ORDER BY remaining_count DESC;

-- Check total count after cleanup
SELECT COUNT(*) as total_pages_after_cleanup FROM pages;
