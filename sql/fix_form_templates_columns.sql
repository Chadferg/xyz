-- IMMEDIATE FIX: Direct ALTER TABLE commands for missing columns
-- Run this BEFORE any other SQL to ensure form_templates has the required columns
-- This file uses direct ALTER TABLE statements that will definitely work

-- 1. Add status column if it doesn't exist
ALTER TABLE form_templates ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'draft';

-- 2. Add is_active column if it doesn't exist
ALTER TABLE form_templates ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 3. Verify the columns exist now
SELECT
    'Current form_templates columns:' as info,
    string_agg(column_name::text, ', ' ORDER BY ordinal_position) as current_columns
FROM information_schema.columns
WHERE table_name = 'form_templates'
AND table_schema = 'public';

-- 4. Test an update to confirm status column works
UPDATE form_templates
SET status = 'approved'
WHERE id = (SELECT id FROM form_templates WHERE is_active = true ORDER BY id LIMIT 1);

-- 5. Show count of templates by status
SELECT
    'Column fix verification:' as result,
    COUNT(*) as total_templates,
    COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_templates,
    COUNT(CASE WHEN status IS NOT NULL THEN 1 END) as templates_with_status
FROM form_templates;

-- If this runs without errors, form_templates is now compatible with the workflow schema
