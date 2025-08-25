-- Create external_api_configurations table
-- This table stores external API configurations for different services like Tavily, Serper, etc.

CREATE TABLE IF NOT EXISTS external_api_configurations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    provider VARCHAR(50) NOT NULL CHECK (provider IN ('tavily', 'serper', 'serpapi')),
    configuration_name VARCHAR(100) NOT NULL,
    api_key TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Ensure unique combination of provider and configuration name
    UNIQUE(provider, configuration_name)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_external_api_configurations_provider ON external_api_configurations(provider);
CREATE INDEX IF NOT EXISTS idx_external_api_configurations_active ON external_api_configurations(is_active);
CREATE INDEX IF NOT EXISTS idx_external_api_configurations_created_at ON external_api_configurations(created_at);

-- Add RLS (Row Level Security) policies if needed
-- ALTER TABLE external_api_configurations ENABLE ROW LEVEL SECURITY;

-- Sample data (uncomment if needed)
-- INSERT INTO external_api_configurations (provider, configuration_name, api_key, description, is_active) VALUES
-- ('tavily', 'Default Tavily Config', 'your-tavily-api-key-here', 'Default configuration for Tavily web search API', true),
-- ('serper', 'Default Serper Config', 'your-serper-api-key-here', 'Default configuration for Serper Google search API', false),
-- ('serpapi', 'Default SerpAPI Config', 'your-serpapi-key-here', 'Default configuration for SerpAPI', false)
-- ON CONFLICT (provider, configuration_name) DO NOTHING;

-- Add comments for documentation
COMMENT ON TABLE external_api_configurations IS 'Stores configuration for external API services used by the application';
COMMENT ON COLUMN external_api_configurations.provider IS 'The external API service provider (tavily, serper, serpapi)';
COMMENT ON COLUMN external_api_configurations.configuration_name IS 'User-friendly name for this configuration';
COMMENT ON COLUMN external_api_configurations.api_key IS 'The API key for authentication with the external service';
COMMENT ON COLUMN external_api_configurations.description IS 'Optional description of this configuration';
COMMENT ON COLUMN external_api_configurations.is_active IS 'Whether this configuration is currently active/enabled';
