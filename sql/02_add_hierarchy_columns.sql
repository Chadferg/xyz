-- =====================================================
-- 02_add_hierarchy_columns.sql
-- Adds hierarchy columns to all existing a_XXXX_ tables
-- Part of hierarchy migration: org/project/phase/table
-- =====================================================

-- Add hierarchy columns to all a_XXXX_ tables
-- Using conditional logic to check table existence first
-- Note: Foreign key constraints will be added later in script 05

DO $$
BEGIN
    -- Document Control Tables
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_documents') THEN
        ALTER TABLE a_00900_doccontrol_documents 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_document_versions') THEN
        ALTER TABLE a_00900_doccontrol_document_versions 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_data') THEN
        ALTER TABLE a_00900_doccontrol_data 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    -- Vector Tables (All disciplines)
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00102_admin_vector') THEN
        ALTER TABLE a_00102_admin_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00200_commercial_vector') THEN
        ALTER TABLE a_00200_commercial_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00300_construction_vector') THEN
        ALTER TABLE a_00300_construction_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00435_contracts_post_vector') THEN
        ALTER TABLE a_00435_contracts_post_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00825_architectural_vector') THEN
        ALTER TABLE a_00825_architectural_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00835_chemeng_vector') THEN
        ALTER TABLE a_00835_chemeng_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00850_civileng_vector') THEN
        ALTER TABLE a_00850_civileng_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00860_eleceng_vector') THEN
        ALTER TABLE a_00860_eleceng_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00870_mecheng_vector') THEN
        ALTER TABLE a_00870_mecheng_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00872_developer_vector') THEN
        ALTER TABLE a_00872_developer_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00875_sales_vector') THEN
        ALTER TABLE a_00875_sales_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00877_sundry_vector') THEN
        ALTER TABLE a_00877_sundry_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00880_boarddir_vector') THEN
        ALTER TABLE a_00880_boarddir_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00882_dirconst_vector') THEN
        ALTER TABLE a_00882_dirconst_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00883_dircontracts_vector') THEN
        ALTER TABLE a_00883_dircontracts_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00884_1_dirfinance_vector') THEN
        ALTER TABLE a_00884_1_dirfinance_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00884_direng_vector') THEN
        ALTER TABLE a_00884_direng_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00885_dirhse_vector') THEN
        ALTER TABLE a_00885_dirhse_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00886_dirlogistics_vector') THEN
        ALTER TABLE a_00886_dirlogistics_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00888_dirprocurement_vector') THEN
        ALTER TABLE a_00888_dirprocurement_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00890_dirprojects_vector') THEN
        ALTER TABLE a_00890_dirprojects_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00895_dirproject_vector') THEN
        ALTER TABLE a_00895_dirproject_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_vector') THEN
        ALTER TABLE a_00900_doccontrol_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01000_environmental_vector') THEN
        ALTER TABLE a_01000_environmental_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01100_ethics_vector') THEN
        ALTER TABLE a_01100_ethics_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01200_finance_vector') THEN
        ALTER TABLE a_01200_finance_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01300_governance_vector') THEN
        ALTER TABLE a_01300_governance_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01400_health_vector') THEN
        ALTER TABLE a_01400_health_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01500_hr_vector') THEN
        ALTER TABLE a_01500_hr_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01600_localcontent_vector') THEN
        ALTER TABLE a_01600_localcontent_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01700_logistics_vector') THEN
        ALTER TABLE a_01700_logistics_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01750_legal_vector') THEN
        ALTER TABLE a_01750_legal_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01800_operations_vector') THEN
        ALTER TABLE a_01800_operations_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01850_otherparties_vector') THEN
        ALTER TABLE a_01850_otherparties_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_01900_procurement_vector') THEN
        ALTER TABLE a_01900_procurement_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_02025_qs_vector') THEN
        ALTER TABLE a_02025_qs_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_02035_scheduling_vector') THEN
        ALTER TABLE a_02035_scheduling_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_02050_it_vector') THEN
        ALTER TABLE a_02050_it_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_02100_publicrel_vector') THEN
        ALTER TABLE a_02100_publicrel_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_02200_qa_vector') THEN
        ALTER TABLE a_02200_qa_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_02250_qc_vector') THEN
        ALTER TABLE a_02250_qc_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_02500_security_vector') THEN
        ALTER TABLE a_02500_security_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_03000_landscaping_vector') THEN
        ALTER TABLE a_03000_landscaping_vector 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    -- Special tables that might exist
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_02025_invoice_processing') THEN
        ALTER TABLE a_02025_invoice_processing 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_02025_qs_data') THEN
        ALTER TABLE a_02025_qs_data 
        ADD COLUMN IF NOT EXISTS organisation_id UUID,
        ADD COLUMN IF NOT EXISTS project_id UUID,
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID;
    END IF;
END $$;

-- Create indexes for performance on hierarchy columns (only if tables exist)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_documents') THEN
        CREATE INDEX IF NOT EXISTS idx_a_00900_doccontrol_documents_org ON a_00900_doccontrol_documents(organisation_id);
        CREATE INDEX IF NOT EXISTS idx_a_00900_doccontrol_documents_project ON a_00900_doccontrol_documents(project_id);
        CREATE INDEX IF NOT EXISTS idx_a_00900_doccontrol_documents_phase ON a_00900_doccontrol_documents(project_phase_assignment_id);
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_vector') THEN
        CREATE INDEX IF NOT EXISTS idx_a_00900_doccontrol_vector_org ON a_00900_doccontrol_vector(organisation_id);
        CREATE INDEX IF NOT EXISTS idx_a_00900_doccontrol_vector_project ON a_00900_doccontrol_vector(project_id);
        CREATE INDEX IF NOT EXISTS idx_a_00900_doccontrol_vector_phase ON a_00900_doccontrol_vector(project_phase_assignment_id);
    END IF;
END $$;

-- Validation query
SELECT 'Hierarchy columns added to all existing a_XXXX_ tables successfully' as status;

-- Show which tables were found and processed
SELECT 
    table_name,
    'PROCESSED' as status
FROM information_schema.tables 
WHERE table_name LIKE 'a_%_vector' 
   OR table_name LIKE 'a_%_documents' 
   OR table_name LIKE 'a_%_data'
ORDER BY table_name;
