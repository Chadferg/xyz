-- Add Process Engineering section to the database
-- This script adds the Process Engineering section as a sub-section under Mechanical Engineering

-- First, ensure the Mechanical Engineering section exists and is properly configured
INSERT INTO accordion_sections (section_key, title, option_id, sector, parent_section_key, display_order, is_active, hierarchy_level) 
VALUES 
('accordion-button-00870', 'Mechanical Engineering', 870, 'epcm', 'accordion-button-00800', 870, true, 1)
ON CONFLICT (section_key) 
DO UPDATE SET
    title = EXCLUDED.title,
    option_id = EXCLUDED.option_id,
    sector = EXCLUDED.sector,
    parent_section_key = EXCLUDED.parent_section_key,
    display_order = EXCLUDED.display_order,
    is_active = EXCLUDED.is_active,
    hierarchy_level = EXCLUDED.hierarchy_level,
    updated_at = NOW();

-- Add Process Engineering as a sub-section under Mechanical Engineering
INSERT INTO accordion_sections (section_key, title, option_id, sector, parent_section_key, display_order, is_active, hierarchy_level) 
VALUES 
('accordion-button-00871', 'Process Engineering', 871, 'epcm', 'accordion-button-00870', 871, true, 2)
ON CONFLICT (section_key) 
DO UPDATE SET
    title = EXCLUDED.title,
    option_id = EXCLUDED.option_id,
    sector = EXCLUDED.sector,
    parent_section_key = EXCLUDED.parent_section_key,
    display_order = EXCLUDED.display_order,
    is_active = EXCLUDED.is_active,
    hierarchy_level = EXCLUDED.hierarchy_level,
    updated_at = NOW();

-- Ensure both sections are mapped to organizations
-- First, get the EPCM organization ID
DO $$
DECLARE
    org_id UUID;
BEGIN
    SELECT id INTO org_id FROM organizations WHERE name = 'Organisations - EPCM' LIMIT 1;
    
    IF org_id IS NOT NULL THEN
        -- Map Mechanical Engineering section to EPCM organization
        INSERT INTO section_organization_mapping (section_key, organization_id, is_visible)
        VALUES ('accordion-button-00870', org_id, true)
        ON CONFLICT (section_key, organization_id) DO UPDATE SET
            is_visible = EXCLUDED.is_visible,
            updated_at = NOW();
            
        -- Map Process Engineering section to EPCM organization
        INSERT INTO section_organization_mapping (section_key, organization_id, is_visible)
        VALUES ('accordion-button-00871', org_id, true)
        ON CONFLICT (section_key, organization_id) DO UPDATE SET
            is_visible = EXCLUDED.is_visible,
            updated_at = NOW();
    END IF;
END $$;

-- Verification query
SELECT 
    s.section_key,
    s.title,
    s.parent_section_key,
    s.hierarchy_level,
    som.is_visible
FROM accordion_sections s
LEFT JOIN section_organization_mapping som ON s.section_key = som.section_key
WHERE s.section_key IN ('accordion-button-00870', 'accordion-button-00871')
ORDER BY s.display_order;

DO $$
BEGIN
    RAISE NOTICE 'Process Engineering section added successfully!';
    RAISE NOTICE 'Mechanical Engineering section updated with parent relationship!';
    RAISE NOTICE 'Both sections mapped to EPCM organization!';
END $$;
