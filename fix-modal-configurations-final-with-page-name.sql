-- FINAL COMPLETE fix for modal_configurations table schema
-- This addresses the specific error: "Could not find the 'page_name' column"
-- Based on server-side API analysis and CSV data

-- First, let's check if the table exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables 
                   WHERE table_schema = 'public' 
                   AND table_name = 'modal_configurations') THEN
        -- Create the table if it doesn't exist
        CREATE TABLE public.modal_configurations (
            id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
            created_at timestamp with time zone DEFAULT now(),
            updated_at timestamp with time zone DEFAULT now()
        );
    END IF;
END $$;

-- Add all missing columns that are expected by the modal creation process
-- Core identification columns
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS modal_key TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS display_name TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS component_path TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS description TEXT;

-- Page and integration columns (CRITICAL - these were missing!)
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS target_page_prefix TEXT;

-- ⚠️ CRITICAL MISSING COLUMN - This is what caused the error!
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS page_name TEXT;

-- Additional page-related columns
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS page_prefix TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS chatbot_id TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS integration_type TEXT DEFAULT 'None';

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS interaction_style TEXT DEFAULT 'Modal';

-- State and configuration columns
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS is_legacy BOOLEAN DEFAULT false;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS target_state TEXT DEFAULT 'active';

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS sector TEXT;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS sector_id TEXT;

-- Audit columns (these are critical for the modal creation API)
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS created_by uuid;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS updated_by uuid;

-- Status and management columns
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Flexible data columns
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- Modal type column (important for the creation process)
ALTER TABLE public.modal_configurations 
ADD COLUMN IF NOT EXISTS modal_type TEXT DEFAULT 'agent';

-- Add foreign key constraints for audit columns
DO $$
BEGIN
    -- Add foreign key for created_by if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'modal_configurations_created_by_fkey'
    ) THEN
        ALTER TABLE public.modal_configurations 
        ADD CONSTRAINT modal_configurations_created_by_fkey 
        FOREIGN KEY (created_by) REFERENCES auth.users(id);
    END IF;
    
    -- Add foreign key for updated_by if it doesn't exist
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
CREATE INDEX IF NOT EXISTS idx_modal_configurations_modal_key 
ON public.modal_configurations(modal_key);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_page_name 
ON public.modal_configurations(page_name);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_page_prefix 
ON public.modal_configurations(page_prefix);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_target_page_prefix 
ON public.modal_configurations(target_page_prefix);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_is_active 
ON public.modal_configurations(is_active);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_modal_type 
ON public.modal_configurations(modal_type);

CREATE INDEX IF NOT EXISTS idx_modal_configurations_created_by 
ON public.modal_configurations(created_by);

-- Add updated_at trigger for automatic timestamp updates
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

-- Verify the complete schema
SELECT 
    'modal_configurations table schema verification:' as status;

SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
ORDER BY ordinal_position;

-- Test the modal creation payload structure based on server API
SELECT 'Testing modal creation payload compatibility (server API requirements)...' as test_status;

-- Show expected columns for modal creation based on server code analysis
SELECT 'Expected columns for modal creation (from server API):' as info;
SELECT unnest(ARRAY[
    'id', 'modal_key', 'display_name', 'component_path', 'description',
    'target_page_prefix', 'page_name', 'page_prefix', 'chatbot_id', 
    'integration_type', 'interaction_style', 'is_legacy', 'created_at', 
    'updated_at', 'target_state', 'sector', 'sector_id', 'created_by', 
    'updated_by', 'is_active', 'is_deleted', 'sort_order', 'tags', 
    'metadata', 'modal_type'
]) as expected_column;

-- Check which columns exist (updated list including page_name)
SELECT 
    CASE 
        WHEN column_name IN (
            'id', 'modal_key', 'display_name', 'component_path', 'description',
            'target_page_prefix', 'page_name', 'page_prefix', 'chatbot_id', 
            'integration_type', 'interaction_style', 'is_legacy', 'created_at', 
            'updated_at', 'target_state', 'sector', 'sector_id', 'created_by', 
            'updated_by', 'is_active', 'is_deleted', 'sort_order', 'tags', 
            'metadata', 'modal_type'
        ) THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status,
    column_name
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'modal_configurations'
ORDER BY column_name;

-- Show the specific server API payload that was failing
SELECT 'Server API payload structure that was failing:' as api_info;
SELECT 'The server tries to insert these fields:' as payload_info;
SELECT unnest(ARRAY[
    'modal_key: modalName',
    'component_path: componentPath', 
    'modal_type: modalType',
    'page_prefix: pagePrefix',
    'page_name: pageName  <-- THIS WAS MISSING!',
    'description: description',
    'is_active: true',
    'created_by: contributorId'
]) as server_payload_field;

SELECT 'Schema fix completed! The page_name column and all other required columns have been added.' as completion_status;
