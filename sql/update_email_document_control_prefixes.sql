-- First, we need to expand the page_prefix column to accommodate 6-character prefixes
-- This is necessary to support the full format like E00200, D00300

-- Step 1: Alter the column to allow 6 characters
ALTER TABLE pages ALTER COLUMN page_prefix TYPE VARCHAR(6);

-- Step 2: Update Email Management prefixes to 6-digit format
UPDATE pages SET page_prefix = 'E00200' WHERE page_prefix = 'E0200' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01100' WHERE page_prefix = 'E1100' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01700' WHERE page_prefix = 'E1700' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01900' WHERE page_prefix = 'E1900' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01300' WHERE page_prefix = 'E1300' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01400' WHERE page_prefix = 'E1400' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01600' WHERE page_prefix = 'E1600' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01500' WHERE page_prefix = 'E1500' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01800' WHERE page_prefix = 'E1800' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01000' WHERE page_prefix = 'E1000' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01200' WHERE page_prefix = 'E1200' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01850' WHERE page_prefix = 'E1850' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E01750' WHERE page_prefix = 'E1750' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E02050' WHERE page_prefix = 'E2050' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E02075' WHERE page_prefix = 'E2075' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E00102' WHERE page_prefix = 'E0102' AND page_name = 'Email Management';
UPDATE pages SET page_prefix = 'E00300' WHERE page_prefix = 'E0300' AND page_name = 'Email Management';

-- Step 3: Update Document Control prefixes to 6-digit format
UPDATE pages SET page_prefix = 'D00300' WHERE page_prefix = 'D0300' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D02050' WHERE page_prefix = 'D2050' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01500' WHERE page_prefix = 'D1500' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01750' WHERE page_prefix = 'D1750' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01100' WHERE page_prefix = 'D1100' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D00102' WHERE page_prefix = 'D0102' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D02075' WHERE page_prefix = 'D2075' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01850' WHERE page_prefix = 'D1850' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01900' WHERE page_prefix = 'D1900' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01400' WHERE page_prefix = 'D1400' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01700' WHERE page_prefix = 'D1700' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01800' WHERE page_prefix = 'D1800' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01600' WHERE page_prefix = 'D1600' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01000' WHERE page_prefix = 'D1000' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01300' WHERE page_prefix = 'D1300' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D00200' WHERE page_prefix = 'D0200' AND page_name = 'Document Control';
UPDATE pages SET page_prefix = 'D01200' WHERE page_prefix = 'D1200' AND page_name = 'Document Control';

-- Step 4: Verify the updates
SELECT page_id, page_prefix, page_name, page_slug 
FROM pages 
WHERE page_name IN ('Email Management', 'Document Control')
ORDER BY page_prefix;

-- Step 5: Count of updated records
SELECT 
    'Email Management' as page_type,
    COUNT(*) as count
FROM pages 
WHERE page_name = 'Email Management' AND page_prefix LIKE 'E%'
UNION ALL
SELECT 
    'Document Control' as page_type,
    COUNT(*) as count
FROM pages 
WHERE page_name = 'Document Control' AND page_prefix LIKE 'D%';

-- Step 6: Summary of all E & D prefixes after update
SELECT 
    CASE 
        WHEN page_prefix LIKE 'E%' THEN 'Email Management'
        WHEN page_prefix LIKE 'D%' THEN 'Document Control'
    END as page_type,
    page_prefix,
    page_name,
    COUNT(*) as count
FROM pages 
WHERE page_prefix LIKE 'E%' OR page_prefix LIKE 'D%'
GROUP BY page_prefix, page_name
ORDER BY page_type, page_prefix;
