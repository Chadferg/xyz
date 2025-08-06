-- Fix numbering patterns to use PostgreSQL-compatible formatting
-- The issue is that {sequence:03d} is Python-style formatting
-- PostgreSQL uses different formatting syntax

-- Update all numbering patterns to use simple placeholders
UPDATE document_types_by_discipline 
SET numbering_pattern = REPLACE(numbering_pattern, '{sequence:03d}', '{sequence}')
WHERE numbering_pattern LIKE '%{sequence:03d}%';

-- Verify the changes
SELECT 
    discipline_code,
    document_type_code,
    numbering_pattern,
    numbering_explanation
FROM document_types_by_discipline 
WHERE discipline_code = '00435'
ORDER BY document_type_code;
