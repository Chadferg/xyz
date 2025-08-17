-- SQL script to populate missing EPCM pages in the database
-- Based on the documentation in docs/1300_0000_PAGE_LIST.md
-- This script will only insert pages that don't already exist

-- First, let's get the sector_id for EPCM sector
-- From the frontend config: 'epcm-sector-uuid' 
-- But we need the actual UUID from the database
-- Based on the sector config, EPCM sector_id should be: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'

-- Organization IDs from the API response:
-- "Organizations - All": "54d732f6-99a1-4da1-9eaa-fdc1ac2661a1"
-- "Organizations - EPCM": "90cd635a-380f-4586-a3b7-a09103b6df94"

-- Insert missing EPCM pages (0200-9999 range) - only if they don't already exist
-- These are the pages documented in PAGE_LIST.md but missing from the database

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00425', 'Contracts Pre-Award', 'contracts-pre-award', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00425'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00825', 'Architectural', 'architectural', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00825'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00835', 'Chemical Engineering', 'chemical-engineering', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00835'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00872', 'Developer', 'developer', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00872'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00875', 'Sales', 'sales', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00875'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00880', 'Board of Directors', 'board-of-directors', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00880'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00882', 'Director: Construction', 'director-construction', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00882'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00883', 'Director: Contracts', 'director-contracts', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00883'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00884', 'Director: Engineering', 'director-engineering', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00884'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00884-1', 'Director: Finance', 'director-finance', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00884-1'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00885', 'Director: HSE', 'director-hse', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00885'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00886', 'Director: Logistics', 'director-logistics', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00886'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00888', 'Director: Procurement', 'director-procurement', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00888'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00890', 'Director: Projects', 'director-projects', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00890'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00895', 'Director: Project', 'director-project', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00895'
);

-- Additional EPCM Pages (Not in Accordion Structure)
INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01000', 'Environmental', 'environmental', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01000'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01100', 'Ethics', 'ethics', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01100'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01200', 'Finance', 'finance', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01200' AND page_name = 'Finance' AND page_prefix != '1200'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01300', 'Governance', 'governance', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01300'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01400', 'Health', 'health', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01400'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01500', 'Human Resources', 'human-resources', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01500' AND page_name = 'Human Resources' AND page_prefix != '1500'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01600', 'Local Content', 'local-content', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01600'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01700', 'Logistics', 'logistics', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01700'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01750', 'Legal', 'legal', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01750'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01800', 'Operations', 'operations', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01800'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01850', 'Other Parties', 'other-parties', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01850'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '01900', 'Procurement', 'procurement', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '01900' AND page_name = 'Procurement' AND page_prefix != '1900'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '02000', 'Project Controls', 'project-controls', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '02000'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '02025', 'Quantity Surveying', 'quantity-surveying', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '02025'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '02035', 'Scheduling', 'scheduling', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '02035'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '02075', 'Inspection', 'inspection', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '02075'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '02100', 'Public Relations', 'public-relations', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '02100'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '02200', 'Quality Assurance', 'quality-assurance', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '02200'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '02250', 'Quality Control', 'quality-control', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '02250'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '02400', 'Safety', 'safety', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '02400' AND page_name = 'Safety' AND page_prefix != '2400'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '02500', 'Security', 'security', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '02500'
);

INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '03000', 'Landscaping', 'landscaping', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '03000'
);

-- Process Engineering
INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00871', 'Process Engineering', 'process-engineering', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00871'
);

-- Sundry
INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00877', 'Sundry', 'sundry', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00877'
);

-- Additional Director Pages
INSERT INTO public.pages (
    page_prefix, 
    page_name, 
    page_slug, 
    sector_id, 
    organisation_name,
    sector_name
) 
SELECT '00889', 'Director: Finance Additional', 'director-finance-additional', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organizations - EPCM', 'Engineering Procurement Construction Management'
WHERE NOT EXISTS (
    SELECT 1 FROM public.pages WHERE page_prefix = '00889'
);

-- Assign pages to organizations
-- First, assign to "Organizations - All" for broader access
UPDATE public.pages 
SET organization_id = (
    SELECT id FROM public.organizations WHERE name = 'Organizations - All'
)
WHERE sector_id = 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
AND organization_id IS NULL;

-- Create indexes for better performance (if they don't exist)
CREATE INDEX IF NOT EXISTS idx_pages_sector_id ON public.pages (sector_id);
CREATE INDEX IF NOT EXISTS idx_pages_organization_id ON public.pages (organization_id);
CREATE INDEX IF NOT EXISTS idx_pages_page_prefix ON public.pages (page_prefix);

-- Verify the insertions
SELECT COUNT(*) as total_pages FROM public.pages;
SELECT COUNT(*) as epcm_pages FROM public.pages WHERE sector_id = 'd823e44c-844b-4a2e-9b10-9356d497dc2b';
SELECT page_prefix, page_name, organisation_name 
FROM public.pages 
WHERE sector_id = 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
ORDER BY page_prefix;
