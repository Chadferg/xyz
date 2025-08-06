-- Add a temporary column to store the integer organization ID
ALTER TABLE public.pages
ADD COLUMN IF NOT EXISTS organization_id_int INTEGER;

-- Update the temporary column with the integer values from the organization_id column
UPDATE public.pages
SET organization_id_int = (SELECT id FROM public.companies WHERE companies.id::TEXT = pages.organization_id);

-- Drop the original organization_id column
ALTER TABLE public.pages
DROP COLUMN IF EXISTS organization_id;

-- Rename the temporary column to organization_id
ALTER TABLE public.pages
RENAME COLUMN organization_id_int TO organization_id;

-- Add a foreign key constraint to the organization_id column
ALTER TABLE public.pages
ADD CONSTRAINT fk_pages_companies
FOREIGN KEY (organization_id)
REFERENCES public.companies(id);
