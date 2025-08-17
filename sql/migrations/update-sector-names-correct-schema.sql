-- Correct SQL to update sector names based on actual database schema
-- Using page_number_prefix_start and page_number_prefix_end columns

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

-- Verify the updates
SELECT page_number_prefix_start, page_number_prefix_end, sector_name 
FROM sectors 
ORDER BY page_number_prefix_start;

-- Insert missing sectors if they don't exist
INSERT INTO sectors (sector_name, page_number_prefix_start, page_number_prefix_end, is_active) VALUES
('Home', 100, 100, true),
('Administration', 102, 102, true),
('Commercial', 200, 200, true),
('Construction', 300, 300, true),
('Contracts', 400, 400, true),
('Contracts Pre-award', 425, 425, true),
('Contracts Post-award', 435, 435, true),
('Design', 800, 800, true),
('Architectural', 825, 825, true),
('Chemical Engineering', 835, 835, true),
('Civil Engineering', 850, 850, true),
('Electrical Engineering', 860, 860, true),
('Mechanical Engineering', 870, 870, true),
('Developer', 872, 872, true),
('Head Office', 873, 873, true),
('Sales', 875, 875, true),
('Directors', 876, 876, true),
('Sundry', 877, 877, true),
('Board of Directors', 880, 880, true),
('Director Construction', 882, 882, true),
('Director Contracts', 883, 883, true),
('Director Engineering', 884, 884, true),
('Director HSE', 885, 885, true),
('Director Logistics', 886, 886, true),
('Director Procurement', 888, 888, true),
('Director Finance', 889, 889, true),
('Director Projects', 890, 890, true),
('Director Project', 895, 895, true),
('Document Control', 900, 900, true),
('Electrical Engineering', 1000, 1000, true),
('Environmental', 1100, 1100, true),
('Finance', 1200, 1200, true),  -- CORRECTED from Geotechnical
('Governance', 1300, 1300, true),
('Health', 1400, 1400, true),
('Human Resources', 1500, 1500, true),
('Local Content', 1600, 1600, true),
('Logistics', 1700, 1700, true),
('Legal', 1750, 1750, true),
('Operations', 1800, 1800, true),
('Other Parties', 1850, 1850, true),
('Procurement', 1900, 1900, true),
('Project Controls', 2000, 2000, true),
('Quantity Surveying', 2025, 2025, true),
('Scheduling', 2035, 2035, true),
('Information Technology', 2050, 2050, true),
('Inspection', 2075, 2075, true),
('Public Relations', 2100, 2100, true),
('Quality Assurance', 2200, 2200, true),
('Quality Control', 2250, 2250, true),
('Safety', 2400, 2400, true),
('Security', 2500, 2500, true),
('Landscaping', 3000, 3000, true),
('Email Management', 3010, 3010, true)
ON CONFLICT (page_number_prefix_start) DO UPDATE SET
  sector_name = EXCLUDED.sector_name,
  updated_at = now();
