-- Drop existing table and constraints if they exist (for clean setup)
DROP TABLE IF EXISTS external_api_configurations CASCADE;

-- Create external_api_configurations table for storing external API connection details
CREATE TABLE external_api_configurations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    api_name TEXT NOT NULL,
    api_type TEXT NOT NULL,
    endpoint_url TEXT NOT NULL,
    api_key TEXT NOT NULL,
    organization_id TEXT DEFAULT 'default-org',
    is_active BOOLEAN DEFAULT true,
    description TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_external_api_configurations_api_type ON external_api_configurations(api_type);
CREATE INDEX idx_external_api_configurations_organization_id ON external_api_configurations(organization_id);
CREATE INDEX idx_external_api_configurations_is_active ON external_api_configurations(is_active);
CREATE INDEX idx_external_api_configurations_created_at ON external_api_configurations(created_at DESC);
CREATE INDEX idx_external_api_configurations_api_name ON external_api_configurations(api_name);

-- Add comments for documentation
COMMENT ON TABLE external_api_configurations IS 'Table for storing external API connection configurations';
COMMENT ON COLUMN external_api_configurations.id IS 'Unique identifier for the configuration';
COMMENT ON COLUMN external_api_configurations.api_name IS 'Display name for this configuration';
COMMENT ON COLUMN external_api_configurations.api_type IS 'API type/provider name (e.g., Tavily, Serper, OpenAI)';
COMMENT ON COLUMN external_api_configurations.endpoint_url IS 'API endpoint URL';
COMMENT ON COLUMN external_api_configurations.api_key IS 'Encrypted API key for the service';
COMMENT ON COLUMN external_api_configurations.organization_id IS 'Organization this configuration belongs to';
COMMENT ON COLUMN external_api_configurations.is_active IS 'Whether the configuration is active and available for use';
COMMENT ON COLUMN external_api_configurations.description IS 'Description of what this configuration is used for';
COMMENT ON COLUMN external_api_configurations.metadata IS 'Additional metadata in JSON format';
COMMENT ON COLUMN external_api_configurations.created_at IS 'Timestamp when the configuration was created';
COMMENT ON COLUMN external_api_configurations.updated_at IS 'Timestamp when the configuration was last updated';

-- Insert sample data for testing
INSERT INTO external_api_configurations (api_name, api_type, endpoint_url, api_key, description) VALUES 
('Default Tavily API', 'Tavily', 'https://api.tavily.com/search', 'test-api-key-here', 'Primary Tavily API configuration for web search');
