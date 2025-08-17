-- =====================================================
-- Multi-Database Context Switching - Database Schema Extensions
-- =====================================================

-- 1. Extend organizations table with Supabase connection details
ALTER TABLE organizations 
ADD COLUMN IF NOT EXISTS supabase_url TEXT,
ADD COLUMN IF NOT EXISTS supabase_anon_key TEXT,
ADD COLUMN IF NOT EXISTS supabase_service_key TEXT;

-- Add comments for documentation
COMMENT ON COLUMN organizations.supabase_url IS 'Supabase project URL for this organization';
COMMENT ON COLUMN organizations.supabase_anon_key IS 'Supabase anonymous key for this organization';
COMMENT ON COLUMN organizations.supabase_service_key IS 'Supabase service key for this organization (server-side operations)';

-- 2. Extend organization_collaborations table with database context information
ALTER TABLE organization_collaborations
ADD COLUMN IF NOT EXISTS primary_org_supabase_config JSONB,
ADD COLUMN IF NOT EXISTS context_mapping JSONB;

-- Add comments for documentation
COMMENT ON COLUMN organization_collaborations.primary_org_supabase_config IS 'Supabase configuration for the primary organization (cached for performance)';
COMMENT ON COLUMN organization_collaborations.context_mapping IS 'Mapping of sections to database contexts for this collaboration';

-- 3. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_organizations_supabase_url ON organizations(supabase_url);
CREATE INDEX IF NOT EXISTS idx_org_collab_context_mapping ON organization_collaborations USING GIN (context_mapping);

-- 4. Update existing organizations with default Supabase configuration
-- This assumes the current Supabase configuration is the default for all organizations
-- In practice, each organization would need their specific configuration

-- Get the current Supabase configuration from environment variables
-- This is a placeholder - in practice, you would populate these with actual values
UPDATE organizations 
SET supabase_url = 'https://mseizswoiwyewsidknta.supabase.co',
    supabase_anon_key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU',
    supabase_service_key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe'
WHERE supabase_url IS NULL;

-- 5. Update existing collaborations with default context mapping
UPDATE organization_collaborations 
SET context_mapping = '{"default": "primary_org_db"}'
WHERE context_mapping IS NULL;

-- 6. Add sample data for testing
-- This would be updated with actual organization-specific configurations
INSERT INTO organizations (name, is_active, supabase_url, supabase_anon_key, supabase_service_key)
VALUES 
('Test Org A', true, 'https://test-org-a.supabase.co', 'test-anon-key-a', 'test-service-key-a'),
('Test Org B', true, 'https://test-org-b.supabase.co', 'test-anon-key-b', 'test-service-key-b')
ON CONFLICT (name) DO UPDATE SET
    supabase_url = EXCLUDED.supabase_url,
    supabase_anon_key = EXCLUDED.supabase_anon_key,
    supabase_service_key = EXCLUDED.supabase_service_key;

-- 7. Create a view for easier querying of organization database configurations
CREATE OR REPLACE VIEW organization_db_configs AS
SELECT 
    id,
    name,
    supabase_url,
    supabase_anon_key,
    supabase_service_key,
    is_active,
    created_at,
    updated_at
FROM organizations
WHERE supabase_url IS NOT NULL 
  AND supabase_anon_key IS NOT NULL
  AND is_active = true;

-- Add comment for documentation
COMMENT ON VIEW organization_db_configs IS 'View of organizations with valid Supabase database configurations for multi-database context switching';

-- =====================================================
-- Migration Complete
-- =====================================================
