import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export const listLLMConfigurations = async (req, res) => {
  try {
    const { data: llmConfigs, error: llmConfigsError } = await supabase
      .from('llm_configurations')
      .select('*')
      .order('created_at', { ascending: false });

    if (llmConfigsError) throw llmConfigsError;

    const llmConfigIds = llmConfigs.map(config => config.id);

    const { data: mappings, error: mappingsError } = await supabase
      .from('llm_document_type_mappings')
      .select('*')
      .in('llm_configuration_id', llmConfigIds);

    if (mappingsError) throw mappingsError;

    const configsWithMappings = llmConfigs.map(config => ({
      ...config,
      documentTypes: mappings.filter(m => m.llm_configuration_id === config.id)
    }));

    res.json(configsWithMappings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getLLMConfiguration = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('llm_configurations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Configuration not found' });

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createLLMConfiguration = async (req, res) => {
  try {
    const { name, provider, model, api_key, purposes, documentTypes } = req.body;
    const user = req.user;

    const { data: llmConfigData, error: llmConfigError } = await supabase
      .from('llm_configurations')
      .insert({
        name,
        provider,
        model,
        api_key,
        purposes: purposes || [],
        created_by: user.id,
        updated_by: user.id
      })
      .select();

    if (llmConfigError) throw llmConfigError;

    const newLLMConfig = llmConfigData[0];

    if (documentTypes && documentTypes.length > 0) {
      const mappingsToInsert = documentTypes.map(mapping => ({
        llm_configuration_id: newLLMConfig.id,
        document_type: mapping.document_type,
        analysis_type: mapping.analysis_type
      }));

      const { error: mappingsError } = await supabase
        .from('llm_document_type_mappings')
        .insert(mappingsToInsert);

      if (mappingsError) throw mappingsError;
    }

    res.status(201).json(newLLMConfig);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateLLMConfiguration = async (req, res) => {
  try {
    const { id } = req.params;
    const { purposes, documentTypes, ...updates } = req.body;
    const user = req.user;

    const { data: llmConfigData, error: llmConfigError } = await supabase
      .from('llm_configurations')
      .update({
        ...updates,
        purposes: purposes || [],
        updated_at: new Date(),
        updated_by: user.id
      })
      .eq('id', id)
      .select();

    if (llmConfigError) throw llmConfigError;
    if (!llmConfigData.length) return res.status(404).json({ error: 'Configuration not found' });

    // Update document type mappings
    // First delete existing mappings for this LLM configuration
    const { error: deleteError } = await supabase
      .from('llm_document_type_mappings')
      .delete()
      .eq('llm_configuration_id', id);

    if (deleteError) throw deleteError;

    // Insert new mappings if provided
    if (documentTypes && documentTypes.length > 0) {
      const mappingsToInsert = documentTypes.map(mapping => ({
        llm_configuration_id: id,
        document_type: mapping.document_type,
        analysis_type: mapping.analysis_type
      }));

      const { error: insertError } = await supabase
        .from('llm_document_type_mappings')
        .insert(mappingsToInsert);

      if (insertError) throw insertError;
    }

    res.json(llmConfigData[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteLLMConfiguration = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('llm_configurations')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getDocumentTypeMappings = async (req, res) => {
  try {
    const { llm_configuration_id } = req.params;
    const { data, error } = await supabase
      .from('llm_document_type_mappings')
      .select('*')
      .eq('llm_configuration_id', llm_configuration_id);

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateDocumentTypeMappings = async (req, res) => {
  try {
    const { llm_configuration_id } = req.params;
    const { mappings } = req.body;
    const user = req.user;

    // First delete existing mappings
    const { error: deleteError } = await supabase
      .from('llm_document_type_mappings')
      .delete()
      .eq('llm_configuration_id', llm_configuration_id);

    if (deleteError) throw deleteError;

    // Insert new mappings if any
    if (mappings && mappings.length > 0) {
      const { error: insertError } = await supabase
        .from('llm_document_type_mappings')
        .insert(mappings.map(mapping => ({
          ...mapping,
          llm_configuration_id
        })));

      if (insertError) throw insertError;
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const testLLMConfiguration = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: config, error } = await supabase
      .from('llm_configurations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!config) return res.status(404).json({ error: 'Configuration not found' });

    let client;
    switch (config.provider) {
      case 'OpenAI':
        client = new OpenAI({ apiKey: config.api_key });
        await client.chat.completions.create({
          model: config.model,
          messages: [{ role: 'user', content: 'Test connection' }],
          max_tokens: 5
        });
        break;
      case 'Anthropic':
        client = new Anthropic({ apiKey: config.api_key });
        await client.messages.create({
          model: config.model,
          max_tokens: 5,
          messages: [{ role: 'user', content: 'Test connection' }]
        });
        break;
      default:
        throw new Error('Unsupported provider');
    }

    // Update last_used timestamp
    await supabase
      .from('llm_configurations')
      .update({ last_used: new Date() })
      .eq('id', id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message,
      details: 'Failed to connect to LLM service'
    });
  }
};
