-- Migration: Add missing columns to scope_of_work table (SAFE VERSION)
-- This adds the AI generation context fields that were missing

-- Only run this if you ALREADY have a scope_of_work table
-- If you don't have the table, run: \i sql/create-scope-of-work-table.sql

-- Add AI context generation fields
ALTER TABLE public.scope_of_work
ADD COLUMN IF NOT EXISTS additional_context TEXT,
ADD COLUMN IF NOT EXISTS project_specifications TEXT,
ADD COLUMN IF NOT EXISTS compliance_requirements TEXT,
ADD COLUMN IF NOT EXISTS reference_urls TEXT,
ADD COLUMN IF NOT EXISTS reference_documents TEXT;

-- Add content and metadata fields if not already present
ALTER TABLE public.scope_of_work
ADD COLUMN IF NOT EXISTS content TEXT,
ADD COLUMN IF NOT EXISTS draft_saved BOOLEAN DEFAULT FALSE;

-- Ensure we have the category column
ALTER TABLE public.scope_of_work
ADD COLUMN IF NOT EXISTS category VARCHAR(50);

-- Rebuild indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_scope_of_work_project ON public.scope_of_work USING btree (project_id);
CREATE INDEX IF NOT EXISTS idx_scope_of_work_assigned_to ON public.scope_of_work USING btree (assigned_to);
CREATE INDEX IF NOT EXISTS idx_scope_of_work_status ON public.scope_of_work USING btree (status);
CREATE INDEX IF NOT EXISTS idx_scope_of_work_type ON public.scope_of_work USING btree (scope_type);
CREATE INDEX IF NOT EXISTS idx_scope_of_work_priority ON public.scope_of_work USING btree (priority);
CREATE INDEX IF NOT EXISTS idx_scope_of_work_created_at ON public.scope_of_work USING btree (created_at);

-- Create or replace the trigger function (safe version)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Only drop and recreate trigger if update_at column exists
DO $$
BEGIN
    -- Check if we're dealing with a scope_of_work table that already has these columns
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'scope_of_work'
          AND column_name = 'updated_at'
    ) THEN
        -- Safe drop - won't error if trigger doesn't exist
        DROP TRIGGER IF EXISTS update_scope_of_work_updated_at ON public.scope_of_work;

        -- Recreate the trigger
        CREATE TRIGGER update_scope_of_work_updated_at
            BEFORE UPDATE ON public.scope_of_work
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();

        RAISE NOTICE 'Updated trigger on scope_of_work table';
    ELSE
        RAISE NOTICE 'No updated_at column found - not creating trigger';
    END IF;
EXCEPTION
    WHEN others THEN
        RAISE NOTICE 'Trigger update skipped due to: %', SQLERRM;
END $$;
