-- SQL Script to Move Core System Pages to Global Sector
-- This script moves Email Management (03010), Document Control (00900), 
-- and Information Technology (02050) to the Global sector so they are 
-- available to all organizations.

BEGIN;

-- Get the Global sector UUID
-- From the CSV data: Global sector is '02477804-5d5b-416f-9068-33db504807b9'

-- Move Email Management (03010) to Global sector
UPDATE public.pages 
SET sector_id = '02477804-5d5b-416f-9068-33db504807b9',
    organization_id = 'org-organisations-all-uuid',
    updated_at = NOW()
WHERE page_prefix = '03010' 
  AND page_name = 'Email Management';

-- Move Document Control (00900) to Global sector  
UPDATE public.pages 
SET sector_id = '02477804-5d5b-416f-9068-33db504807b9',
    organization_id = 'org-organisations-all-uuid',
    updated_at = NOW()
WHERE page_prefix = '00900' 
  AND page_name = 'Document Control';

-- Move Information Technology (02050) to Global sector
UPDATE public.pages 
SET sector_id = '02477804-5d5b-416f-9068-33db504807b9',
    organization_id = 'org-organisations-all-uuid',
    updated_at = NOW()
WHERE page_prefix = '02050' 
  AND page_name = 'Information Technology';

-- Also move any child pages of Information Technology to Global sector
UPDATE public.pages 
SET sector_id = '02477804-5d5b-416f-9068-33db504807b9',
    organization_id = 'org-organisations-all-uuid',
    updated_at = NOW()
WHERE parent_page_id = (
    SELECT page_id FROM public.pages 
    WHERE page_prefix = '02050' AND page_name = 'Information Technology'
);

-- Verify the changes
SELECT 
    p.page_prefix,
    p.page_name,
    p.sector_id,
    organization_id,
    s.sector_name
FROM public.pages p
LEFT JOIN public.sectors s ON p.sector_id = s.sector_id
WHERE p.page_prefix IN ('03010', '00900', '02050')
   OR p.parent_page_id = (
       SELECT page_id FROM public.pages 
       WHERE page_prefix = '02050' AND page_name = 'Information Technology'
   )
ORDER BY p.page_prefix;

COMMIT;

-- Expected Results:
-- - Email Management (03010) should now be in Global sector
-- - Document Control (00900) should now be in Global sector  
-- - Information Technology (02050) should now be in Global sector
-- - Any subsections of IT should also be in Global sector
-- - All should have organization_id = 'org-organisations-all-uuid'
-- - This makes them available to all organizations
