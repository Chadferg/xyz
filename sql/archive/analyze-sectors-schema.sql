-- Comprehensive analysis of the sectors table to understand constraints and current data
-- This will provide the exact information needed to create working SQL

-- 1. Get table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default,
    character_maximum_length
FROM information_schema.columns 
WHERE table_name = 'sectors'
ORDER BY ordinal_position;

-- 2. Get all constraints
SELECT 
    constraint_name,
    constraint_type,
    table_name,
    column_name
FROM information_schema.constraint_column_usage
WHERE table_name = 'sectors'
ORDER BY constraint_name;

-- 3. Get unique constraints
SELECT 
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu 
    ON tc.constraint_name = kcu.constraint_name
WHERE tc.table_name = 'sectors' 
    AND tc.constraint_type = 'UNIQUE'
ORDER BY tc.constraint_name;

-- 4. Get current data
SELECT 
    sector_id,
    sector_name,
    page_number_prefix_start,
    page_number_prefix_end,
    is_active,
    created_at
FROM sectors
ORDER BY page_number_prefix_start;

-- 5. Check for duplicates
SELECT 
    sector_name,
    COUNT(*) as count
FROM sectors
GROUP BY sector_name
HAVING COUNT(*) > 1
ORDER BY count DESC;

-- 6. Check for missing prefixes
WITH expected_prefixes AS (
    SELECT unnest(ARRAY[100, 102, 200, 300, 400, 425, 435, 800, 825, 835, 850, 860, 870, 872, 873, 875, 876, 877, 880, 882, 883, 884, 885, 886, 888, 889, 890, 895, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1750, 1800, 1850, 1900, 2000, 2025, 2035, 2050, 2075, 2100, 2200, 2250, 2400, 2500, 3000, 3010]) as prefix
)
SELECT 
    prefix,
    CASE WHEN s.page_number_prefix_start IS NULL THEN 'MISSING' ELSE 'EXISTS' END as status,
    s.sector_name
FROM expected_prefixes e
LEFT JOIN sectors s ON e.prefix = s.page_number_prefix_start
ORDER BY e.prefix;

-- 7. Check for naming conflicts
SELECT 
    page_number_prefix_start,
    sector_name,
    CASE 
        WHEN page_number_prefix_start = 100 THEN 'Home'
        WHEN page_number_prefix_start = 102 THEN 'Administration'
        WHEN page_number_prefix_start = 200 THEN 'Commercial'
        WHEN page_number_prefix_start = 300 THEN 'Construction'
        WHEN page_number_prefix_start = 400 THEN 'Contracts'
        WHEN page_number_prefix_start = 425 THEN 'Contracts Pre-award'
        WHEN page_number_prefix_start = 435 THEN 'Contracts Post-award'
        WHEN page_number_prefix_start = 800 THEN 'Design'
        WHEN page_number_prefix_start = 825 THEN 'Architectural'
        WHEN page_number_prefix_start = 835 THEN 'Chemical Engineering'
        WHEN page_number_prefix_start = 850 THEN 'Civil Engineering'
        WHEN page_number_prefix_start = 860 THEN 'Electrical Engineering'
        WHEN page_number_prefix_start = 870 THEN 'Mechanical Engineering'
        WHEN page_number_prefix_start = 872 THEN 'Developer'
        WHEN page_number_prefix_start = 873 THEN 'Head Office'
        WHEN page_number_prefix_start = 875 THEN 'Sales'
        WHEN page_number_prefix_start = 876 THEN 'Directors'
        WHEN page_number_prefix_start = 877 THEN 'Sundry'
        WHEN page_number_prefix_start = 880 THEN 'Board of Directors'
        WHEN page_number_prefix_start = 882 THEN 'Director Construction'
        WHEN page_number_prefix_start = 883 THEN 'Director Contracts'
        WHEN page_number_prefix_start = 884 THEN 'Director Engineering'
        WHEN page_number_prefix_start = 885 THEN 'Director HSE'
        WHEN page_number_prefix_start = 886 THEN 'Director Logistics'
        WHEN page_number_prefix_start = 888 THEN 'Director Procurement'
        WHEN page_number_prefix_start = 889 THEN 'Director Finance'
        WHEN page_number_prefix_start = 890 THEN 'Director Projects'
        WHEN page_number_prefix_start = 895 THEN 'Director Project'
        WHEN page_number_prefix_start = 900 THEN 'Document Control'
        WHEN page_number_prefix_start = 1000 THEN 'Electrical Engineering'
        WHEN page_number_prefix_start = 1100 THEN 'Environmental'
        WHEN page_number_prefix_start = 1200 THEN 'Finance'
        WHEN page_number_prefix_start = 1300 THEN 'Governance'
        WHEN page_number_prefix_start = 1400 THEN 'Health'
        WHEN page_number_prefix_start = 1500 THEN 'Human Resources'
        WHEN page_number_prefix_start = 1600 THEN 'Local Content'
        WHEN page_number_prefix_start = 1700 THEN 'Logistics'
        WHEN page_number_prefix_start = 1750 THEN 'Legal'
        WHEN page_number_prefix_start = 1800 THEN 'Operations'
        WHEN page_number_prefix_start = 1850 THEN 'Other Parties'
        WHEN page_number_prefix_start = 1900 THEN 'Procurement'
        WHEN page_number_prefix_start = 2000 THEN 'Project Controls'
        WHEN page_number_prefix_start = 2025 THEN 'Quantity Surveying'
        WHEN page_number_prefix_start = 2035 THEN 'Scheduling'
        WHEN page_number_prefix_start = 2050 THEN 'Information Technology'
        WHEN page_number_prefix_start = 2075 THEN 'Inspection'
        WHEN page_number_prefix_start = 2100 THEN 'Public Relations'
        WHEN page_number_prefix_start = 2200 THEN 'Quality Assurance'
        WHEN page_number_prefix_start = 2250 THEN 'Quality Control'
        WHEN page_number_prefix_start = 2400 THEN 'Safety'
        WHEN page_number_prefix_start = 2500 THEN 'Security'
        WHEN page_number_prefix_start = 3000 THEN 'Landscaping'
        WHEN page_number_prefix_start = 3010 THEN 'Email Management'
        ELSE 'Unknown'
    END as expected_name
FROM sectors
WHERE sector_name != CASE 
        WHEN page_number_prefix_start = 100 THEN 'Home'
        WHEN page_number_prefix_start = 102 THEN 'Administration'
        WHEN page_number_prefix_start = 200 THEN 'Commercial'
        WHEN page_number_prefix_start = 300 THEN 'Construction'
        WHEN page_number_prefix_start = 400 THEN 'Contracts'
        WHEN page_number_prefix_start = 425 THEN 'Contracts Pre-award'
        WHEN page_number_prefix_start = 435 THEN 'Contracts Post-award'
        WHEN page_number_prefix_start = 800 THEN 'Design'
        WHEN page_number_prefix_start = 825 THEN 'Architectural'
        WHEN page_number_prefix_start = 835 THEN 'Chemical Engineering'
        WHEN page_number_prefix_start = 850 THEN 'Civil Engineering'
        WHEN page_number_prefix_start = 860 THEN 'Electrical Engineering'
        WHEN page_number_prefix_start = 870 THEN 'Mechanical Engineering'
        WHEN page_number_prefix_start = 872 THEN 'Developer'
        WHEN page_number_prefix_start = 873 THEN 'Head Office'
        WHEN page_number_prefix_start = 875 THEN 'Sales'
        WHEN page_number_prefix_start = 876 THEN 'Directors'
        WHEN page_number_prefix_start = 877 THEN 'Sundry'
        WHEN page_number_prefix_start = 880 THEN 'Board of Directors'
        WHEN page_number_prefix_start = 882 THEN 'Director Construction'
        WHEN page_number_prefix_start = 883 THEN 'Director Contracts'
        WHEN page_number_prefix_start = 884 THEN 'Director Engineering'
        WHEN page_number_prefix_start = 885 THEN 'Director HSE'
        WHEN page_number_prefix_start = 886 THEN 'Director Logistics'
        WHEN page_number_prefix_start = 888 THEN 'Director Procurement'
        WHEN page_number_prefix_start = 889 THEN 'Director Finance'
        WHEN page_number_prefix_start = 890 THEN 'Director Projects'
        WHEN page_number_prefix_start = 895 THEN 'Director Project'
        WHEN page_number_prefix_start = 900 THEN 'Document Control'
        WHEN page_number_prefix_start = 1000 THEN 'Electrical Engineering'
        WHEN page_number_prefix_start = 1100 THEN 'Environmental'
        WHEN page_number_prefix_start = 1200 THEN 'Finance'
        WHEN page_number_prefix_start = 1300 THEN 'Governance'
        WHEN page_number_prefix_start = 1400 THEN 'Health'
        WHEN page_number_prefix_start = 1500 THEN 'Human Resources'
        WHEN page_number_prefix_start = 1600 THEN 'Local Content'
        WHEN page_number_prefix_start = 1700 THEN 'Logistics'
        WHEN page_number_prefix_start = 1750 THEN 'Legal'
        WHEN page_number_prefix_start = 1800 THEN 'Operations'
        WHEN page_number_prefix_start = 1850 THEN 'Other Parties'
        WHEN page_number_prefix_start = 1900 THEN 'Procurement'
        WHEN page_number_prefix_start = 2000 THEN 'Project Controls'
        WHEN page_number_prefix_start = 2025 THEN 'Quantity Surveying'
        WHEN page_number_prefix_start = 2035 THEN 'Scheduling'
        WHEN page_number_prefix_start = 2050 THEN 'Information Technology'
        WHEN page_number_prefix_start = 2075 THEN 'Inspection'
        WHEN page_number_prefix_start = 2100 THEN 'Public Relations'
        WHEN page_number_prefix_start = 2200 THEN 'Quality Assurance'
        WHEN page_number_prefix_start = 2250 THEN 'Quality Control'
        WHEN page_number_prefix_start = 2400 THEN 'Safety'
        WHEN page_number_prefix_start = 2500 THEN 'Security'
        WHEN page_number_prefix_start = 3000 THEN 'Landscaping'
        WHEN page_number_prefix_start = 3010 THEN 'Email Management'
        ELSE 'Unknown'
    END
ORDER BY page_number_prefix_start;
