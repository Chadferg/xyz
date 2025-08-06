-- =====================================================
-- 05_add_hierarchy_constraints.sql
-- Adds foreign key constraints and updates RLS policies
-- Part of hierarchy migration: org/project/phase/table
-- =====================================================

-- Add foreign key constraints to hierarchy columns
-- Note: We already added the REFERENCES in the column definitions, 
-- but we'll add explicit constraints for better control

-- Document Control Tables (only if they exist)
DO $$
BEGIN
    -- Only add constraints if table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_documents') THEN
        -- Add constraints if they don't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                       WHERE constraint_name = 'fk_a_00900_doccontrol_documents_org' 
                       AND table_name = 'a_00900_doccontrol_documents') THEN
            ALTER TABLE a_00900_doccontrol_documents 
            ADD CONSTRAINT fk_a_00900_doccontrol_documents_org 
            FOREIGN KEY (organisation_id) REFERENCES organisations(id);
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                       WHERE constraint_name = 'fk_a_00900_doccontrol_documents_project' 
                       AND table_name = 'a_00900_doccontrol_documents') THEN
            ALTER TABLE a_00900_doccontrol_documents 
            ADD CONSTRAINT fk_a_00900_doccontrol_documents_project 
            FOREIGN KEY (project_id) REFERENCES projects(id);
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                       WHERE constraint_name = 'fk_a_00900_doccontrol_documents_phase' 
                       AND table_name = 'a_00900_doccontrol_documents') THEN
            ALTER TABLE a_00900_doccontrol_documents 
            ADD CONSTRAINT fk_a_00900_doccontrol_documents_phase 
            FOREIGN KEY (project_phase_assignment_id) REFERENCES project_phase_assignments(id);
        END IF;
        
        RAISE NOTICE 'Added foreign key constraints to a_00900_doccontrol_documents';
    ELSE
        RAISE NOTICE 'Table a_00900_doccontrol_documents does not exist - skipping constraints';
    END IF;
END $$;

-- Update RLS policies to include hierarchy-based access control (only if tables exist)
-- Drop existing policies and recreate with hierarchy support

DO $$
BEGIN
    -- Document Control Documents (only if table exists)
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_documents') THEN
        DROP POLICY IF EXISTS "select_documents" ON a_00900_doccontrol_documents;
        DROP POLICY IF EXISTS "insert_documents" ON a_00900_doccontrol_documents;
        DROP POLICY IF EXISTS "update_documents" ON a_00900_doccontrol_documents;
        DROP POLICY IF EXISTS "delete_documents" ON a_00900_doccontrol_documents;

        -- New hierarchy-aware policies for document control
        CREATE POLICY "hierarchy_select_documents" ON a_00900_doccontrol_documents
        FOR SELECT USING (
            -- Admin access
            EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin')
            OR
            -- User has access through active entities
            (organisation_id, project_id, project_phase_assignment_id) IN (
                SELECT ae.organisation_id, ae.project_id, ppa.id
                FROM active_entities ae
                JOIN project_phase_assignments ppa ON ae.project_id = ppa.project_id
                WHERE ae.user_id = auth.uid()
            )
        );

        CREATE POLICY "hierarchy_insert_documents" ON a_00900_doccontrol_documents
        FOR INSERT WITH CHECK (
            -- Admin access
            EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin')
            OR
            -- User can insert into their active hierarchy
            (organisation_id, project_id, project_phase_assignment_id) IN (
                SELECT ae.organisation_id, ae.project_id, ppa.id
                FROM active_entities ae
                JOIN project_phase_assignments ppa ON ae.project_id = ppa.project_id
                WHERE ae.user_id = auth.uid()
            )
        );

        CREATE POLICY "hierarchy_update_documents" ON a_00900_doccontrol_documents
        FOR UPDATE USING (
            -- Admin access or own documents
            EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin')
            OR
            (uploaded_by = auth.uid() AND (organisation_id, project_id, project_phase_assignment_id) IN (
                SELECT ae.organisation_id, ae.project_id, ppa.id
                FROM active_entities ae
                JOIN project_phase_assignments ppa ON ae.project_id = ppa.project_id
                WHERE ae.user_id = auth.uid()
            ))
        ) WITH CHECK (
            -- Same conditions for the updated values
            EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin')
            OR
            (uploaded_by = auth.uid() AND (organisation_id, project_id, project_phase_assignment_id) IN (
                SELECT ae.organisation_id, ae.project_id, ppa.id
                FROM active_entities ae
                JOIN project_phase_assignments ppa ON ae.project_id = ppa.project_id
                WHERE ae.user_id = auth.uid()
            ))
        );

        CREATE POLICY "hierarchy_delete_documents" ON a_00900_doccontrol_documents
        FOR DELETE USING (
            -- Admin access or own documents
            EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin')
            OR
            (uploaded_by = auth.uid() AND (organisation_id, project_id, project_phase_assignment_id) IN (
                SELECT ae.organisation_id, ae.project_id, ppa.id
                FROM active_entities ae
                JOIN project_phase_assignments ppa ON ae.project_id = ppa.project_id
                WHERE ae.user_id = auth.uid()
            ))
        );

        -- Development mode policies (allow all for anon users)
        CREATE POLICY "dev_mode_documents" ON a_00900_doccontrol_documents
        FOR ALL TO anon USING (true) WITH CHECK (true);
        
        RAISE NOTICE 'Created RLS policies for a_00900_doccontrol_documents';
    ELSE
        RAISE NOTICE 'Table a_00900_doccontrol_documents does not exist - skipping RLS policies';
    END IF;

    -- Vector table policies (only if table exists)
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_vector') THEN
        DROP POLICY IF EXISTS "Users can access doccontrol vectors" ON a_00900_doccontrol_vector;
        
        CREATE POLICY "hierarchy_access_doccontrol_vectors" ON a_00900_doccontrol_vector
        FOR SELECT USING (
            -- Admin access
            EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin')
            OR
            -- User has access through active entities
            (organisation_id, project_id, project_phase_assignment_id) IN (
                SELECT ae.organisation_id, ae.project_id, ppa.id
                FROM active_entities ae
                JOIN project_phase_assignments ppa ON ae.project_id = ppa.project_id
                WHERE ae.user_id = auth.uid()
            )
        );

        -- Development mode for vectors
        CREATE POLICY "dev_mode_doccontrol_vectors" ON a_00900_doccontrol_vector
        FOR ALL TO anon USING (true) WITH CHECK (true);
        
        RAISE NOTICE 'Created RLS policies for a_00900_doccontrol_vector';
    ELSE
        RAISE NOTICE 'Table a_00900_doccontrol_vector does not exist - skipping RLS policies';
    END IF;
END $$;

-- Create a function to help with hierarchy-based filtering
CREATE OR REPLACE FUNCTION get_user_hierarchy_filter(user_uuid UUID)
RETURNS TABLE (
    organisation_id UUID,
    project_id UUID,
    project_phase_assignment_id UUID
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ae.organisation_id,
        ae.project_id,
        ppa.id as project_phase_assignment_id
    FROM active_entities ae
    JOIN project_phase_assignments ppa ON ae.project_id = ppa.project_id
    WHERE ae.user_id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to check if user has hierarchy access
CREATE OR REPLACE FUNCTION user_has_hierarchy_access(
    user_uuid UUID,
    check_org_id UUID,
    check_project_id UUID,
    check_phase_assignment_id UUID
) RETURNS BOOLEAN AS $$
BEGIN
    -- Admin users have access to everything
    IF EXISTS (SELECT 1 FROM user_management WHERE user_id = user_uuid AND role = 'admin') THEN
        RETURN TRUE;
    END IF;
    
    -- Check if user has access through active entities
    RETURN EXISTS (
        SELECT 1 
        FROM active_entities ae
        JOIN project_phase_assignments ppa ON ae.project_id = ppa.project_id
        WHERE ae.user_id = user_uuid
        AND ae.organisation_id = check_org_id
        AND ae.project_id = check_project_id
        AND ppa.id = check_phase_assignment_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add NOT NULL constraints where appropriate (after data population)
-- We'll make these optional for now since we're in dev mode
DO $$
BEGIN
    -- Only add NOT NULL if table exists and all records have been populated
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_documents') THEN
        IF (SELECT COUNT(*) FROM a_00900_doccontrol_documents WHERE organisation_id IS NULL) = 0 THEN
            ALTER TABLE a_00900_doccontrol_documents 
            ALTER COLUMN organisation_id SET NOT NULL;
            RAISE NOTICE 'Added NOT NULL constraint to a_00900_doccontrol_documents.organisation_id';
        END IF;
        
        IF (SELECT COUNT(*) FROM a_00900_doccontrol_documents WHERE project_id IS NULL) = 0 THEN
            ALTER TABLE a_00900_doccontrol_documents 
            ALTER COLUMN project_id SET NOT NULL;
            RAISE NOTICE 'Added NOT NULL constraint to a_00900_doccontrol_documents.project_id';
        END IF;
        
        IF (SELECT COUNT(*) FROM a_00900_doccontrol_documents WHERE project_phase_assignment_id IS NULL) = 0 THEN
            ALTER TABLE a_00900_doccontrol_documents 
            ALTER COLUMN project_phase_assignment_id SET NOT NULL;
            RAISE NOTICE 'Added NOT NULL constraint to a_00900_doccontrol_documents.project_phase_assignment_id';
        END IF;
    ELSE
        RAISE NOTICE 'Table a_00900_doccontrol_documents does not exist - skipping NOT NULL constraints';
    END IF;
END $$;

-- Validation queries
SELECT 
    'Constraint validation' as check_type,
    constraint_name,
    table_name,
    constraint_type
FROM information_schema.table_constraints
WHERE table_name LIKE 'a_%'
AND constraint_name LIKE 'fk_%hierarchy%'
OR constraint_name LIKE 'fk_%org%'
OR constraint_name LIKE 'fk_%project%'
OR constraint_name LIKE 'fk_%phase%'
ORDER BY table_name, constraint_name;

-- Test the hierarchy functions
SELECT 
    'Function test' as test_type,
    get_user_hierarchy_filter(auth.uid()) as user_hierarchy;

SELECT 'Hierarchy constraints and policies added successfully' as status;
