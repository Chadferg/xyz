-- Add missing modal_type column to modal_configurations table
ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS modal_type TEXT DEFAULT 'agent';

-- Update existing records to have a modal_type
UPDATE public.modal_configurations 
SET modal_type = 'agent' 
WHERE modal_type IS NULL;

-- Add index for modal_type
CREATE INDEX IF NOT EXISTS idx_modal_configurations_modal_type 
ON public.modal_configurations(modal_type);

-- Verify the change
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
ORDER BY ordinal_position;
