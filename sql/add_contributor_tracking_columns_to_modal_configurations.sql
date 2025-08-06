-- SQL script to add contributor tracking columns to the modal_configurations table

-- Add created_by column to track who created the modal configuration
ALTER TABLE public.modal_configurations
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.contributors(id) ON DELETE SET NULL;

-- Add updated_by column to track who last updated the modal configuration
ALTER TABLE public.modal_configurations
ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES public.contributors(id) ON DELETE SET NULL;

-- Add comments to the new columns for clarity
COMMENT ON COLUMN public.modal_configurations.created_by IS 'Reference to the contributor who created this modal configuration';
COMMENT ON COLUMN public.modal_configurations.updated_by IS 'Reference to the contributor who last updated this modal configuration';

-- Update existing records to have NULL values for the new columns (safe default)
UPDATE public.modal_configurations 
SET created_by = NULL, updated_by = NULL 
WHERE created_by IS NULL OR updated_by IS NULL;

-- Add indexes for better performance on the new foreign key columns
CREATE INDEX IF NOT EXISTS idx_modal_configurations_created_by ON public.modal_configurations(created_by);
CREATE INDEX IF NOT EXISTS idx_modal_configurations_updated_by ON public.modal_configurations(updated_by);

-- Optional: Add a trigger to automatically update the updated_by column
-- This would require a function to set the current user ID
/*
CREATE OR REPLACE FUNCTION public.set_updated_by()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_by = auth.uid(); -- This assumes you have a way to get the current user ID
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_modal_configurations_updated_by
    BEFORE UPDATE ON public.modal_configurations
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_by();
*/

SELECT 'Added contributor tracking columns to modal_configurations table';
