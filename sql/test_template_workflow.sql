-- SIMPLIFIED TEST VERSION - Run this first to verify form_templates structure
-- This will help us understand what columns exist and what we're missing

-- 1. Check what columns currently exist in form_templates
SELECT 'Checking form_templates table structure...' as status;

-- List all columns in form_templates
SELECT
    'Available columns in form_templates:' as info,
    string_agg(column_name::text, ', ' ORDER BY ordinal_position) as columns
FROM information_schema.columns
WHERE table_name = 'form_templates' AND table_schema = 'public';

-- 2. Add missing columns if they don't exist
DO $$
DECLARE
    missing_columns TEXT[] := ARRAY['status', 'is_active'];
    col TEXT;
BEGIN
    RAISE NOTICE 'Checking for missing columns...';

    FOREACH col IN ARRAY missing_columns LOOP
        IF NOT EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_name = 'form_templates'
            AND column_name = col
            AND table_schema = 'public'
        ) THEN
            CASE col
                WHEN 'status' THEN
                    EXECUTE 'ALTER TABLE form_templates ADD COLUMN status TEXT DEFAULT ''draft''';
                    RAISE NOTICE 'Added column: status';
                WHEN 'is_active' THEN
                    EXECUTE 'ALTER TABLE form_templates ADD COLUMN is_active BOOLEAN DEFAULT true';
                    RAISE NOTICE 'Added column: is_active';
            END CASE;
        ELSE
            RAISE NOTICE 'Column already exists: %', col;
        END IF;
    END LOOP;
END $$;

-- 3. Check the updated structure
SELECT
    'Updated columns in form_templates:' as info,
    string_agg(column_name::text, ', ' ORDER BY ordinal_position) as columns
FROM information_schema.columns
WHERE table_name = 'form_templates' AND table_schema = 'public';

-- 4. Now try a safe test insertion with only existing columns
SELECT 'Testing template insertion with available columns...' as test;

-- First, let's see what columns we can use for insertion
DO $$
DECLARE
    col_list TEXT;
BEGIN
    -- Build INSERT statement with available columns only
    SELECT string_agg(column_name::text, ', ') INTO col_list
    FROM information_schema.columns
    WHERE table_name = 'form_templates'
    AND table_schema = 'public'
    AND column_name IN ('name', 'description', 'category', 'schema', 'organization_id', 'status', 'is_active');

    IF col_list LIKE '%is_active%' AND col_list LIKE '%status%' THEN
        -- Safe to do full insertion
        EXECUTE $$
            INSERT INTO form_templates (name, description, category, schema, organization_id, status, is_active)
            SELECT 'Test Project Template', 'Test template for project workflow',
                   'procurement'::text,
                   '{"template_info": {"name": "Test", "type": "purchase_order" }, "sections":[] }'::jsonb,
                   o.id, 'approved', true
            FROM organizations o LIMIT 1
            ON CONFLICT DO NOTHING
        $$;
        RAISE NOTICE 'Full test insertion completed';
    ELSE
        -- Fallback to minimal insertion
        EXECUTE $$
            INSERT INTO form_templates (name, description, category, schema, organization_id)
            SELECT 'Test Project Template', 'Test template for project workflow',
                   'procurement'::text,
                   '{"template_info": {"name": "Test", "type": "purchase_order" }, "sections":[] }'::jsonb,
                   o.id
            FROM organizations o LIMIT 1
            ON CONFLICT DO NOTHING
        $$;
        RAISE NOTICE 'Minimal test insertion completed';
    END IF;
END $$;

-- 5. Count existing templates
SELECT
    'Current template count:' as result,
    COUNT(*) as total_templates
FROM form_templates;

-- If this runs without errors, we know the structure is now compatible
-- Then you can run the full create_project_template_workflow.sql
