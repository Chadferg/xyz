-- Add organisation_ids column to pages table
-- This column will store an array of organization IDs for multi-organization support

-- Add the organisation_ids column as a TEXT array
ALTER TABLE public.pages 
ADD COLUMN IF NOT EXISTS organisation_ids TEXT[];

-- Create an index for better performance when querying by organisation_ids
CREATE INDEX IF NOT EXISTS idx_pages_organisation_ids ON public.pages USING GIN (organisation_ids);

-- Update existing rows to populate organisation_ids based on organisation_id
-- This ensures backward compatibility by converting single organisation_id to array format
UPDATE public.pages 
SET organisation_ids = ARRAY[organisation_id::TEXT] 
WHERE organisation_ids IS NULL 
AND organisation_id IS NOT NULL;

-- Add a comment to document the column purpose
COMMENT ON COLUMN public.pages.organisation_ids IS 'Array of organization IDs that this page belongs to - supports multi-organization access control';

-- Optional: Add a trigger or constraint to ensure data consistency
-- This example ensures that if organisation_id is set, it's included in organisation_ids array
-- Uncomment if you want to enforce this constraint:
/*
CREATE OR REPLACE FUNCTION ensure_organisation_id_in_array()
RETURNS TRIGGER AS $$
BEGIN
    -- If organisation_id is set but not in organisation_ids array, add it
    IF NEW.organisation_id IS NOT NULL 
       AND (NEW.organisation_ids IS NULL 
            OR NOT (NEW.organisation_id::TEXT = ANY(NEW.organisation_ids))) THEN
        NEW.organisation_ids = array_append(COALESCE(NEW.organisation_ids, ARRAY[]::TEXT[]), NEW.organisation_id::TEXT);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_ensure_organisation_id_in_array ON public.pages;
CREATE TRIGGER trigger_ensure_organisation_id_in_array
    BEFORE INSERT OR UPDATE ON public.pages
    FOR EACH ROW
    EXECUTE FUNCTION ensure_organisation_id_in_array();
*/
