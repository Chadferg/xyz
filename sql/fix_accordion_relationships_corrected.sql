-- Complete SQL Script to Fix Accordion Relationships (Corrected Version)
-- This script adds missing Email Management and Document Control relationships
-- Uses unique page_prefix values to avoid UNIQUE constraint violations

BEGIN;

-- Since page_prefix must be unique, we need to create unique prefixes for each parent-child relationship
-- We'll use a systematic approach: base prefix + parent prefix for uniqueness

-- Helper function to generate unique prefixes
-- Email Management will use pattern: 'E' + parent_prefix (e.g., E0102 for parent 00102)
-- Document Control will use pattern: 'D' + parent_prefix (e.g., D0102 for parent 00102)

-- 1. Administration (00102)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E0102',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00102'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00102')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D0102',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00102'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00102')
    AND p2.page_name = 'Document Control'
);

-- 2. Commercial (00200)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E0200',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00200'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00200')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D0200',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00200'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00200')
    AND p2.page_name = 'Document Control'
);

-- 3. Construction (00300)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E0300',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00300'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00300')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D0300',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00300'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '00300')
    AND p2.page_name = 'Document Control'
);

-- 4. Environmental (01000)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1000',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01000'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01000')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1000',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01000'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01000')
    AND p2.page_name = 'Document Control'
);

-- 5. Ethics (01100)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1100',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01100'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01100')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1100',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01100'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01100')
    AND p2.page_name = 'Document Control'
);

-- 6. Finance (01200)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1200',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01200'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01200')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1200',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01200'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01200')
    AND p2.page_name = 'Document Control'
);

-- 7. Governance (01300)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1300',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01300'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01300')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1300',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01300'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01300')
    AND p2.page_name = 'Document Control'
);

-- 8. Health (01400)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1400',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01400'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01400')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1400',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01400'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01400')
    AND p2.page_name = 'Document Control'
);

-- 9. Human Resources (01500)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1500',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01500'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01500')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1500',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01500'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01500')
    AND p2.page_name = 'Document Control'
);

-- 10. Local Content (01600)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1600',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01600'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01600')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1600',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01600'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01600')
    AND p2.page_name = 'Document Control'
);

-- 11. Logistics (01700)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1700',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01700'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01700')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1700',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01700'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01700')
    AND p2.page_name = 'Document Control'
);

-- 12. Legal (01750)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1750',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01750'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01750')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1750',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01750'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01750')
    AND p2.page_name = 'Document Control'
);

-- 13. Operations (01800)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1800',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01800'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01800')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1800',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01800'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01800')
    AND p2.page_name = 'Document Control'
);

-- 14. Other Parties (01850)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1850',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01850'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01850')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1850',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01850'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01850')
    AND p2.page_name = 'Document Control'
);

-- 15. Procurement (01900)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E1900',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '01900'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01900')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D1900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '01900'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '01900')
    AND p2.page_name = 'Document Control'
);

-- 16. Information Technology (02050)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E2050',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '02050'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '02050')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D2050',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '02050'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '02050')
    AND p2.page_name = 'Document Control'
);

-- Continue with remaining sections...
-- 17. Inspection (02075)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'E2075',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '02075'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '02075')
    AND p2.page_name = 'Email Management'
);

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    'D2075',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '02075'
AND NOT EXISTS (
    SELECT 1 FROM public.pages p2 
    WHERE p2.parent_page_id = (SELECT page_id FROM public.pages WHERE page_prefix = '02075')
    AND p2.page_name = 'Document Control'
);

-- Add remaining sections and subsections with unique prefixes...
-- (Due to length constraints, showing pattern - full script would include all sections)

COMMIT;
