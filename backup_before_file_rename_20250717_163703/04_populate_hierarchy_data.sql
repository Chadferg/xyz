-- =====================================================
-- 04_populate_hierarchy_data.sql
-- Populates all existing records with default hierarchy
-- Part of hierarchy migration: org/project/phase/table
-- =====================================================

-- Get default hierarchy IDs
DO $$
DECLARE
    default_org_id INTEGER;
    default_project_id UUID;
    default_phase_assignment_id UUID;
    table_name TEXT;
    update_query TEXT;
    affected_rows INTEGER;
    total_updated INTEGER := 0;
BEGIN
    -- Get default organisation ID
    SELECT id INTO default_org_id FROM organisations WHERE name = 'org-default';
    IF default_org_id IS NULL THEN
        RAISE EXCEPTION 'Default organisation not found. Run 03_create_default_hierarchy.sql first.';
    END IF;
    
    -- Get default project ID
    SELECT id INTO default_project_id FROM projects WHERE name = 'proj-default' AND organisation_id = default_org_id;
    IF default_project_id IS NULL THEN
        RAISE EXCEPTION 'Default project not found. Run 03_create_default_hierarchy.sql first.';
    END IF;
    
    -- Get first phase assignment ID (we'll use the first one as default)
    SELECT id INTO default_phase_assignment_id 
    FROM project_phase_assignments 
    WHERE project_id = default_project_id 
    ORDER BY sort_order 
    LIMIT 1;
    
    IF default_phase_assignment_id IS NULL THEN
        RAISE EXCEPTION 'Default phase assignment not found. Run 03_create_default_hierarchy.sql first.';
    END IF;
    
    RAISE NOTICE 'Using default hierarchy:';
    RAISE NOTICE 'Organisation ID: %', default_org_id;
    RAISE NOTICE 'Project ID: %', default_project_id;
    RAISE NOTICE 'Phase Assignment ID: %', default_phase_assignment_id;
    
    -- Update all a_XXXX_ tables with default hierarchy
    -- Document Control Tables
    UPDATE a_0900_doccontrol_documents 
    SET organisation_id = default_org_id,
        project_id = default_project_id,
        project_phase_assignment_id = default_phase_assignment_id
    WHERE organisation_id IS NULL OR project_id IS NULL OR project_phase_assignment_id IS NULL;
    GET DIAGNOSTICS affected_rows = ROW_COUNT;
    total_updated := total_updated + affected_rows;
    RAISE NOTICE 'Updated a_0900_doccontrol_documents: % rows', affected_rows;
    
    UPDATE a_0900_doccontrol_document_versions 
    SET organisation_id = default_org_id,
        project_id = default_project_id,
        project_phase_assignment_id = default_phase_assignment_id
    WHERE organisation_id IS NULL OR project_id IS NULL OR project_phase_assignment_id IS NULL;
    GET DIAGNOSTICS affected_rows = ROW_COUNT;
    total_updated := total_updated + affected_rows;
    RAISE NOTICE 'Updated a_0900_doccontrol_document_versions: % rows', affected_rows;
    
    UPDATE a_0900_doccontrol_data 
    SET organisation_id = default_org_id,
        project_id = default_project_id,
        project_phase_assignment_id = default_phase_assignment_id
    WHERE organisation_id IS NULL OR project_id IS NULL OR project_phase_assignment_id IS NULL;
    GET DIAGNOSTICS affected_rows = ROW_COUNT;
    total_updated := total_updated + affected_rows;
    RAISE NOTICE 'Updated a_0900_doccontrol_data: % rows', affected_rows;
    
    -- Vector Tables - Update all vector tables
    FOR table_name IN 
        SELECT t.table_name 
        FROM information_schema.tables t 
        WHERE t.table_name LIKE 'a_%_vector' 
        AND t.table_schema = 'public'
    LOOP
        update_query := format('
            UPDATE %I 
            SET organisation_id = $1,
                project_id = $2,
                project_phase_assignment_id = $3
            WHERE organisation_id IS NULL OR project_id IS NULL OR project_phase_assignment_id IS NULL',
            table_name);
        
        EXECUTE update_query USING default_org_id, default_project_id, default_phase_assignment_id;
        GET DIAGNOSTICS affected_rows = ROW_COUNT;
        total_updated := total_updated + affected_rows;
        
        IF affected_rows > 0 THEN
            RAISE NOTICE 'Updated %: % rows', table_name, affected_rows;
        END IF;
    END LOOP;
    
    -- Update special tables if they exist
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_2025_invoice_processing') THEN
        UPDATE a_2025_invoice_processing 
        SET organisation_id = default_org_id,
            project_id = default_project_id,
            project_phase_assignment_id = default_phase_assignment_id
        WHERE organisation_id IS NULL OR project_id IS NULL OR project_phase_assignment_id IS NULL;
        GET DIAGNOSTICS affected_rows = ROW_COUNT;
        total_updated := total_updated + affected_rows;
        RAISE NOTICE 'Updated a_2025_invoice_processing: % rows', affected_rows;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_2025_qs_data') THEN
        UPDATE a_2025_qs_data 
        SET organisation_id = default_org_id,
            project_id = default_project_id,
            project_phase_assignment_id = default_phase_assignment_id
        WHERE organisation_id IS NULL OR project_id IS NULL OR project_phase_assignment_id IS NULL;
        GET DIAGNOSTICS affected_rows = ROW_COUNT;
        total_updated := total_updated + affected_rows;
        RAISE NOTICE 'Updated a_2025_qs_data: % rows', affected_rows;
    END IF;
    
    -- Update active_entities table to use default hierarchy
    UPDATE active_entities 
    SET organisation_id = default_org_id,
        project_id = default_project_id,
        project_phase_id = (SELECT phase_id FROM project_phase_assignments WHERE id = default_phase_assignment_id)
    WHERE organisation_id IS NULL OR project_id IS NULL OR project_phase_id IS NULL;
    GET DIAGNOSTICS affected_rows = ROW_COUNT;
    total_updated := total_updated + affected_rows;
    RAISE NOTICE 'Updated active_entities: % rows', affected_rows;
    
    RAISE NOTICE 'Total records updated: %', total_updated;
END $$;

-- Validation queries to check the population
SELECT 
    'Hierarchy population validation' as check_type,
    COUNT(*) as total_records,
    COUNT(CASE WHEN organisation_id IS NOT NULL THEN 1 END) as records_with_org,
    COUNT(CASE WHEN project_id IS NOT NULL THEN 1 END) as records_with_project,
    COUNT(CASE WHEN project_phase_assignment_id IS NOT NULL THEN 1 END) as records_with_phase
FROM a_0900_doccontrol_documents;

-- Check for any remaining NULL values
SELECT 
    table_name,
    column_name,
    'NULL values found' as issue
FROM information_schema.columns c
JOIN information_schema.tables t ON c.table_name = t.table_name
WHERE t.table_name LIKE 'a_%'
AND c.column_name IN ('organisation_id', 'project_id', 'project_phase_assignment_id')
AND EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = c.table_name
);

-- Show sample of populated data
SELECT 
    'Sample populated record' as description,
    id,
    organisation_id,
    project_id,
    project_phase_assignment_id,
    file_name
FROM a_0900_doccontrol_documents 
WHERE organisation_id IS NOT NULL 
LIMIT 3;

SELECT 'Hierarchy data population completed successfully' as status;
