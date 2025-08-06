-- Setup companies for each sector
-- Based on the requirement that only construction sector has multiple orgs (Template Contractors and GPC)

-- Clear existing companies and insert the proper ones
DELETE FROM companies;

-- Insert the sector-specific companies
INSERT INTO companies (id, name) VALUES
(1, 'Templates - All'),           -- Global sector
(2, 'Organisations - EPCM'),      -- EPCM sector  
(3, 'Organisations - Judicial'),  -- Judicial sector
(4, 'Template Contractors'),      -- Contractor sector - template
(5, 'GPC')                       -- Contractor sector - specific company
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- Reset the sequence to continue from 6
SELECT setval('companies_id_seq', 5, true);
