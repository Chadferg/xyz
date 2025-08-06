-- =====================================================
-- 06_generate_table_mapping.sql
-- Generates complete mapping for 4-digit to 5-digit table names
-- Part of hierarchy migration: org/project/phase/table
-- =====================================================

-- Create a temporary table to store the mapping
DROP TABLE IF EXISTS temp_table_mapping;
CREATE TEMP TABLE temp_table_mapping (
    old_name TEXT,
    new_name TEXT,
    table_type TEXT,
    exists_in_db BOOLEAN DEFAULT FALSE
);

-- Generate mapping for all possible a_XXXX_ tables
-- This covers all the patterns we found in the SQL files

INSERT INTO temp_table_mapping (old_name, new_name, table_type) VALUES
-- Document Control
('a_00900_doccontrol_documents', 'a_00900_doccontrol_documents', 'main'),
('a_00900_doccontrol_document_versions', 'a_00900_doccontrol_document_versions', 'main'),
('a_00900_doccontrol_data', 'a_00900_doccontrol_data', 'main'),
('a_00900_doccontrol_vector', 'a_00900_doccontrol_vector', 'vector'),

-- Admin
('a_00102_admin_vector', 'a_00102_admin_vector', 'vector'),

-- Commercial
('a_00200_commercial_vector', 'a_00200_commercial_vector', 'vector'),

-- Construction
('a_00300_construction_vector', 'a_00300_construction_vector', 'vector'),

-- Contracts
('a_00435_contracts_post_vector', 'a_00435_contracts_post_vector', 'vector'),

-- Architectural
('a_00825_architectural_vector', 'a_00825_architectural_vector', 'vector'),

-- Chemical Engineering
('a_00835_chemeng_vector', 'a_00835_chemeng_vector', 'vector'),

-- Civil Engineering
('a_00850_civileng_vector', 'a_00850_civileng_vector', 'vector'),

-- Electrical Engineering
('a_00860_eleceng_vector', 'a_00860_eleceng_vector', 'vector'),

-- Mechanical Engineering
('a_00870_mecheng_vector', 'a_00870_mecheng_vector', 'vector'),

-- Developer
('a_00872_developer_vector', 'a_00872_developer_vector', 'vector'),

-- Sales
('a_00875_sales_vector', 'a_00875_sales_vector', 'vector'),

-- Sundry
('a_00877_sundry_vector', 'a_00877_sundry_vector', 'vector'),

-- Board Directors
('a_00880_boarddir_vector', 'a_00880_boarddir_vector', 'vector'),

-- Director Construction
('a_00882_dirconst_vector', 'a_00882_dirconst_vector', 'vector'),

-- Director Contracts
('a_00883_dircontracts_vector', 'a_00883_dircontracts_vector', 'vector'),

-- Director Finance
('a_00884_1_dirfinance_vector', 'a_00884_1_dirfinance_vector', 'vector'),
('a_00884_direng_vector', 'a_00884_direng_vector', 'vector'),

-- Director HSE
('a_00885_dirhse_vector', 'a_00885_dirhse_vector', 'vector'),

-- Director Logistics
('a_00886_dirlogistics_vector', 'a_00886_dirlogistics_vector', 'vector'),

-- Director Procurement
('a_00888_dirprocurement_vector', 'a_00888_dirprocurement_vector', 'vector'),

-- Director Projects
('a_00890_dirprojects_vector', 'a_00890_dirprojects_vector', 'vector'),

-- Director Project
('a_00895_dirproject_vector', 'a_00895_dirproject_vector', 'vector'),

-- Environmental
('a_01000_environmental_vector', 'a_01000_environmental_vector', 'vector'),

-- Ethics
('a_01100_ethics_vector', 'a_01100_ethics_vector', 'vector'),

-- Finance
('a_01200_finance_vector', 'a_01200_finance_vector', 'vector'),

-- Governance
('a_01300_governance_vector', 'a_01300_governance_vector', 'vector'),

-- Health
('a_01400_health_vector', 'a_01400_health_vector', 'vector'),

-- HR
('a_01500_hr_vector', 'a_01500_hr_vector', 'vector'),

-- Local Content
('a_01600_localcontent_vector', 'a_01600_localcontent_vector', 'vector'),

-- Logistics
('a_01700_logistics_vector', 'a_01700_logistics_vector', 'vector'),

-- Legal
('a_01750_legal_vector', 'a_01750_legal_vector', 'vector'),

-- Operations
('a_01800_operations_vector', 'a_01800_operations_vector', 'vector'),

-- Other Parties
('a_01850_otherparties_vector', 'a_01850_otherparties_vector', 'vector'),

-- Procurement
('a_01900_procurement_vector', 'a_01900_procurement_vector', 'vector'),

-- QS
('a_02025_qs_vector', 'a_02025_qs_vector', 'vector'),
('a_02025_qs_data', 'a_02025_qs_data', 'main'),
('a_02025_invoice_processing', 'a_02025_invoice_processing', 'main'),

-- Scheduling
('a_02035_scheduling_vector', 'a_02035_scheduling_vector', 'vector'),

-- IT
('a_02050_it_vector', 'a_02050_it_vector', 'vector'),

-- Public Relations
('a_02100_publicrel_vector', 'a_02100_publicrel_vector', 'vector'),

-- QA
('a_02200_qa_vector', 'a_02200_qa_vector', 'vector'),

-- QC
('a_02250_qc_vector', 'a_02250_qc_vector', 'vector'),

-- Security
('a_02500_security_vector', 'a_02500_security_vector', 'vector'),

-- Landscaping
('a_03000_landscaping_vector', 'a_03000_landscaping_vector', 'vector');

-- Check which tables actually exist in the database
UPDATE temp_table_mapping 
SET exists_in_db = TRUE 
WHERE old_name IN (
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
);

-- Display the complete mapping
SELECT 
    'Table Mapping Generated' as status,
    old_name,
    new_name,
    table_type,
    CASE WHEN exists_in_db THEN 'EXISTS' ELSE 'NOT FOUND' END as database_status
FROM temp_table_mapping
ORDER BY old_name;

-- Generate the rename commands for existing tables
SELECT 
    'RENAME COMMANDS FOR EXISTING TABLES' as section,
    'ALTER TABLE ' || old_name || ' RENAME TO ' || new_name || ';' as rename_command
FROM temp_table_mapping
WHERE exists_in_db = TRUE
ORDER BY old_name;

-- Generate file rename mapping for SQL files
SELECT 
    'FILE RENAME MAPPING' as section,
    'create_' || old_name || '_table.sql' as old_file,
    'create_' || new_name || '_table.sql' as new_file
FROM temp_table_mapping
WHERE table_type = 'vector'
ORDER BY old_name;

-- Generate match function rename mapping
SELECT 
    'MATCH FUNCTION MAPPING' as section,
    'match_' || old_name || '.sql' as old_file,
    'match_' || new_name || '.sql' as new_file
FROM temp_table_mapping
WHERE table_type = 'vector'
ORDER BY old_name;

-- Count summary
SELECT 
    'MAPPING SUMMARY' as summary,
    COUNT(*) as total_mappings,
    COUNT(CASE WHEN exists_in_db THEN 1 END) as existing_tables,
    COUNT(CASE WHEN NOT exists_in_db THEN 1 END) as missing_tables
FROM temp_table_mapping;

-- Export mapping to a format that can be used by scripts
-- Note: CSV export not available in Supabase SQL editor
-- Use the query results above for manual export if needed

SELECT 'Table mapping generated successfully' as status;
SELECT 'Note: Manual CSV export required if needed' as export_status;
