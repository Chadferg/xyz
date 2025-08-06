-- Final working SQL to update sector names based on actual database schema
-- Fixed ON CONFLICT issue by using sector_name as conflict target

-- Update sectors table with corrected naming
UPDATE sectors 
SET sector_name = CASE 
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
    WHEN page_number_prefix_start = 1200 THEN 'Finance'  -- CORRECTED from Geotechnical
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
    ELSE sector_name
END;

-- Insert missing sectors individually (avoiding ON CONFLICT)
-- This approach handles the constraint issue by inserting only if not exists
DO $$
DECLARE
    sector_data RECORD;
BEGIN
    -- Create temporary table for sector data
    CREATE TEMP TABLE temp_sectors (
        sector_name TEXT,
        prefix_start INTEGER,
        prefix_end INTEGER
    );

    -- Insert all sector data
    INSERT INTO temp_sectors VALUES
    ('Home', 100, 100),
    ('Administration', 102, 102),
    ('Commercial', 200, 200),
    ('Construction', 300, 300),
    ('Contracts', 400, 400),
    ('Contracts Pre-award', 425, 425),
    ('Contracts Post-award', 435, 435),
    ('Design', 800, 800),
    ('Architectural', 825, 825),
    ('Chemical Engineering', 835, 835),
    ('Civil Engineering', 850, 850),
    ('Electrical Engineering', 860, 860),
    ('Mechanical Engineering', 870, 870),
    ('Developer', 872, 872),
    ('Head Office', 873, 873),
    ('Sales', 875, 875),
    ('Directors', 876, 876),
    ('Sundry', 877, 877),
    ('Board of Directors', 880, 880),
    ('Director Construction', 882, 882),
    ('Director Contracts', 883, 883),
    ('Director Engineering', 884, 884),
    ('Director HSE', 885, 885),
    ('Director Logistics', 886, 886),
    ('Director Procurement', 888, 888),
    ('Director Finance', 889, 889),
    ('Director Projects', 890, 890),
    ('Director Project', 895, 895),
    ('Document Control', 900, 900),
    ('Electrical Engineering', 1000, 1000),
    ('Environmental', 1100, 1100),
    ('Finance', 1200, 1200),  -- CORRECTED from Geotechnical
    ('Governance', 1300, 1300),
    ('Health', 1400, 1400),
    ('Human Resources', 1500, 1500),
    ('Local Content', 1600, 1600),
    ('Logistics', 1700, 1700),
    ('Legal', 1750, 1750),
    ('Operations', 1800, 1800),
    ('Other Parties', 1850, 1850),
    ('Procurement', 1900, 1900),
    ('Project Controls', 2000, 2000),
    ('Quantity Surveying', 2025, 2025),
    ('Scheduling', 2035, 2035),
    ('Information Technology', 2050, 2050),
    ('Inspection', 2075, 2075),
    ('Public Relations', 2100, 2100),
    ('Quality Assurance', 2200, 2200),
    ('Quality Control', 2250, 2250),
    ('Safety', 2400, 2400),
    ('Security', 2500, 2500),
    ('Landscaping', 3000, 3000),
    ('Email Management', 3010, 3010);

    -- Insert sectors that don't exist
    FOR sector_data IN SELECT * FROM temp_sectors LOOP
        IF NOT EXISTS (SELECT 1 FROM sectors WHERE page_number_prefix_start = sector_data.prefix_start) THEN
            INSERT INTO sectors (sector_name, page_number_prefix_start, page_number_prefix_end, is_active)
            VALUES (sector_data.sector_name, sector_data.prefix_start, sector_data.prefix_end, true);
        END IF;
    END LOOP;

    -- Drop temporary table
    DROP TABLE temp_sectors;
END $$;

-- Verify the updates
SELECT page_number_prefix_start, page_number_prefix_end, sector_name 
FROM sectors 
ORDER BY page_number_prefix_start;
