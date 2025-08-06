-- =====================================================
-- 03_create_default_hierarchy.sql
-- Creates default hierarchy structure (org-default/proj-default)
-- Part of hierarchy migration: org/project/phase/table
-- =====================================================

-- Create default organisation
INSERT INTO organisations (name, description, created_at) 
VALUES ('org-default', 'Default organisation for migration', NOW())
ON CONFLICT (name) DO NOTHING;

-- Get the default organisation ID
DO $$
DECLARE
    default_org_id INTEGER;
    default_project_id UUID;
    phase_record RECORD;
BEGIN
    -- Get default organisation ID
    SELECT id INTO default_org_id FROM organisations WHERE name = 'org-default';
    
    IF default_org_id IS NULL THEN
        RAISE EXCEPTION 'Default organisation not found';
    END IF;
    
    -- Create default project
    INSERT INTO projects (name, description, organisation_id, created_at) 
    VALUES ('proj-default', 'Default project for migration', default_org_id, NOW())
    ON CONFLICT (name, organisation_id) DO NOTHING;
    
    -- Get default project ID
    SELECT id INTO default_project_id FROM projects WHERE name = 'proj-default' AND organisation_id = default_org_id;
    
    IF default_project_id IS NULL THEN
        RAISE EXCEPTION 'Default project not found';
    END IF;
    
    -- Create project phase assignments for all existing phases
    FOR phase_record IN SELECT id, name FROM project_phases LOOP
        INSERT INTO project_phase_assignments (
            project_id, 
            phase_id, 
            custom_name, 
            is_active, 
            sort_order,
            created_at
        ) 
        VALUES (
            default_project_id, 
            phase_record.id, 
            phase_record.name, 
            true, 
            (SELECT COUNT(*) FROM project_phase_assignments WHERE project_id = default_project_id) + 1,
            NOW()
        )
        ON CONFLICT (project_id, phase_id) DO NOTHING;
    END LOOP;
    
    RAISE NOTICE 'Default hierarchy created successfully';
    RAISE NOTICE 'Organisation ID: %', default_org_id;
    RAISE NOTICE 'Project ID: %', default_project_id;
    RAISE NOTICE 'Phase assignments created: %', (SELECT COUNT(*) FROM project_phase_assignments WHERE project_id = default_project_id);
END $$;

-- Verify the default hierarchy structure
SELECT 
    o.name as organisation_name,
    p.name as project_name,
    pp.name as phase_name,
    ppa.custom_name as custom_phase_name,
    ppa.is_active,
    ppa.sort_order
FROM organisations o
JOIN projects p ON o.id = p.organisation_id
JOIN project_phase_assignments ppa ON p.id = ppa.project_id
JOIN project_phases pp ON ppa.phase_id = pp.id
WHERE o.name = 'org-default' AND p.name = 'proj-default'
ORDER BY ppa.sort_order;

-- Show summary
SELECT 
    'Default hierarchy created' as status,
    (SELECT COUNT(*) FROM organisations WHERE name = 'org-default') as organisations_created,
    (SELECT COUNT(*) FROM projects WHERE name = 'proj-default') as projects_created,
    (SELECT COUNT(*) FROM project_phase_assignments ppa 
     JOIN projects p ON ppa.project_id = p.id 
     WHERE p.name = 'proj-default') as phase_assignments_created;
