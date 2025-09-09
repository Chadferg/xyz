import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '.env') });

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration in .env file');
  process.exit(1);
}

console.log('🚀 Setting up API configurations...');

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupApiConfigurations() {
  try {
    console.log('📝 Inserting API configurations...');

    // OpenAI GPT-4o Vision configuration
    const openaiConfig = {
      id: '12345678-1234-1234-1234-123456789abc',
      api_name: 'OpenAI GPT-4o Vision (Production)',
      api_type: 'OpenAI',
      endpoint_url: 'https://api.openai.com/v1/chat/completions',
      api_key: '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',
      organization_id: 'default-org',
      is_active: true,
      description: 'OpenAI GPT-4o with vision capabilities for drawing analysis and visual content processing',
      metadata: {
        model: 'gpt-4o',
        use_case: 'drawing',
        supports_vision: true,
        max_tokens: 4000,
        temperature: 0.2
      }
    };

    // Tavily configuration
    const tavilyConfig = {
      id: '35ddb244-7587-4629-bc02-838d8d8cd2c4',
      api_name: 'Default Tavily API',
      api_type: 'Tavily',
      endpoint_url: 'https://api.tavily.com/search',
      api_key: 'tvly-ABC123_xyz789_ENABLED',
      organization_id: 'default-org',
      is_active: true,
      description: 'Primary Tavily API configuration for web search'
    };

    // OpenAI GPT-4 Turbo for correspondence
    const correspondenceConfig = {
      id: '87654321-4321-4321-4321-987654321def',
      api_name: 'OpenAI GPT-4 Turbo (Correspondence)',
      api_type: 'OpenAI',
      endpoint_url: 'https://api.openai.com/v1/chat/completions',
      api_key: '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',
      organization_id: 'default-org',
      is_active: true,
      description: 'OpenAI GPT-4 Turbo for text generation and correspondence analysis',
      metadata: {
        model: 'gpt-4-turbo-preview',
        use_case: 'correspondence',
        supports_vision: false,
        max_tokens: 4000,
        temperature: 0.9
      }
    };

    // Insert configurations
    const configs = [openaiConfig, tavilyConfig, correspondenceConfig];

    for (const config of configs) {
      const { data, error } = await supabase
        .from('external_api_configurations')
        .upsert(config, { onConflict: 'id' });

      if (error) {
        console.error(`❌ Error inserting ${config.api_type} config:`, error.message);
      } else {
        console.log(`✅ Inserted ${config.api_type} configuration: ${config.api_name}`);
      }
    }

    // Verify configurations
    console.log('\n📊 Verifying configurations...');
    const { data, error } = await supabase
      .from('external_api_configurations')
      .select('id, api_name, api_type, organization_id, is_active, metadata')
      .eq('organization_id', 'default-org')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Error verifying configurations:', error);
    } else {
      console.log('\n📋 Current API configurations:');
      console.table(data.map(config => ({
        ID: config.id.slice(0, 8) + '...',
        Name: config.api_name,
        Type: config.api_type,
        Active: config.is_active ? '✅' : '❌',
        Model: config.metadata?.model || 'N/A',
        Use: config.metadata?.use_case || 'N/A'
      })));
    }

    console.log('\n🎯 API configuration setup complete!');
    console.log('💡 The OpenAI API should now be available for drawing analysis and correspondence agents.');

  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

setupApiConfigurations();
