import { getSupabase } from '../utils/supabase-server-client.js';
import { ChatOpenAI } from '@langchain/openai';

// Get Supabase client instance
const supabase = getSupabase();

/**
 * Get API configuration by provider type and use case
 * @param {string} providerType - The API provider type (e.g., 'OpenAI', 'Tavily')
 * @param {string} useCase - Optional use case identifier for choosing specific API
 * @returns {Promise<Object|null>} - API configuration object or null if not found
 */
export const getApiByType = async (providerType, useCase = null) => {
  try {
    console.log(`[getApiByType] ===== STARTING API CONFIGURATION RETRIEVAL =====`);
    console.log(`[getApiByType] Fetching ${providerType} API configuration for use case: ${useCase}`);
    console.log(`[getApiByType] Current timestamp: ${new Date().toISOString()}`);

    // If Supabase client is bypassed (mock), return mock API data
    // TEMPORARILY DISABLED: Force use of real database to connect to configured APIs
    // if (supabase.__bypassed) {
    //   console.log('[getApiByType] Using mock client - configuring hardcoded APIs');
    if (false) { // Forcing real database use
      console.log('[getApiByType] Using mock client (DISABLED) - connecting to real database');

      // Use real API key from environment variables for development/testing
      const mockApis = {
        'OpenAI': {
          id: 'openai-gpt4o-vision-prod',
          api_name: 'OpenAI GPT-4o Vision (Production)',
          api_type: 'OpenAI',
          endpoint_url: 'https://api.openai.com/v1/chat/completions',
          api_key: process.env.OPENAI_API_KEY || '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',
          organization_id: 'default-org',
          metadata: {
            model: useCase === 'drawing' ? 'gpt-4o' : 'gpt-4-turbo-preview',
            supports_vision: useCase === 'drawing',
            use_case: useCase || 'general'
          },
          is_active: true
        },
        'Tavily': {
          id: 'tavily-search-mock',
          api_name: 'Tavily Search API (Development)',
          api_type: 'Tavily',
          endpoint_url: 'https://api.tavily.com/search',
          api_key: 'tvly-ABC123_xyz789_ENABLED',
          organization_id: 'default-org',
          is_active: true
        }
      };

      return mockApis[providerType] || null;
    }

    // Try real database query
    console.log(`[getApiByType] ======= ATTEMPTING DATABASE QUERY =======`);
    console.log(`[getApiByType] Querying: external_api_configurations`);
    console.log(`[getApiByType] Filter: api_type = ${providerType}, is_active = true`);
    console.log(`[getApiByType] Order: created_at DESC, limit: 1`);

    const { data, error } = await supabase
      .from('external_api_configurations')
      .select('*')
      .eq('api_type', providerType)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1);

    console.log(`[getApiByType] ======= DATABASE QUERY COMPLETED =======`);
    console.log(`[getApiByType] Query result - data.length:`, data ? data.length : 'null');
    console.log(`[getApiByType] Query result - error:`, error);

    if (error) {
      console.error(`[getApiByType] ======= DATABASE ERROR =======`);
      console.error(`[getApiByType] Database error for ${providerType}:`, error);
      console.error(`[getApiByType] Error code:`, error.code);
      console.error(`[getApiByType] Error message:`, error.message);

      // If database fails, fall back to mock configuration
      if (providerType === 'OpenAI') {
        console.log('[getApiByType] Database fallback - returning OpenAI mock config');
        return {
          id: 'openai-fallback',
          api_name: 'OpenAI Fallback Configuration',
          api_type: 'OpenAI',
          endpoint_url: 'https://api.openai.com/v1/chat/completions',
          api_key: process.env.OPENAI_API_KEY || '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',
          organization_id: 'default-org',
          metadata: {
            model: useCase === 'drawing' ? 'gpt-4o' : 'gpt-4-turbo-preview',
            supports_vision: useCase === 'drawing',
            use_case: useCase || 'general'
          },
          is_active: true
        };
      }

      return null;
    }

    if (data && data.length > 0) {
      console.log(`[getApiByType] Found ${providerType} configuration:`, data[0].api_name);
      return data[0];
    }

    // If no configuration found, return mock for known APIs
    if (providerType === 'OpenAI') {
      console.log('[getApiByType] No OpenAI configuration found - using fallback');
        return {
          id: 'openai-fallback',
          api_name: 'OpenAI Development Fallback',
          api_type: 'OpenAI',
          endpoint_url: 'https://api.openai.com/v1/chat/completions',
          api_key: process.env.OPENAI_API_KEY || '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',
          organization_id: 'default-org',
          metadata: {
            model: useCase === 'drawing' ? 'gpt-4o' : 'gpt-4-turbo-preview',
            supports_vision: useCase === 'drawing',
            use_case: useCase || 'general'
          },
          is_active: true
        };
    }

    console.log(`[getApiByType] No configuration found for ${providerType}`);
    return null;

  } catch (error) {
    console.error(`[getApiByType] Unexpected error for ${providerType}:`, error);

    // Return fallback for OpenAI even on error
    if (providerType === 'OpenAI') {
      return {
        id: 'openai-error-fallback',
        api_name: 'OpenAI Error Fallback',
        api_type: 'OpenAI',
        endpoint_url: 'https://api.openai.com/v1/chat/completions',
        api_key: process.env.OPENAI_API_KEY || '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',
        organization_id: 'default-org',
        metadata: {
          model: useCase === 'drawing' ? 'gpt-4o' : 'gpt-4-turbo-preview',
          supports_vision: useCase === 'drawing',
          use_case: useCase || 'general'
        },
        is_active: true
      };
    }

    return null;
  }
};

/**
 * Create OpenAI ChatOpenAI instance from API configuration
 * @param {Object} apiConfig - API configuration object
 * @returns {ChatOpenAI} - Initialized ChatOpenAI instance
 */
export const createOpenAIClient = (apiConfig) => {
  if (!apiConfig || !apiConfig.api_key) {
    console.error('[createOpenAIClient] Invalid API configuration');
    throw new Error('Invalid API configuration');
  }

  return new ChatOpenAI({
    modelName: apiConfig.metadata?.model || "gpt-4o",
    temperature: apiConfig.metadata?.temperature || 0.2,
    maxTokens: apiConfig.metadata?.max_tokens || 4000,
    openAIApiKey: apiConfig.api_key,
    configuration: {
      organization: null // Remove organization header to avoid mismatch
    }
  });
};

// Emergency fallback data - only used when database connection is completely unavailable
const FALLBACK_DATA = [
  {
    id: "35ddb244-7587-4629-bc02-838d8d8cd2c4",
    api_name: "Default Tavily API (Fallback)",
    api_type: "Tavily",
    endpoint_url: "https://api.tavily.com/search",
    api_key: "test-api-key-here",
    organization_id: "default-org",
    is_active: true,
    description: "_PRIMARY_Tavily API configuration for web search (Fallback Mode)",
    metadata: {},
    created_at: "2025-08-25T17:21:43.732791+00:00",
    updated_at: "2025-08-25T17:21:43.732791+00:00"
  }
];

class ExternalApiController {
  // GET /api/external-apis - Get all external API configurations
  static async getConfigurations(req, res) {
    try {
      console.log('[ExternalApiController] Fetching all configurations');
      
      const { data, error } = await supabase
        .from('external_api_configurations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[ExternalApiController] Error fetching configurations:', error);
        console.log('[ExternalApiController] Falling back to mock data');
        // Return fallback data when Supabase fails
        return res.json({
          success: true,
          data: FALLBACK_DATA
        });
      }

      res.json({
        success: true,
        data: data || []
      });
    } catch (error) {
      console.error('[ExternalApiController] Unexpected error:', error);
      console.log('[ExternalApiController] Falling back to fallback data due to error');
      // Return fallback data when there's an unexpected error
      res.json({
        success: true,
        data: FALLBACK_DATA
      });
    }
  }

  // GET /api/external-apis/provider/:provider - Get configurations by provider
  static async getConfigurationsByProvider(req, res) {
    try {
      const { provider } = req.params;
      console.log(`[ExternalApiController] Fetching configurations for provider: ${provider}`);

      const { data, error } = await supabase
        .from('external_api_configurations')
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
      console.log(`[ExternalApiController] Fetching configuration with ID: ${id}`);

      const { data, error } = await supabase
        .from('external_api_configurations')
        .select('*')
        .eq('id', id)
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
        .from('external_api_configurations')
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
        .from('external_api_configurations')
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
      const updates = req.body;
      
      console.log(`[ExternalApiController] Updating configuration with ID: ${id}`);

      // Add updated_at timestamp
      updates.updated_at = new Date().toISOString();

      const { data, error } = await supabase
        .from('external_api_configurations')
        .update(updates)
        .eq('id', id)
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
      console.log(`[ExternalApiController] Deleting configuration with ID: ${id}`);

      const { error } = await supabase
        .from('external_api_configurations')
        .delete()
        .eq('id', id);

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
      console.log(`[ExternalApiController] Testing configuration with ID: ${id}`);

      // First, get the configuration
      const { data: config, error: fetchError } = await supabase
        .from('external_api_configurations')
        .select('*')
        .eq('id', id)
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
