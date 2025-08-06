-- =====================================================
-- 02_add_hierarchy_columns.sql
-- Adds hierarchy columns to all existing a_XXXX_ tables
-- Part of hierarchy migration: org/project/phase/table
-- =====================================================

-- Add hierarchy columns to all a_XXXX_ tables
-- Using IF NOT EXISTS for safety in dev environment

-- Document Control Tables
ALTER TABLE a_0900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0900_doccontrol_document_versions 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0900_doccontrol_data 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

-- Vector Tables (All disciplines)
ALTER TABLE a_0102_admin_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0200_commercial_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0300_construction_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0435_contracts_post_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0825_architectural_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0835_chemeng_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0850_civileng_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0860_eleceng_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0870_mecheng_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0872_developer_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0875_sales_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0877_sundry_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0880_boarddir_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0882_dirconst_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0883_dircontracts_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0884_1_dirfinance_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0884_direng_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0885_dirhse_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0886_dirlogistics_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0888_dirprocurement_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0890_dirprojects_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0895_dirproject_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_0900_doccontrol_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1000_environmental_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1100_ethics_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1200_finance_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1300_governance_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1400_health_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1500_hr_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1600_localcontent_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1700_logistics_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1750_legal_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1800_operations_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1850_otherparties_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_1900_procurement_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_2025_qs_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_2035_scheduling_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_2050_it_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_2100_publicrel_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_2200_qa_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_2250_qc_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_2500_security_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

ALTER TABLE a_3000_landscaping_vector 
ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);

-- Special tables that might exist
DO $$
BEGIN
    -- Check if a_2025_invoice_processing exists and add columns
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_2025_invoice_processing') THEN
        ALTER TABLE a_2025_invoice_processing 
        ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
        ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);
    END IF;

    -- Check if a_2025_qs_data exists and add columns
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_2025_qs_data') THEN
        ALTER TABLE a_2025_qs_data 
        ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id),
        ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id),
        ADD COLUMN IF NOT EXISTS project_phase_assignment_id UUID REFERENCES project_phase_assignments(id);
    END IF;
END $$;

-- Create indexes for performance on hierarchy columns
CREATE INDEX IF NOT EXISTS idx_a_0900_doccontrol_documents_org ON a_0900_doccontrol_documents(organisation_id);
CREATE INDEX IF NOT EXISTS idx_a_0900_doccontrol_documents_project ON a_0900_doccontrol_documents(project_id);
CREATE INDEX IF NOT EXISTS idx_a_0900_doccontrol_documents_phase ON a_0900_doccontrol_documents(project_phase_assignment_id);

-- Add indexes for commonly used vector tables
CREATE INDEX IF NOT EXISTS idx_a_0900_doccontrol_vector_org ON a_0900_doccontrol_vector(organisation_id);
CREATE INDEX IF NOT EXISTS idx_a_0900_doccontrol_vector_project ON a_0900_doccontrol_vector(project_id);
CREATE INDEX IF NOT EXISTS idx_a_0900_doccontrol_vector_phase ON a_0900_doccontrol_vector(project_phase_assignment_id);

-- Validation query
SELECT 'Hierarchy columns added to all a_XXXX_ tables successfully' as status;

-- Show sample table structure
\d a_0900_doccontrol_documents;
