import { createClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '../src/utils/supabaseClient.js';

/**
 * Script to create the external_api_configurations table
 * Run this script to set up the database table for external API configurations
 */

async function createExternalApiConfigurationsTable() {
  try {
    console.log('Creating external_api_configurations table...');
    
    // Get Supabase client
    const supabase = getSupabaseClient();
    
    // Check if we're using a mock client (bypassed)
    if (supabase.__bypassed) {
      console.warn('Supabase is bypassed - skipping table creation. This is normal in development.');
      console.log('To create the table in production, ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.');
      return;
    }

    // SQL to create the table
    const sql = `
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

      CREATE INDEX IF NOT EXISTS idx_external_api_configurations_provider ON external_api_configurations(provider);
      CREATE INDEX IF NOT EXISTS idx_external_api_configurations_is_active ON external_api_configurations(is_active);
      CREATE INDEX IF NOT EXISTS idx_external_api_configurations_created_at ON external_api_configurations(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_external_api_configurations_name ON external_api_configurations(configuration_name);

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
    `;

    // Execute the SQL
    const { error } = await supabase.rpc('execute_sql', { sql });
    
    if (error) {
      console.error('Error creating table:', error);
      throw error;
    }

    console.log('✅ external_api_configurations table created successfully!');
    
    // Insert sample data if table is empty
    const { data: existingConfigs, error: countError } = await supabase
      .from('external_api_configurations')
      .select('id')
      .limit(1);

    if (countError) {
      console.warn('Could not check if table has data:', countError);
    } else if (!existingConfigs || existingConfigs.length === 0) {
      console.log('Inserting sample configuration...');
      const { error: insertError } = await supabase
        .from('external_api_configurations')
        .insert([{
          provider: 'Tavily',
          api_key: 'sample-api-key-placeholder',
          configuration_name: 'Sample Tavily Configuration',
          description: 'Sample configuration for testing purposes',
          is_active: false // Keep it inactive by default
        }]);

      if (insertError) {
        console.warn('Could not insert sample configuration:', insertError);
      } else {
        console.log('✅ Sample configuration inserted successfully!');
      }
    }

  } catch (error) {
    console.error('Failed to create external_api_configurations table:', error);
    process.exit(1);
  }
}

// Run the script if called directly
if (import.meta.url === new URL(import.meta.url).href) {
  createExternalApiConfigurationsTable();
}

export default createExternalApiConfigurationsTable;
