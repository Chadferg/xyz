-- Complete SQL Script to Fix Accordion Relationships
-- This script adds missing Email Management (03010) and Document Control (00900) relationships
-- Based on analysis of UI mappings vs current database state

BEGIN;

-- First, let's get the page_ids for Email Management and Document Control
-- Email Management: page_prefix = '03010'
-- Document Control: page_prefix = '00900'

-- Add Email Management (03010) and Document Control (00900) as children to main sections
-- Note: Since page_prefix has a UNIQUE constraint, we need to create unique prefixes for each parent relationship
-- We'll use a pattern like '03010-parent_prefix' to ensure uniqueness

-- 1. Administration (00102)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
    '00900',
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
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 3. Construction (00300)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 4. Environmental (01000)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 5. Ethics (01100)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 6. Finance (01200)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 7. Governance (01300)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 8. Health (01400)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 9. Human Resources (01500)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 10. Local Content (01600)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 11. Logistics (01700)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 12. Legal (01750)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 13. Operations (01800)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 14. Other Parties (01850)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 15. Procurement (01900)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 16. Information Technology (02050)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 17. Inspection (02075)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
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
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 18. Public Relations (02100)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '02100'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '02100'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 19. Quality Assurance (02200)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '02200'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '02200'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 20. Quality Control (02250)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '02250'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '02250'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 21. Safety (02400)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '02400'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '02400'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 22. Security (02500)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '02500'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '02500'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- 23. Landscaping (03000)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '03000'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '03000'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Add relationships for subsections

-- Design subsections (00825, 00835, 00850, 00860, 00870)
-- Architectural (00825)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00825'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00825'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Chemical Engineering (00835)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00835'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00835'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Civil Engineering (00850)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00850'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00850'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Electrical Engineering (00860)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00860'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00860'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Mechanical Engineering (00870)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00870'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00870'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Director subsections - Add Email Management and Document Control to all director pages
-- Board of Directors (00880)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00880'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00880'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Director Construction (00882)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00882'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00882'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Director Contracts (00883)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00883'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00883'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Director Engineering (00884)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00884'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00884'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Director HSE (00885)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00885'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00885'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Director Logistics (00886)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00886'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00886'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Director Procurement (00888)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00888'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00888'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Director Finance (00889)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00889'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00889'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Director Projects (00890)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00890'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00890'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Director Project (00895)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00895'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00895'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Contract subsections
-- Pre-award (00425)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00425'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00425'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Post-award (00435)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00435'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00435'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Developer subsections
-- Developer (00873)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00873'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00873'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

-- Sales (00875)
INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '03010',
    'Email Management',
    'email-management',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    10
FROM public.pages 
WHERE page_prefix = '00875'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

INSERT INTO public.pages (page_id, page_prefix, page_name, page_slug, sector_id, organization_id, created_at, updated_at, parent_page_id, display_order)
SELECT 
    gen_random_uuid(),
    '00900',
    'Document Control',
    'document-control',
    sector_id,
    organization_id,
    NOW(),
    NOW(),
    page_id,
    11
FROM public.pages 
WHERE page_prefix = '00875'
ON CONFLICT (page_prefix, parent_page_id) DO NOTHING;

COMMIT;
