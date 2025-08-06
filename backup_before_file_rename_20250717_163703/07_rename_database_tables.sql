-- =====================================================
-- 07_rename_database_tables.sql
-- Renames all database tables from 4-digit to 5-digit format
-- Part of hierarchy migration: org/project/phase/table
-- =====================================================

-- Create a log table to track the renaming process
CREATE TABLE IF NOT EXISTS migration_rename_log (
    id SERIAL PRIMARY KEY,
    old_table_name TEXT,
    new_table_name TEXT,
    rename_status TEXT,
    error_message TEXT,
    renamed_at TIMESTAMP DEFAULT NOW()
);

-- Function to safely rename a table if it exists
CREATE OR REPLACE FUNCTION safe_rename_table(old_name TEXT, new_name TEXT)
RETURNS TEXT AS $$
DECLARE
    result_message TEXT;
BEGIN
    -- Check if old table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = old_name AND table_schema = 'public') THEN
        -- Check if new table already exists
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = new_name AND table_schema = 'public') THEN
            result_message := 'SKIPPED - Target table already exists';
            INSERT INTO migration_rename_log (old_table_name, new_table_name, rename_status, error_message)
            VALUES (old_name, new_name, 'SKIPPED', 'Target table already exists');
        ELSE
            -- Perform the rename
            EXECUTE format('ALTER TABLE %I RENAME TO %I', old_name, new_name);
            result_message := 'SUCCESS - Table renamed';
            INSERT INTO migration_rename_log (old_table_name, new_table_name, rename_status)
            VALUES (old_name, new_name, 'SUCCESS');
        END IF;
    ELSE
        result_message := 'SKIPPED - Source table does not exist';
        INSERT INTO migration_rename_log (old_table_name, new_table_name, rename_status, error_message)
        VALUES (old_name, new_name, 'SKIPPED', 'Source table does not exist');
    END IF;
    
    RETURN result_message;
EXCEPTION
    WHEN OTHERS THEN
        result_message := 'ERROR - ' || SQLERRM;
        INSERT INTO migration_rename_log (old_table_name, new_table_name, rename_status, error_message)
        VALUES (old_name, new_name, 'ERROR', SQLERRM);
        RETURN result_message;
END;
$$ LANGUAGE plpgsql;

-- Execute all table renames
DO $$
DECLARE
    rename_result TEXT;
BEGIN
    RAISE NOTICE 'Starting table rename process...';
    
    -- Document Control Tables
    SELECT safe_rename_table('a_0900_doccontrol_documents', 'a_00900_doccontrol_documents') INTO rename_result;
    RAISE NOTICE 'a_0900_doccontrol_documents: %', rename_result;
    
    SELECT safe_rename_table('a_0900_doccontrol_document_versions', 'a_00900_doccontrol_document_versions') INTO rename_result;
    RAISE NOTICE 'a_0900_doccontrol_document_versions: %', rename_result;
    
    SELECT safe_rename_table('a_0900_doccontrol_data', 'a_00900_doccontrol_data') INTO rename_result;
    RAISE NOTICE 'a_0900_doccontrol_data: %', rename_result;
    
    SELECT safe_rename_table('a_0900_doccontrol_vector', 'a_00900_doccontrol_vector') INTO rename_result;
    RAISE NOTICE 'a_0900_doccontrol_vector: %', rename_result;
    
    -- Vector Tables
    SELECT safe_rename_table('a_0102_admin_vector', 'a_00102_admin_vector') INTO rename_result;
    RAISE NOTICE 'a_0102_admin_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0200_commercial_vector', 'a_00200_commercial_vector') INTO rename_result;
    RAISE NOTICE 'a_0200_commercial_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0300_construction_vector', 'a_00300_construction_vector') INTO rename_result;
    RAISE NOTICE 'a_0300_construction_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0435_contracts_post_vector', 'a_00435_contracts_post_vector') INTO rename_result;
    RAISE NOTICE 'a_0435_contracts_post_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0825_architectural_vector', 'a_00825_architectural_vector') INTO rename_result;
    RAISE NOTICE 'a_0825_architectural_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0835_chemeng_vector', 'a_00835_chemeng_vector') INTO rename_result;
    RAISE NOTICE 'a_0835_chemeng_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0850_civileng_vector', 'a_00850_civileng_vector') INTO rename_result;
    RAISE NOTICE 'a_0850_civileng_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0860_eleceng_vector', 'a_00860_eleceng_vector') INTO rename_result;
    RAISE NOTICE 'a_0860_eleceng_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0870_mecheng_vector', 'a_00870_mecheng_vector') INTO rename_result;
    RAISE NOTICE 'a_0870_mecheng_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0872_developer_vector', 'a_00872_developer_vector') INTO rename_result;
    RAISE NOTICE 'a_0872_developer_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0875_sales_vector', 'a_00875_sales_vector') INTO rename_result;
    RAISE NOTICE 'a_0875_sales_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0877_sundry_vector', 'a_00877_sundry_vector') INTO rename_result;
    RAISE NOTICE 'a_0877_sundry_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0880_boarddir_vector', 'a_00880_boarddir_vector') INTO rename_result;
    RAISE NOTICE 'a_0880_boarddir_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0882_dirconst_vector', 'a_00882_dirconst_vector') INTO rename_result;
    RAISE NOTICE 'a_0882_dirconst_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0883_dircontracts_vector', 'a_00883_dircontracts_vector') INTO rename_result;
    RAISE NOTICE 'a_0883_dircontracts_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0884_1_dirfinance_vector', 'a_00884_1_dirfinance_vector') INTO rename_result;
    RAISE NOTICE 'a_0884_1_dirfinance_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0884_direng_vector', 'a_00884_direng_vector') INTO rename_result;
    RAISE NOTICE 'a_0884_direng_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0885_dirhse_vector', 'a_00885_dirhse_vector') INTO rename_result;
    RAISE NOTICE 'a_0885_dirhse_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0886_dirlogistics_vector', 'a_00886_dirlogistics_vector') INTO rename_result;
    RAISE NOTICE 'a_0886_dirlogistics_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0888_dirprocurement_vector', 'a_00888_dirprocurement_vector') INTO rename_result;
    RAISE NOTICE 'a_0888_dirprocurement_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0890_dirprojects_vector', 'a_00890_dirprojects_vector') INTO rename_result;
    RAISE NOTICE 'a_0890_dirprojects_vector: %', rename_result;
    
    SELECT safe_rename_table('a_0895_dirproject_vector', 'a_00895_dirproject_vector') INTO rename_result;
    RAISE NOTICE 'a_0895_dirproject_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1000_environmental_vector', 'a_01000_environmental_vector') INTO rename_result;
    RAISE NOTICE 'a_1000_environmental_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1100_ethics_vector', 'a_01100_ethics_vector') INTO rename_result;
    RAISE NOTICE 'a_1100_ethics_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1200_finance_vector', 'a_01200_finance_vector') INTO rename_result;
    RAISE NOTICE 'a_1200_finance_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1300_governance_vector', 'a_01300_governance_vector') INTO rename_result;
    RAISE NOTICE 'a_1300_governance_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1400_health_vector', 'a_01400_health_vector') INTO rename_result;
    RAISE NOTICE 'a_1400_health_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1500_hr_vector', 'a_01500_hr_vector') INTO rename_result;
    RAISE NOTICE 'a_1500_hr_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1600_localcontent_vector', 'a_01600_localcontent_vector') INTO rename_result;
    RAISE NOTICE 'a_1600_localcontent_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1700_logistics_vector', 'a_01700_logistics_vector') INTO rename_result;
    RAISE NOTICE 'a_1700_logistics_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1750_legal_vector', 'a_01750_legal_vector') INTO rename_result;
    RAISE NOTICE 'a_1750_legal_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1800_operations_vector', 'a_01800_operations_vector') INTO rename_result;
    RAISE NOTICE 'a_1800_operations_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1850_otherparties_vector', 'a_01850_otherparties_vector') INTO rename_result;
    RAISE NOTICE 'a_1850_otherparties_vector: %', rename_result;
    
    SELECT safe_rename_table('a_1900_procurement_vector', 'a_01900_procurement_vector') INTO rename_result;
    RAISE NOTICE 'a_1900_procurement_vector: %', rename_result;
    
    SELECT safe_rename_table('a_2025_qs_vector', 'a_02025_qs_vector') INTO rename_result;
    RAISE NOTICE 'a_2025_qs_vector: %', rename_result;
    
    SELECT safe_rename_table('a_2025_qs_data', 'a_02025_qs_data') INTO rename_result;
    RAISE NOTICE 'a_2025_qs_data: %', rename_result;
    
    SELECT safe_rename_table('a_2025_invoice_processing', 'a_02025_invoice_processing') INTO rename_result;
    RAISE NOTICE 'a_2025_invoice_processing: %', rename_result;
    
    SELECT safe_rename_table('a_2035_scheduling_vector', 'a_02035_scheduling_vector') INTO rename_result;
    RAISE NOTICE 'a_2035_scheduling_vector: %', rename_result;
    
    SELECT safe_rename_table('a_2050_it_vector', 'a_02050_it_vector') INTO rename_result;
    RAISE NOTICE 'a_2050_it_vector: %', rename_result;
    
    SELECT safe_rename_table('a_2100_publicrel_vector', 'a_02100_publicrel_vector') INTO rename_result;
    RAISE NOTICE 'a_2100_publicrel_vector: %', rename_result;
    
    SELECT safe_rename_table('a_2200_qa_vector', 'a_02200_qa_vector') INTO rename_result;
    RAISE NOTICE 'a_2200_qa_vector: %', rename_result;
    
    SELECT safe_rename_table('a_2250_qc_vector', 'a_02250_qc_vector') INTO rename_result;
    RAISE NOTICE 'a_2250_qc_vector: %', rename_result;
    
    SELECT safe_rename_table('a_2500_security_vector', 'a_02500_security_vector') INTO rename_result;
    RAISE NOTICE 'a_2500_security_vector: %', rename_result;
    
    SELECT safe_rename_table('a_3000_landscaping_vector', 'a_03000_landscaping_vector') INTO rename_result;
    RAISE NOTICE 'a_3000_landscaping_vector: %', rename_result;
    
    RAISE NOTICE 'Table rename process completed.';
END $$;

-- Display the rename log
SELECT 
    'RENAME SUMMARY' as section,
    rename_status,
    COUNT(*) as count
FROM migration_rename_log
GROUP BY rename_status
ORDER BY rename_status;

-- Show detailed log
SELECT 
    'DETAILED RENAME LOG' as section,
    old_table_name,
    new_table_name,
    rename_status,
    error_message,
    renamed_at
FROM migration_rename_log
ORDER BY renamed_at;

-- Verify renamed tables exist
SELECT 
    'VERIFICATION - New 5-digit tables' as section,
    table_name
FROM information_schema.tables
WHERE table_name LIKE 'a_0%_%'
AND table_schema = 'public'
ORDER BY table_name;

-- Check for any remaining 4-digit tables
SELECT 
    'WARNING - Remaining 4-digit tables' as section,
    table_name
FROM information_schema.tables
WHERE table_name ~ '^a_[0-9]{4}_'
AND table_schema = 'public'
ORDER BY table_name;

-- Clean up the rename function
DROP FUNCTION IF EXISTS safe_rename_table(TEXT, TEXT);

SELECT 'Database table renaming completed successfully' as status;
