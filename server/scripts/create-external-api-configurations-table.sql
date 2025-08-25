-- Create external_api_configurations table for storing external API connection details
CREATE TABLE IF NOT EXISTS external_api_configurations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    provider TEXT NOT NULL,
    api_key TEXT NOT NULL,
    configuration_name TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_external_api_configurations_provider ON external_api_configurations(provider);
CREATE INDEX IF NOT EXISTS idx_external_api_configurations_is_active ON external_api_configurations(is_active);
CREATE INDEX IF NOT EXISTS idx_external_api_configurations_created_at ON external_api_configurations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_external_api_configurations_name ON external_api_configurations(configuration_name);

-- Add comments for documentation
COMMENT ON TABLE external_api_configurations IS 'Table for storing external API connection configurations';
COMMENT ON COLUMN external_api_configurations.id IS 'Unique identifier for the configuration';
COMMENT ON COLUMN external_api_configurations.provider IS 'API provider name (e.g., Tavily, Serper, OpenAI)';
COMMENT ON COLUMN external_api_configurations.api_key IS 'Encrypted API key for the service';
COMMENT ON COLUMN external_api_configurations.configuration_name IS 'Display name for this configuration';
COMMENT ON COLUMN external_api_configurations.description IS 'Description of what this configuration is used for';
COMMENT ON COLUMN external_api_configurations.is_active IS 'Whether the configuration is active and available for use';
COMMENT ON COLUMN external_api_configurations.metadata IS 'Additional metadata in JSON format';
COMMENT ON COLUMN external_api_configurations.created_at IS 'Timestamp when the configuration was created';
COMMENT ON COLUMN external_api_configurations.updated_at IS 'Timestamp when the configuration was last updated';

-- Enable Row Level Security (if using Supabase RLS)
-- ALTER TABLE external_api_configurations ENABLE ROW LEVEL SECURITY;

-- Example of inserting a sample configuration
-- INSERT INTO external_api_configurations (provider, api_key, configuration_name, description) VALUES 
-- ('Tavily', 'your-api-key-here', 'Default Tavily API', 'Primary Tavily API configuration for web search');
