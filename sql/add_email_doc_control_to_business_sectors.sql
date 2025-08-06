-- SQL Script to Add Email Management and Document Control to Business Sectors

BEGIN;

-- Add Email Management (E0200) to EPCM sector
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT 'E0200', 'Email Management', 'email-management', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'
WHERE NOT EXISTS (
    SELECT 1
    FROM public.pages
    WHERE page_prefix = 'E0200'
      AND sector_id = 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
      AND organization_id = 'org-organisations-epcm-uuid'
);

-- Add Document Control (D0300) to EPCM sector
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT 'D0300', 'Document Control', 'document-control', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'
WHERE NOT EXISTS (
    SELECT 1
    FROM public.pages
    WHERE page_prefix = 'D0300'
      AND sector_id = 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
      AND organization_id = 'org-organisations-epcm-uuid'
);

-- Add Email Management (E1100) to EPCM sector
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT 'E1100', 'Email Management', 'email-management', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'
WHERE NOT EXISTS (
    SELECT 1
    FROM public.pages
    WHERE page_prefix = 'E1100'
      AND sector_id = 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
      AND organization_id = 'org-organisations-epcm-uuid'
);

-- Add Document Control (D1000) to EPCM sector
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT 'D1000', 'Document Control', 'document-control', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'
WHERE NOT EXISTS (
    SELECT 1
    FROM public.pages
    WHERE page_prefix = 'D1000'
      AND sector_id = 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
      AND organization_id = 'org-organisations-epcm-uuid'
);

-- Add Email Management (E20000) to Contractor sector
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT 'E20000', 'Email Management', 'email-management', sector_id, 'org-organisations-contractor-uuid'
FROM public.sectors
WHERE sector_name = 'Contractor'
ON CONFLICT (page_prefix, sector_id, organization_id) DO NOTHING;

-- Add Document Control (D20000) to Contractor sector
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT 'D20000', 'Document Control', 'document-control', sector_id, 'org-organisations-contractor-uuid'
FROM public.sectors
WHERE sector_name = 'Contractor'
ON CONFLICT (page_prefix, sector_id, organization_id) DO NOTHING;

-- Add Email Management (E30000) to Judicial sector
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT 'E30000', 'Email Management', 'email-management', sector_id, 'org-organisations-judicial-uuid'
FROM public.sectors
WHERE sector_name = 'Judicial'
ON CONFLICT (page_prefix, sector_id, organization_id) DO NOTHING;

-- Add Document Control (D30000) to Judicial sector
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT 'D30000', 'Document Control', 'document-control', sector_id, 'org-organisations-judicial-uuid'
FROM public.sectors
WHERE sector_name = 'Judicial'
ON CONFLICT (page_prefix, sector_id, organization_id) DO NOTHING;

-- Add Email Management (E30000) to Judicial sector
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT 'E30000', 'Email Management', 'email-management', sector_id, 'org-organisations-judicial-uuid'
FROM public.sectors
WHERE sector_name = 'Judicial'
ON CONFLICT (page_prefix, sector_id, organization_id) DO NOTHING;

-- Add Document Control (D30000) to Judicial sector
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id)
SELECT 'D30000', 'Document Control', 'document-control', sector_id, 'org-organisations-judicial-uuid'
FROM public.sectors
WHERE sector_name = 'Judicial'
ON CONFLICT (page_prefix, sector_id, organization_id) DO NOTHING;

-- Verify the changes
SELECT 
    p.page_prefix,
    p.page_name,
    sector_id,
    organization_id,
    s.sector_name
FROM public.pages p
LEFT JOIN public.sectors s ON p.sector_id = s.sector_id
WHERE page_prefix IN ('E0200', 'D0300', 'E20000', 'D20000', 'E30000', 'D30000')
ORDER BY sector_name, page_prefix;

COMMIT;

-- Expected Results:
-- - Email Management (E0300) should exist in EPCM
-- - Document Control (D0200) should exist in EPCM
-- - Email Management (E20000) should exist in Contractor
-- - Document Control (D20000) should exist in Contractor
-- - Email Management (E30000) should exist in Judicial
-- - Document Control (D30000) should exist in Judicial
-- - All should have the correct organization_id for their sector
