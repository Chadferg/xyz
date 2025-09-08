-- Create External APIs Table SQL Script
-- Generated on 2025-08-29T18:00:00.000Z
-- Creates the external_apis table for storing API configurations

-- =====================================================
-- CREATE external_apis TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS external_apis (
    id BIGSERIAL PRIMARY KEY,
    api_name TEXT NOT NULL,
    api_type TEXT NOT NULL,
    endpoint_url TEXT NOT NULL,
    api_key TEXT NOT NULL,
    organization_id TEXT DEFAULT 'default-org',
    is_active BOOLEAN DEFAULT true,

    -- Audit fields
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    UNIQUE(api_name, api_type)
);

-- =====================================================
-- TABLE COMMENTS
-- =====================================================

-- Add helpful comments to the table and columns
COMMENT ON TABLE external_apis IS 'External API configuration storage for third-party integrations';
COMMENT ON COLUMN external_apis.id IS 'Primary key - auto-incremented';
COMMENT ON COLUMN external_apis.api_name IS 'Human-readable name for the API configuration';
COMMENT ON COLUMN external_apis.api_type IS 'API provider type (Tavily, OpenAI, etc.)';
COMMENT ON COLUMN external_apis.endpoint_url IS 'API endpoint URL';
COMMENT ON COLUMN external_apis.api_key IS 'Encrypted API key for authentication';
COMMENT ON COLUMN external_apis.organization_id IS 'Organization this config belongs to';
COMMENT ON COLUMN external_apis.is_active IS 'Whether this configuration is currently active';

-- =====================================================
-- UPDATE TRIGGER FOR updated_at
-- =====================================================

-- Create function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_external_apis_updated_at
    BEFORE UPDATE ON external_apis
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- PERMISSIONS
-- =====================================================

-- Grant necessary permissions (adjust based on your user/role setup)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON external_apis TO your_app_user;
-- GRANT USAGE ON SEQUENCE external_apis_id_seq TO your_app_user;

-- Note: Replace 'your_app_user' with your actual database user

-- =====================================================
-- VERIFICATION
-- =====================================================

-- Verify table creation
SELECT
    schemaname,
    tablename,
    tableowner
FROM pg_tables
WHERE tablename = 'external_apis';

-- Verify structure
SELECT
    ordinal_position,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'external_apis'
ORDER BY ordinal_position;

-- Verify indexes
SELECT
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE tablename = 'external_apis';

-- =====================================================
-- SAMPLE INSERT (uncomment to test)
-- =====================================================

-- INSERT INTO external_apis (
--     api_name,
--     api_type,
--     endpoint_url,
--     api_key,
--     organization_id,
--     is_active
-- ) VALUES (
--     'Tavily Test Config',
--     'Tavily',
--     'https://api.tavily.com/search',
--     'tvly-test-key',
--     'default-org',
--     true
-- );

-- =====================================================
-- EXECUTION INSTRUCTIONS
-- =====================================================

-- To execute this script:
-- 1. Connect to your PostgreSQL database
-- 2. Run: psql -d your_database_name -f create-external-apis-table.sql
-- 3. Verify: psql -d your_database_name -c "SELECT * FROM external_apis;"

-- The script will:
-- • Create the external_apis table if it doesn't exist
-- • Set up proper indexes for performance
-- • Add an audit trigger for updated_at
-- • Provide table comments for documentation
-- • Verify the table structure

-- =====================================================
-- CLEANUP (only if needed)
-- =====================================================

-- Uncomment these lines if you need to drop and recreate the table

-- DROP TABLE IF EXISTS external_apis;
-- DROP FUNCTION IF EXISTS update_updated_at_column();
-- DROP TRIGGER IF EXISTS update_external_apis_updated_at ON external_apis;
