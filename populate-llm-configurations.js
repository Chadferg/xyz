const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function populateLLMConfigurations() {
  try {
    console.log('Starting LLM configurations population...');

    // Default configurations data
    const configurations = [
      {
        id: 'default-openai',
        name: 'Primary OpenAI',
        provider: 'OpenAI',
        model: 'gpt-4-turbo',
        api_key: 'your-openai-key-here',
        status: 'active',
        purposes: ['general', 'document-analysis', 'content-generation'],
        usage_count: 1200,
        last_used: '2025-10-06T00:00:00Z'
      },
      {
        id: 'backup-anthropic',
        name: 'Backup Claude',
        provider: 'Anthropic',
        model: 'claude-3-sonnet',
        api_key: 'your-anthropic-key-here',
        status: 'standby',
        purposes: ['general', 'backup'],
        usage_count: 490,
        last_used: '2025-10-01T00:00:00Z'
      },
      {
        id: 'mistral-large',
        name: 'Mistral Large',
        provider: 'Mistral',
        model: 'mistral-large',
        api_key: 'your-mistral-key-here',
        status: 'active',
        purposes: ['translation', 'summarization'],
        usage_count: 850,
        last_used: '2025-10-05T00:00:00Z'
      },
      {
        id: 'google-gemini',
        name: 'Google Gemini Pro',
        provider: 'Google',
        model: 'gemini-pro',
        api_key: 'your-google-key-here',
        status: 'active',
        purposes: ['data-extraction', 'code-assistance'],
        usage_count: 620,
        last_used: '2025-10-04T00:00:00Z'
      },
      {
        id: 'llama-enterprise',
        name: 'Llama 2 Enterprise',
        provider: 'Meta',
        model: 'llama-2-70b',
        api_key: 'your-meta-key-here',
        status: 'standby',
        purposes: ['general', 'backup'],
        usage_count: 320,
        last_used: '2025-09-28T00:00:00Z'
      },
      {
        id: 'cohere-command',
        name: 'Cohere Command',
        provider: 'Cohere',
        model: 'command-r-plus',
        api_key: 'your-cohere-key-here',
        status: 'active',
        purposes: ['chatbot', 'customer-support'],
        usage_count: 1050,
        last_used: '2025-10-06T00:00:00Z'
      }
    ];

    // Document type mappings
    const mappings = [
      { llm_configuration_id: 'default-openai', document_type: 'contract', analysis_type: 'document_analysis' },
      { llm_configuration_id: 'default-openai', document_type: 'invoice', analysis_type: 'ocr' },
      { llm_configuration_id: 'mistral-large', document_type: 'report', analysis_type: 'document_analysis' },
      { llm_configuration_id: 'mistral-large', document_type: 'presentation', analysis_type: 'document_analysis' },
      { llm_configuration_id: 'google-gemini', document_type: 'specification', analysis_type: 'document_analysis' },
      { llm_configuration_id: 'google-gemini', document_type: 'email', analysis_type: 'document_analysis' }
    ];

    // Check existing configurations
    const { data: existingConfigs, error: checkError } = await supabase
      .from('llm_configurations')
      .select('id');

    if (checkError) {
      console.error('Error checking existing configurations:', checkError);
      return;
    }

    const existingIds = existingConfigs.map(config => config.id);
    const newConfigs = configurations.filter(config => !existingIds.includes(config.id));

    if (newConfigs.length > 0) {
      console.log(`Inserting ${newConfigs.length} new configurations...`);
      const { data: insertedConfigs, error: insertError } = await supabase
        .from('llm_configurations')
        .insert(newConfigs)
        .select();

      if (insertError) {
        console.error('Error inserting configurations:', insertError);
        return;
      }

      console.log('Successfully inserted configurations:', insertedConfigs.map(c => c.name));
    } else {
      console.log('All configurations already exist.');
    }

    // Check existing mappings
    const { data: existingMappings, error: mappingCheckError } = await supabase
      .from('llm_document_type_mappings')
      .select('llm_configuration_id, document_type');

    if (mappingCheckError) {
      console.error('Error checking existing mappings:', mappingCheckError);
      return;
    }

    const existingMappingKeys = existingMappings.map(m => `${m.llm_configuration_id}-${m.document_type}`);
    const newMappings = mappings.filter(mapping => 
      !existingMappingKeys.includes(`${mapping.llm_configuration_id}-${mapping.document_type}`)
    );

    if (newMappings.length > 0) {
      console.log(`Inserting ${newMappings.length} new document type mappings...`);
      const { data: insertedMappings, error: mappingInsertError } = await supabase
        .from('llm_document_type_mappings')
        .insert(newMappings)
        .select();

      if (mappingInsertError) {
        console.error('Error inserting mappings:', mappingInsertError);
        return;
      }

      console.log('Successfully inserted mappings:', insertedMappings.length);
    } else {
      console.log('All mappings already exist.');
    }

    console.log('LLM configurations population completed successfully!');

  } catch (error) {
    console.error('Error populating LLM configurations:', error);
  }
}

// Run the population script
populateLLMConfigurations();
