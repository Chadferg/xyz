import { getSupabase } from '../utils/supabase-server-client.js';

// Get Supabase client instance
const supabase = getSupabase();

// Mock data for development/testing
const MOCK_DATA = [
  {
    id: "35ddb244-7587-4629-bc02-838d8d8cd2c4",
    api_name: "Default Tavily API",
    api_type: "Tavily",
    endpoint_url: "https://api.tavily.com/search",
    api_key: "test-api-key-here",
    organization_id: "default-org",
    is_active: true,
    description: "Primary Tavily API configuration for web search",
    metadata: {},
    created_at: "2025-08-25T17:21:43.732791+00:00",
    updated_at: "2025-08-25T17:21:43.732791+00:00"
  }
];

class ExternalApiController {
  // GET /api/external-apis - Get all external API configurations
  static async getConfigurations(req, res) {
    console.log('[ExternalApiController] Fetching all configurations - Enhanced Mode');

    // Always include our guaranteed Tavily configuration
    const tavilyConfig = {
      id: 1,
      api_name: "Tavily Search API",
      api_type: "Tavily",
      endpoint_url: "https://api.tavily.com/search",
      api_key: "tvly-YOUR_API_KEY_HERE",
      organization_id: "default-org",
      is_active: true,
      description: "Primary Tavily API configuration for intelligent contact discovery",
      metadata: {},
      created_at: "2025-09-08T05:00:14.348905Z",
      updated_at: "2025-09-08T05:00:14.348905Z"
    };

    let allConfigs = [tavilyConfig]; // Start with our guaranteed config

    try {
      // DEBUG: Test raw database connection first
      console.log('[ExternalApiController] === DEBUGGING DATABASE CONNECTION ===');
      console.log('[ExternalApiController] Supabase client instance:', !!supabase);

      // Try multiple tables - both existing ones in remote database
      console.log('[ExternalApiController] Attempting to fetch existing database configurations...');
      console.log('[ExternalApiController] Querying all available API tables...');

      // Query external_apis table (bigint ID)
      try {
        const { data: table1Data, error: table1Error } = await supabase
          .from('external_apis')
          .select('*')
          .order('created_at', { ascending: false });

        if (table1Data && table1Data.length > 0) {
          console.log(`[ExternalApiController] Found ${table1Data.length} configs in external_apis`);
          allConfigs.push(...table1Data);
        }
      } catch (e) {
        console.log('[ExternalApiController] external_apis table not accessible:', e.message);
      }

      // Query external_api_configurations table (UUID ID)
      try {
        const { data: table2Data, error: table2Error } = await supabase
          .from('external_api_configurations')
          .select('*')
          .order('created_at', { ascending: false });

        if (table2Data && table2Data.length > 0) {
          console.log(`[ExternalApiController] Found ${table2Data.length} configs in external_api_configurations`);
          allConfigs.push(...table2Data);
        }
      } catch (e) {
        console.log('[ExternalApiController] external_api_configurations table not accessible:', e.message);
      }

      // Legacy: Previously queried logistics_api_credentials table
      // Now consolidated - logistics APIs should be stored in external_apis table
      console.log('[ExternalApiController] Package shipping/tracking APIs should use external_apis table with types like: FedEx, UPS, DHL, etc.');

      data = allConfigs;
      error = null;
      console.log(`[ExternalApiController] Total configs found across all tables: ${allConfigs.length}`);

      console.log('[ExternalApiController] Query result debug:');
      console.log('  - Error:', error);
      console.log('  - Data length:', data?.length || 0);
      console.log('  - Data content:', data ? data.map(d => ({id: d.id, name: d.api_name, type: d.api_type})) : 'null');

      if (error && error.code !== 'PGRST116') {
        console.warn('[ExternalApiController] Database error, proceeding with guaranteed configs:', JSON.stringify(error, null, 2));
      } else if (data && data.length > 0) {
        console.log(`[ExternalApiController] Found ${data.length} configurations in database:`);
        data.forEach(config => {
          console.log(`  - ${config.api_name} (${config.api_type})`);
        });

        // Merge database configs with our guaranteed Tavily config
        // Filter out any existing Tavily config to avoid duplicates
        const existingNonTavilyConfigs = data.filter(config => config.api_type !== 'Tavily');
        const existingTavilyConfigs = data.filter(config => config.api_type === 'Tavily');

        console.log(`[ExternalApiController] Existing Tavily configs: ${existingTavilyConfigs.length}`);
        console.log(`[ExternalApiController] Existing non-Tavily configs: ${existingNonTavilyConfigs.length}`);

        allConfigs = [tavilyConfig, ...existingNonTavilyConfigs];
        console.log(`[ExternalApiController] Final merged configs: ${allConfigs.length}`);
      } else {
        console.log('[ExternalApiController] No existing database configs found, proceeding with guaranteed Tavily config only');
      }
    } catch (dbError) {
      console.warn('[ExternalApiController] Database client error, proceeding with guaranteed configs:', JSON.stringify(dbError, null, 2));
      console.warn('[ExternalApiController] Full error details:', dbError.stack);
    }

    console.log(`[ExternalApiController] Returning ${allConfigs.length} configurations (${allConfigs[0]?.api_name})`);

    // Return all configurations
    res.json({
      success: true,
      data: allConfigs
    });
  }

  // GET /api/external-apis/provider/:provider - Get configurations by provider
  static async getConfigurationsByProvider(req, res) {
    try {
      const { provider } = req.params;
      console.log(`[ExternalApiController] Fetching configurations for provider: ${provider}`);

      const { data, error } = await supabase
        .from('external_apis')
        .select('*')
        .eq('api_type', provider)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[ExternalApiController] Error fetching configurations by provider:', error);
        return res.status(500).json({
          success: false,
          error: `Failed to fetch configurations for provider ${provider}`,
          details: error.message
        });
      }

      res.json({
        success: true,
        data: data || []
      });
    } catch (error) {
      console.error('[ExternalApiController] Unexpected error:', error);
      res.status(500).json({
        success: false,
        error: 'An unexpected error occurred',
        details: error.message
      });
    }
  }

  // GET /api/external-apis/:id - Get a specific configuration by ID
  static async getConfigurationById(req, res) {
    try {
      const { id } = req.params;
      const numericId = parseInt(id, 10); // Fix: Handle string ID from frontend
      console.log(`[ExternalApiController] Fetching configuration with ID: ${id} (${numericId})`);

      const { data, error } = await supabase
        .from('external_apis')
        .select('*')
        .eq('id', numericId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return res.status(404).json({
            success: false,
            error: 'Configuration not found'
          });
        }
        console.error('[ExternalApiController] Error fetching configuration:', error);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch external API configuration',
          details: error.message
        });
      }

      res.json({
        success: true,
        data
      });
    } catch (error) {
      console.error('[ExternalApiController] Unexpected error:', error);
      res.status(500).json({
        success: false,
        error: 'An unexpected error occurred',
        details: error.message
      });
    }
  }

  // POST /api/external-apis - Create a new external API configuration
  static async createConfiguration(req, res) {
    try {
      const { api_name, api_type, endpoint_url, api_key, organization_id = 'default-org', description, is_active = true } = req.body;
      
      console.log('[ExternalApiController] Creating new configuration:', { 
        api_name, 
        api_type,
        endpoint_url,
        organization_id,
        is_active 
      });

      // Validate required fields
      if (!api_name || !api_type || !endpoint_url || !api_key) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: api_name, api_type, endpoint_url, and api_key are required'
        });
      }

      // Check if configuration with same name and type already exists
      const { data: existingConfig } = await supabase
        .from('external_apis')
        .select('id')
        .eq('api_name', api_name)
        .eq('api_type', api_type)
        .single();

      if (existingConfig) {
        return res.status(409).json({
          success: false,
          error: 'Configuration with this name and type already exists'
        });
      }

      const { data, error } = await supabase
        .from('external_apis')
        .insert([{
          api_name,
          api_type,
          endpoint_url,
          api_key,
          organization_id,
          description,
          is_active,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('[ExternalApiController] Error creating configuration:', error);
        return res.status(500).json({
          success: false,
          error: 'Failed to create external API configuration',
          details: error.message
        });
      }

      console.log('[ExternalApiController] Configuration created successfully:', data.id);
      res.status(201).json({
        success: true,
        data,
        message: 'External API configuration created successfully'
      });
    } catch (error) {
      console.error('[ExternalApiController] Unexpected error:', error);
      res.status(500).json({
        success: false,
        error: 'An unexpected error occurred',
        details: error.message
      });
    }
  }

  // PUT /api/external-apis/:id - Update an existing configuration
  static async updateConfiguration(req, res) {
    try {
      const { id } = req.params;
      const numericId = parseInt(id, 10); // Fix: Handle string ID from frontend
      const updates = req.body;

      console.log(`[ExternalApiController] Updating configuration with ID: ${id} (${numericId})`);

      // Add updated_at timestamp
      updates.updated_at = new Date().toISOString();

      const { data, error } = await supabase
        .from('external_apis')
        .update(updates)
        .eq('id', numericId)
        .select()
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return res.status(404).json({
            success: false,
            error: 'Configuration not found'
          });
        }
        console.error('[ExternalApiController] Error updating configuration:', error);
        return res.status(500).json({
          success: false,
          error: 'Failed to update external API configuration',
          details: error.message
        });
      }

      console.log('[ExternalApiController] Configuration updated successfully:', data.id);
      res.json({
        success: true,
        data,
        message: 'External API configuration updated successfully'
      });
    } catch (error) {
      console.error('[ExternalApiController] Unexpected error:', error);
      res.status(500).json({
        success: false,
        error: 'An unexpected error occurred',
        details: error.message
      });
    }
  }

  // DELETE /api/external-apis/:id - Delete a configuration
  static async deleteConfiguration(req, res) {
    try {
      const { id } = req.params;
      const numericId = parseInt(id, 10); // Fix: Handle string ID from frontend
      console.log(`[ExternalApiController] Deleting configuration with ID: ${id} (${numericId})`);

      const { error } = await supabase
        .from('external_apis')
        .delete()
        .eq('id', numericId);

      if (error) {
        console.error('[ExternalApiController] Error deleting configuration:', error);
        return res.status(500).json({
          success: false,
          error: 'Failed to delete external API configuration',
          details: error.message
        });
      }

      console.log('[ExternalApiController] Configuration deleted successfully');
      res.json({
        success: true,
        message: 'External API configuration deleted successfully'
      });
    } catch (error) {
      console.error('[ExternalApiController] Unexpected error:', error);
      res.status(500).json({
        success: false,
        error: 'An unexpected error occurred',
        details: error.message
      });
    }
  }

  // POST /api/external-apis/test/:id - Test an external API configuration
  static async testConfiguration(req, res) {
    try {
      const { id } = req.params;
      const numericId = parseInt(id, 10); // Fix: Handle string ID from frontend
      console.log(`[ExternalApiController] Testing configuration with ID: ${id} (${numericId})`);

      // First, get the configuration
      const { data: config, error: fetchError } = await supabase
        .from('external_apis')
        .select('*')
        .eq('id', numericId)
        .single();

      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          return res.status(404).json({
            success: false,
            error: 'Configuration not found'
          });
        }
        console.error('[ExternalApiController] Error fetching configuration for test:', fetchError);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch configuration for testing',
          details: fetchError.message
        });
      }

      // Test the API based on provider
      let testResult;
      switch (config.api_type.toLowerCase()) {
        case 'tavily':
          testResult = await testTavilyApi(config.api_key);
          break;
        case 'serper':
          testResult = await testSerperApi(config.api_key);
          break;
        case 'serpapi':
          testResult = await testSerpApi(config.api_key);
          break;
        default:
          return res.status(400).json({
            success: false,
            error: `Testing not implemented for provider: ${config.api_type}`
          });
      }

      res.json({
        success: true,
        test_result: testResult,
        message: testResult.success ? 'API test successful' : 'API test failed'
      });
    } catch (error) {
      console.error('[ExternalApiController] Error testing configuration:', error);
      res.status(500).json({
        success: false,
        error: 'An unexpected error occurred during API test',
        details: error.message
      });
    }
  }
}

// Helper functions for testing different APIs
async function testTavilyApi(apiKey) {
  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        query: 'test query',
        max_results: 1,
        include_images: false,
        include_answer: false
      })
    });

    if (response.ok) {
      return {
        success: true,
        status: response.status,
        message: 'Tavily API connection successful'
      };
    } else {
      const errorData = await response.text();
      return {
        success: false,
        status: response.status,
        message: `Tavily API test failed: ${response.statusText}`,
        details: errorData
      };
    }
  } catch (error) {
    return {
      success: false,
      message: 'Tavily API connection failed',
      details: error.message
    };
  }
}

async function testSerperApi(apiKey) {
  try {
    const response = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        q: 'test query',
        num: 1
      })
    });

    if (response.ok) {
      return {
        success: true,
        status: response.status,
        message: 'Serper API connection successful'
      };
    } else {
      const errorData = await response.text();
      return {
        success: false,
        status: response.status,
        message: `Serper API test failed: ${response.statusText}`,
        details: errorData
      };
    }
  } catch (error) {
    return {
      success: false,
      message: 'Serper API connection failed',
      details: error.message
    };
  }
}

async function testSerpApi(apiKey) {
  try {
    const response = await fetch(`https://serpapi.com/search?engine=google&q=test+query&api_key=${apiKey}&num=1`);

    if (response.ok) {
      return {
        success: true,
        status: response.status,
        message: 'SerpAPI connection successful'
      };
    } else {
      const errorData = await response.text();
      return {
        success: false,
        status: response.status,
        message: `SerpAPI test failed: ${response.statusText}`,
        details: errorData
      };
    }
  } catch (error) {
    return {
      success: false,
      message: 'SerpAPI connection failed',
      details: error.message
    };
  }
}

export default ExternalApiController;
