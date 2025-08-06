-- Fix Contracts Accordion Hierarchy - Add Missing Parent-Child Relationships
-- This script adds the missing "All Documents" and "Email Management" links 
-- to the Contracts section hierarchy as specified in the documentation

-- First, let's identify the main contracts section and subsections
-- Main Contracts section: b83ffc35-f3e5-4d77-a8b2-fb73ce10dd9c
-- Contracts Pre Award: fc5f8db7-167f-4064-93a5-cec8aeadaca3  
-- Contracts Post Award: 8866eced-5c84-4f49-8ceb-41864af9cf5d

-- Step 1: Add "All Documents" and "Email Management" as children of main Contracts section
-- We need to find suitable "All Documents" and "Email Management" entries to link

-- Update All Documents entries to be children of main Contracts section
UPDATE pages 
SET parent_page_id = 'b83ffc35-f3e5-4d77-a8b2-fb73ce10dd9c'
WHERE page_name = 'All Documents' 
  AND parent_page_id IS NULL 
  AND page_id = '5647f3f7-478c-4e37-a0d3-9b2248fc5357'
  LIMIT 1;

-- Update Email Management entry to be child of main Contracts section  
UPDATE pages 
SET parent_page_id = 'b83ffc35-f3e5-4d77-a8b2-fb73ce10dd9c'
WHERE page_name = 'Email Management' 
  AND parent_page_id IS NULL 
  AND page_id = '16c543f8-eced-40d1-88d0-420d5ca535cf'
  LIMIT 1;

-- Step 2: Add "All Documents" and "Email Management" as children of Contracts Pre Award
-- We need to create new entries or update existing ones

-- Insert All Documents for Contracts Pre Award (if not exists)
INSERT INTO pages (
  page_id,
  page_prefix,
  page_name,
  page_slug,
  parent_page_id,
  sector_id,
  organization_id,
  organisation_name,
  sector_name,
  is_active,
  created_at,
  updated_at
)
SELECT 
  gen_random_uuid(),
  'D00200',
  'All Documents',
  'all-documents-pre-award',
  'fc5f8db7-167f-4064-93a5-cec8aeadaca3',
  sector_id,
  organization_id,
  organisation_name,
  sector_name,
  true,
  NOW(),
  NOW()
FROM pages 
WHERE page_id = 'fc5f8db7-167f-4064-93a5-cec8aeadaca3'
ON CONFLICT DO NOTHING;

-- Insert Email Management for Contracts Pre Award (if not exists)
INSERT INTO pages (
  page_id,
  page_prefix,
  page_name,
  page_slug,
  parent_page_id,
  sector_id,
  organization_id,
  organisation_name,
  sector_name,
  is_active,
  created_at,
  updated_at
)
SELECT 
  gen_random_uuid(),
  'E03010',
  'Email Management',
  'email-management-pre-award',
  'fc5f8db7-167f-4064-93a5-cec8aeadaca3',
  sector_id,
  organization_id,
  organisation_name,
  sector_name,
  true,
  NOW(),
  NOW()
FROM pages 
WHERE page_id = 'fc5f8db7-167f-4064-93a5-cec8aeadaca3'
ON CONFLICT DO NOTHING;

-- Step 3: Add "All Documents" and "Email Management" as children of Contracts Post Award

-- Insert All Documents for Contracts Post Award (if not exists)
INSERT INTO pages (
  page_id,
  page_prefix,
  page_name,
  page_slug,
  parent_page_id,
  sector_id,
  organization_id,
  organisation_name,
  sector_name,
  is_active,
  created_at,
  updated_at
)
SELECT 
  gen_random_uuid(),
  'D00200',
  'All Documents',
  'all-documents-post-award',
  '8866eced-5c84-4f49-8ceb-41864af9cf5d',
  sector_id,
  organization_id,
  organisation_name,
  sector_name,
  true,
  NOW(),
  NOW()
FROM pages 
WHERE page_id = '8866eced-5c84-4f49-8ceb-41864af9cf5d'
ON CONFLICT DO NOTHING;

-- Insert Email Management for Contracts Post Award (if not exists)
INSERT INTO pages (
  page_id,
  page_prefix,
  page_name,
  page_slug,
  parent_page_id,
  sector_id,
  organization_id,
  organisation_name,
  sector_name,
  is_active,
  created_at,
  updated_at
)
SELECT 
  gen_random_uuid(),
  'E03010',
  'Email Management',
  'email-management-post-award',
  '8866eced-5c84-4f49-8ceb-41864af9cf5d',
  sector_id,
  organization_id,
  organisation_name,
  sector_name,
  true,
  NOW(),
  NOW()
FROM pages 
WHERE page_id = '8866eced-5c84-4f49-8ceb-41864af9cf5d'
ON CONFLICT DO NOTHING;

-- Step 4: Verify the hierarchy structure
SELECT 
  p1.page_name as parent_page,
  p1.page_id as parent_id,
  p2.page_name as child_page,
  p2.page_id as child_id
FROM pages p1
LEFT JOIN pages p2 ON p1.page_id = p2.parent_page_id
WHERE p1.page_name LIKE '%Contract%'
ORDER BY p1.page_name, p2.page_name;

-- Display the complete contracts hierarchy
WITH RECURSIVE page_hierarchy AS (
  -- Base case: top-level contracts pages
  SELECT 
    page_id,
    page_name,
    parent_page_id,
    0 as level,
    page_name as path
  FROM pages 
  WHERE page_name = 'Contracts' AND parent_page_id IS NULL
  
  UNION ALL
  
  -- Recursive case: child pages
  SELECT 
    p.page_id,
    p.page_name,
    p.parent_page_id,
    ph.level + 1,
    ph.path || ' > ' || p.page_name
  FROM pages p
  INNER JOIN page_hierarchy ph ON p.parent_page_id = ph.page_id
  WHERE ph.level < 3  -- Prevent infinite recursion
)
SELECT 
  REPEAT('  ', level) || page_name as hierarchy,
  page_id,
  level
FROM page_hierarchy
ORDER BY path, level;
