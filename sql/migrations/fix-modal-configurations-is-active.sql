-- Add missing is_active column to modal_configurations table
ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Verify the change
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
ORDER BY ordinal_position;
