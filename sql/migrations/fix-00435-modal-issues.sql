-- Fix modal configuration issues for page 00435
-- Run this SQL script to address all modal-related issues

-- 1. Ensure modal_configurations table has all required columns
DO $$
BEGIN
    -- Create table if it doesn't exist
    IF NOT EXISTS (SELECT FROM information_schema.tables 
                   WHERE table_schema = 'public' 
                   AND table_name = 'modal_configurations') THEN
        CREATE TABLE public.modal_configurations (
            id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
            created_at timestamp with time zone DEFAULT now(),
            updated_at timestamp with time zone DEFAULT now(),
            modal_key TEXT,
            display_name TEXT,
            component_path TEXT,
            description TEXT,
            target_page_prefix TEXT,
            modal_type TEXT DEFAULT 'agent',
            is_active BOOLEAN DEFAULT true,
            created_by uuid,
            updated_by uuid
        );
    END IF;
END $$;

-- 2. Add missing columns
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS modal_key TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS display_name TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS component_path TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS description TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS target_page_prefix TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS modal_type TEXT DEFAULT 'agent';

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS created_by uuid;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS updated_by uuid;

-- 3. Ensure unique constraint on modal_key (handle duplicates first)
-- First, handle any existing duplicates
UPDATE public.modal_configurations 
SET modal_key = modal_key || '_' || id::text
WHERE id IN (
    SELECT id FROM (
        SELECT id, modal_key, ROW_NUMBER() OVER (PARTITION BY modal_key ORDER BY created_at) as rn
        FROM public.modal_configurations
        WHERE modal_key IS NOT NULL
    ) t
    WHERE rn > 1
);

-- 4. Add unique constraint
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'modal_configurations_modal_key_key'
    ) THEN
        ALTER TABLE public.modal_configurations 
        ADD CONSTRAINT modal_configurations_modal_key_key UNIQUE (modal_key);
    END IF;
END $$;

-- 5. Register missing modals for page 00435
INSERT INTO public.modal_configurations (
    modal_key, 
    display_name, 
    component_path, 
    description, 
    target_page_prefix, 
    modal_type, 
    is_active
) VALUES 
    ('UpsertFileModal', 'Upload Files Modal', '/pages/00435-contracts-post-award/components/modals/00435-02-UpsertFileModal.js', 'Modal for uploading and processing files in contracts post-award section', '00435', 'upsert', true),
    ('UpsertPdfModal', 'Upload PDF Modal', '/pages/00435-contracts-post-award/components/modals/00435-02-UpsertPdfModal.js', 'Modal for uploading PDF documents', '00435', 'upsert', true),
    ('UpsertUrlModal', 'Upload URL Modal', '/pages/00435-contracts-post-award/components/modals/00435-02-UpsertUrlModal.js', 'Modal for processing URLs', '00435', 'upsert', true)
ON CONFLICT (modal_key) DO NOTHING;

-- 6. Verify the fixes
SELECT 
    'Modal configurations for page 00435:' as status,
    modal_key,
    display_name,
    modal_type,
    is_active
FROM public.modal_configurations
WHERE target_page_prefix = '00435'
ORDER BY modal_key;

-- 7. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_modal_configurations_modal_key ON public.modal_configurations(modal_key);
CREATE INDEX IF NOT EXISTS idx_modal_configurations_target_page_prefix ON public.modal_configurations(target_page_prefix);
CREATE INDEX IF NOT EXISTS idx_modal_configurations_is_active ON public.modal_configurations(is_active);

-- 8. Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_modal_configurations_updated_at ON public.modal_configurations;
CREATE TRIGGER update_modal_configurations_updated_at
    BEFORE UPDATE ON public.modal_configurations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 9. Verify table structure
SELECT 
    'Table verification complete' as message,
    COUNT(*) as total_modals,
    COUNT(CASE WHEN target_page_prefix = '00435' THEN 1 END) as page_00435_modals
FROM public.modal_configurations;

SELECT 'Fixes completed successfully!' as completion_status;
