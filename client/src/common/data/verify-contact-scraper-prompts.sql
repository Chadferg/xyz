-- =====================================================
-- VERIFICATION SCRIPT: Contact Scraper Prompts
-- =====================================================
-- Use this script to verify that the Contact Scraper prompts
-- were successfully inserted into the database

-- Check all Contact Scraper prompts
SELECT
    id,
    name,
    type,
    category,
    is_active,
    created_at
FROM prompts
WHERE category = 'procurement'
  AND (name LIKE '%Contact%' OR name LIKE '%Search%' OR name LIKE '%Content%' OR name LIKE '%Procurement%')
ORDER BY created_at DESC;

-- Detailed view of Contact Scraper prompts with metadata
SELECT
    id,
    name,
    description,
    type,
    category,
    tags,
    is_active,
    metadata,
    created_at,
    updated_at
FROM prompts
WHERE name IN (
    'Contact Scraper Intelligence Assistant',
    'Contact Analysis Enhancement',
    'Search Parameter Optimization',
    'Content Authenticity Verification',
    'Procurement Relevance Scoring'
)
ORDER BY name;

-- Check contact scraping specific metadata
SELECT
    name,
    metadata->>'version' as version,
    metadata->>'model' as model,
    metadata->>'capabilities' as capabilities,
    metadata->>'temperature' as temperature,
    metadata->>'max_tokens' as max_tokens
FROM prompts
WHERE name LIKE '%Contact%'
ORDER BY name;

-- Count prompts by type in procurement category
SELECT
    type,
    COUNT(*) as count
FROM prompts
WHERE category = 'procurement'
  AND name LIKE '%Contact%'
GROUP BY type;

-- Check active status of Contact Scraper prompts
SELECT
    name,
    is_active,
    CASE
        WHEN is_active THEN '✅ Active'
        ELSE '❌ Inactive'
    END as status_display
FROM prompts
WHERE name LIKE '%Contact%'
ORDER BY name;

-- Sample usage query (showing how to retrieve prompts)
-- This is the typical query the application would execute
SELECT
    name,
    content,
    metadata,
    tags
FROM prompts
WHERE name = 'Contact Scraper Intelligence Assistant'
  AND is_active = true
  AND category = 'procurement';

-- Bulk update query (if needed to activate all Contact Scraper prompts)
-- UPDATE prompts SET is_active = true WHERE name LIKE '%Contact%' AND category = 'procurement';

-- Delete query (for cleanup, use with caution!)
-- DELETE FROM prompts WHERE name LIKE '%Contact%' AND category = 'procurement' AND created_at > '2025-08-29';
