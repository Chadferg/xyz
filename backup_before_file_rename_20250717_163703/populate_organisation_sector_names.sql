-- Update organisation_name
UPDATE public.pages
SET organisation_name = (
    SELECT name
    FROM public.companies
    WHERE companies.id = pages.organization_id
)
WHERE organization_id IS NOT NULL;

-- Update sector_name
UPDATE public.pages
SET sector_name = (
    SELECT sector_name
    FROM public.sectors
    WHERE sectors.sector_id = pages.sector_id
)
WHERE sector_id IS NOT NULL;
