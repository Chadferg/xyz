-- Complete schema fix for modal_configurations table
-- Based on CSV analysis and API endpoint requirements

-- Add all missing columns that might be expected by the API
ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Add any other potentially missing columns based on common patterns
ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;

ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS tags TEXT[];

ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- Ensure all standard audit columns exist
ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS created_by uuid;

ALTER TABLE IF EXISTS public.modal_configurations 
ADD COLUMN IF NOT EXISTS updated_by uuid;

-- Add foreign key constraints if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'modal_configurations_created_by_fkey'
    ) THEN
        ALTER TABLE public.modal_configurations 
        ADD CONSTRAINT modal_configurations_created_by_fkey 
        FOREIGN KEY (created_by) REFERENCES auth.users(id);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'modal_configurations_updated_by_fkey'
    ) THEN
        ALTER TABLE public.modal_configurations 
        ADD CONSTRAINT modal_configurations_updated_by_fkey 
        FOREIGN KEY (updated_by) REFERENCES auth.users(id);
    END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_modal_configurations_is_active 
ON public.modal_configurations(is_active);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_target_page_prefix 
ON public.modal_configurations(target_page_prefix);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_modal_key 
ON public.modal_configurations(modal_key);

-- Verify the complete schema
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
ORDER BY ordinal_position;
