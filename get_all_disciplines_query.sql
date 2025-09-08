-- Query to get all available disciplines from your system
-- This will help us see what the 45 disciplines are

SELECT
    id,
    name,
    code,
    slug
FROM disciplines
ORDER BY code;

-- Alternative approach if disciplines table doesn't exist
-- Check if there's discipline data in other tables
SELECT DISTINCT
    json_array_elements_text(disciplines)::text as discipline
FROM governance_document_templates
WHERE disciplines IS NOT NULL AND disciplines != '[]'::jsonb
ORDER BY discipline;
