-- Populate parent_page_id relationships based on the accordion structure
-- This script creates missing parent pages and establishes correct hierarchical relationships

-- Begin transaction to ensure atomicity
BEGIN;

-- Clear any existing parent relationships to start fresh
UPDATE public.pages SET parent_page_id = NULL, display_order = NULL;

-- First, create missing parent pages that are needed for the hierarchy

-- 1. Create Contracts parent page (00400) if it doesn't exist
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT '00400', 'Contracts', 'contracts', 
       (SELECT sector_id FROM public.pages WHERE page_prefix = '00425' LIMIT 1),
       (SELECT organization_id FROM public.pages WHERE page_prefix = '00425' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.pages WHERE page_prefix = '00400');

-- 2. Create Directors parent page (use a different prefix since 00875 exists as Sales)
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT '00876', 'Directors', 'directors',
       (SELECT sector_id FROM public.pages WHERE page_prefix = '00880' LIMIT 1),
       (SELECT organization_id FROM public.pages WHERE page_prefix = '00880' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.pages WHERE page_prefix = '00876');

-- 3. Create Design parent page (00800) if it doesn't exist
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT '00800', 'Design', 'design',
       (SELECT sector_id FROM public.pages WHERE page_prefix = '00825' LIMIT 1),
       (SELECT organization_id FROM public.pages WHERE page_prefix = '00825' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.pages WHERE page_prefix = '00800');

-- 4. Create Project Controls parent page (02000) if it doesn't exist
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT '02000', 'Project Controls', 'project-controls',
       (SELECT sector_id FROM public.pages WHERE page_prefix = '02025' LIMIT 1),
       (SELECT organization_id FROM public.pages WHERE page_prefix = '02025' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.pages WHERE page_prefix = '02000');

-- 5. Create Developer subsection page (since 00872 will be the parent, we need a subsection)
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT '00873', 'Developer', 'developer-subsection',
       (SELECT sector_id FROM public.pages WHERE page_prefix = '00872' LIMIT 1),
       (SELECT organization_id FROM public.pages WHERE page_prefix = '00872' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.pages WHERE page_prefix = '00873');

-- Now establish the parent-child relationships:

-- CONTRACTS HIERARCHY
UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00400' LIMIT 1), 
    display_order = 1
WHERE page_prefix = '00425'; -- Pre-award under Contracts

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00400' LIMIT 1), 
    display_order = 2
WHERE page_prefix = '00435'; -- Post-award under Contracts

-- DEVELOPER HIERARCHY  
UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00872' LIMIT 1), 
    display_order = 1
WHERE page_prefix = '00873'; -- Developer subsection under Developer parent

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00872' LIMIT 1), 
    display_order = 2
WHERE page_prefix = '00875'; -- Sales under Developer parent

-- DIRECTORS HIERARCHY
UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00876' LIMIT 1), 
    display_order = 1
WHERE page_prefix = '00880'; -- Board of Directors

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00876' LIMIT 1), 
    display_order = 2
WHERE page_prefix = '00882'; -- Director Construction

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00876' LIMIT 1), 
    display_order = 3
WHERE page_prefix = '00883'; -- Director Contracts

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00876' LIMIT 1), 
    display_order = 4
WHERE page_prefix = '00884'; -- Director Engineering

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00876' LIMIT 1), 
    display_order = 5
WHERE page_prefix = '00889'; -- Director Finance

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00876' LIMIT 1), 
    display_order = 6
WHERE page_prefix = '00885'; -- Director HSE

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00876' LIMIT 1), 
    display_order = 7
WHERE page_prefix = '00886'; -- Director Logistics

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00876' LIMIT 1), 
    display_order = 8
WHERE page_prefix = '00888'; -- Director Procurement

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00876' LIMIT 1), 
    display_order = 9
WHERE page_prefix = '00890'; -- Director Projects

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00876' LIMIT 1), 
    display_order = 10
WHERE page_prefix = '00895'; -- Director Project

-- DESIGN HIERARCHY
UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00800' LIMIT 1), 
    display_order = 1
WHERE page_prefix = '00825'; -- Architectural

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00800' LIMIT 1), 
    display_order = 2
WHERE page_prefix = '00835'; -- Chemical Engineering

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00800' LIMIT 1), 
    display_order = 3
WHERE page_prefix = '00850'; -- Civil Engineering

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00800' LIMIT 1), 
    display_order = 4
WHERE page_prefix = '00860'; -- Electrical Engineering

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00800' LIMIT 1), 
    display_order = 5
WHERE page_prefix = '00870'; -- Mechanical Engineering

-- PROJECT CONTROLS HIERARCHY
UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '02000' LIMIT 1), 
    display_order = 1
WHERE page_prefix = '02025'; -- Quantity Surveying

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '02000' LIMIT 1), 
    display_order = 2
WHERE page_prefix = '02035'; -- Scheduling

-- INFORMATION TECHNOLOGY HIERARCHY
UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '02050' LIMIT 1), 
    display_order = 1
WHERE page_prefix = '00165'; -- UI Settings

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '02050' LIMIT 1), 
    display_order = 2
WHERE page_prefix = '00155'; -- User Management

-- Commit the transaction
COMMIT;

-- Verification query to check the results
SELECT 
    p.page_prefix,
    p.page_name,
    parent.page_prefix as parent_prefix,
    parent.page_name as parent_name,
    p.display_order
FROM public.pages p
LEFT JOIN public.pages parent ON p.parent_page_id = parent.page_id
WHERE p.parent_page_id IS NOT NULL
ORDER BY parent.page_prefix, p.display_order;

-- HEALTH HIERARCHY
UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01400' LIMIT 1), 
    display_order = 1
WHERE page_prefix = '03010'; -- Email Management under Health

UPDATE public.pages 
SET parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01400' LIMIT 1), 
    display_order = 2
WHERE page_prefix = '00900'; -- Document Control under Health
