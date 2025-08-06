-- Create organisations table for page allocation and content organization
-- This is separate from the companies table which handles user management

CREATE TABLE IF NOT EXISTS organisations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    sector_id UUID REFERENCES sectors(sector_id),
    is_active BOOLEAN DEFAULT TRUE,
    is_template BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_organisations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS update_organisations_timestamp ON organisations;

-- Create trigger
CREATE TRIGGER update_organisations_timestamp
    BEFORE UPDATE ON organisations
    FOR EACH ROW
    EXECUTE FUNCTION update_organisations_updated_at();

-- Add RLS policies for organisations table
ALTER TABLE organisations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view organisations" ON organisations;
DROP POLICY IF EXISTS "Only admins can insert organisations" ON organisations;
DROP POLICY IF EXISTS "Only admins can update organisations" ON organisations;
DROP POLICY IF EXISTS "Only admins can delete organisations" ON organisations;

CREATE POLICY "Users can view organisations"
    ON organisations FOR SELECT
    USING (true);

CREATE POLICY "Only admins can insert organisations"
    ON organisations FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM auth.users 
        WHERE auth.users.id = auth.uid() 
        AND auth.users.raw_app_meta_data->>'role' = 'admin'
    ));

CREATE POLICY "Only admins can update organisations"
    ON organisations FOR UPDATE
    USING (EXISTS (
        SELECT 1 FROM auth.users 
        WHERE auth.users.id = auth.uid() 
        AND auth.users.raw_app_meta_data->>'role' = 'admin'
    ));

CREATE POLICY "Only admins can delete organisations"
    ON organisations FOR DELETE
    USING (EXISTS (
        SELECT 1 FROM auth.users 
        WHERE auth.users.id = auth.uid() 
        AND auth.users.raw_app_meta_data->>'role' = 'admin'
    ));

-- Insert initial organisations based on existing companies data
INSERT INTO organisations (name, sector_id, is_active, is_template) VALUES
('Organisations - Shared', '02477804-5d5b-416f-9068-33db504807b9', true, true),
('Organisations - EPCM', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', true, true),
('Organisations - Contractors', '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, true),
('Organisations - Judicial', '02477804-5d5b-416f-9068-33db504807b8', true, true),
('Organisations - All', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', true, true)
ON CONFLICT (name) DO NOTHING;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_organisations_sector_id ON organisations (sector_id);
CREATE INDEX IF NOT EXISTS idx_organisations_active ON organisations (is_active);

-- Add organisation_id column to pages table
ALTER TABLE pages ADD COLUMN IF NOT EXISTS organisation_id INTEGER REFERENCES organisations(id);

-- Create index for the new foreign key
CREATE INDEX IF NOT EXISTS idx_pages_organisation_id ON pages (organisation_id);

-- Migrate existing organization_id data to organisation_id
-- This maps the old organization_id (which referenced companies) to the new organisations table
UPDATE pages SET organisation_id = (
    CASE 
        WHEN organization_id::text = '08e53dd8-2a7f-470d-8d5f-9c97d24a53af' THEN (SELECT id FROM organisations WHERE name = 'Organisations - Shared')
        WHEN organization_id::text = '3cb504bb-0699-44a7-b0f3-6771e7efab3a' THEN (SELECT id FROM organisations WHERE name = 'Organisations - EPCM')
        WHEN organization_id::text = 'e46984e6-efd6-4478-865e-18c9c0c3233c' THEN (SELECT id FROM organisations WHERE name = 'Organisations - Contractors')
        WHEN organization_id::text = 'fd356354-a385-4e9d-9923-d002069af8d0' THEN (SELECT id FROM organisations WHERE name = 'Organisations - Judicial')
        WHEN organization_id::text = 'org-6-uuid' THEN (SELECT id FROM organisations WHERE name = 'Organisations - All')
        WHEN organization_id::text LIKE 'org-organisations-epcm-uuid' THEN (SELECT id FROM organisations WHERE name = 'Organisations - EPCM')
        WHEN organization_id::text LIKE 'org-organisations-contractor-uuid' THEN (SELECT id FROM organisations WHERE name = 'Organisations - Contractors')
        WHEN organization_id::text LIKE 'org-organisations-judicial-uuid' THEN (SELECT id FROM organisations WHERE name = 'Organisations - Judicial')
        ELSE (SELECT id FROM organisations WHERE name = 'Organisations - EPCM') -- Default fallback
    END
)
WHERE organisation_id IS NULL;

-- Verify the migration
SELECT 
    'Migration Summary' as description,
    COUNT(*) as total_pages,
    COUNT(organisation_id) as pages_with_organisation_id,
    COUNT(*) - COUNT(organisation_id) as pages_without_organisation_id
FROM pages;

-- Show organisation distribution
SELECT 
    o.name as organisation_name,
    COUNT(p.page_id) as page_count
FROM organisations o
LEFT JOIN pages p ON o.id = p.organisation_id
GROUP BY o.id, o.name
ORDER BY o.name;
