-- Fix missing columns in modal_configurations table
-- Simple version without complex DO blocks

-- Add created_by column if it doesn't exist
ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS created_by uuid;

-- Add created_at column if it doesn't exist
ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Add updated_at column if it doesn't exist
ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Add updated_by column if it doesn't exist
ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS updated_by uuid;

-- Create or replace the update trigger function
CREATE OR REPLACE FUNCTION update_modal_configurations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger for updated_at if it doesn't exist
DROP TRIGGER IF EXISTS update_modal_configurations_updated_at ON public.modal_configurations;
CREATE TRIGGER update_modal_configurations_updated_at
    BEFORE UPDATE ON public.modal_configurations
    FOR EACH ROW
    EXECUTE FUNCTION update_modal_configurations_updated_at();

-- Verify the changes
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
ORDER BY ordinal_position;
