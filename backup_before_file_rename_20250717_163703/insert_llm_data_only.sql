-- Simple data insertion script for LLM configurations
-- This script only inserts data, no schema changes

-- Insert default configurations (only if they don't exist)
INSERT INTO llm_configurations (
  id, name, provider, model, api_key, status, purposes, usage_count, last_used, created_by, updated_by
)
SELECT * FROM (VALUES 
('default-openai', 'Primary OpenAI', 'OpenAI', 'gpt-4-turbo', 'sk-test-openai-key-123', 'active', 
  ARRAY['general', 'document-analysis', 'content-generation'], 1200, '2025-10-06'::timestamp, 'system', 'system'),
('backup-anthropic', 'Backup Claude', 'Anthropic', 'claude-3-sonnet', 'sk-test-anthropic-key-456', 'standby',
  ARRAY['general', 'backup'], 490, '2025-10-01'::timestamp, 'system', 'system'),
('mistral-large', 'Mistral Large', 'Mistral', 'mistral-large', 'sk-test-mistral-key-789', 'active',
  ARRAY['translation', 'summarization'], 850, '2025-10-05'::timestamp, 'system', 'system'),
('google-gemini', 'Google Gemini Pro', 'Google', 'gemini-pro', 'sk-test-google-key-012', 'active',
  ARRAY['data-extraction', 'code-assistance'], 620, '2025-10-04'::timestamp, 'system', 'system'),
('llama-enterprise', 'Llama 2 Enterprise', 'Meta', 'llama-2-70b', 'sk-test-meta-key-345', 'standby',
  ARRAY['general', 'backup'], 320, '2025-09-28'::timestamp, 'system', 'system'),
('cohere-command', 'Cohere Command', 'Cohere', 'command-r-plus', 'sk-test-cohere-key-678', 'active',
  ARRAY['chatbot', 'customer-support'], 1050, '2025-10-06'::timestamp, 'system', 'system')
) AS new_configs(id, name, provider, model, status, purposes, usage_count, last_used)
WHERE NOT EXISTS (
  SELECT 1 FROM llm_configurations WHERE id = new_configs.id
);

-- Insert document type mappings (only if they don't exist)
INSERT INTO llm_document_type_mappings (
  llm_configuration_id, document_type, analysis_type
)
SELECT * FROM (VALUES
('default-openai', 'contract', 'document_analysis'),
('default-openai', 'invoice', 'ocr'),
('mistral-large', 'report', 'document_analysis'),
('mistral-large', 'presentation', 'document_analysis'),
('google-gemini', 'specification', 'document_analysis'),
('google-gemini', 'email', 'document_analysis')
) AS new_mappings(llm_configuration_id, document_type, analysis_type)
WHERE NOT EXISTS (
  SELECT 1 FROM llm_document_type_mappings 
  WHERE llm_configuration_id = new_mappings.llm_configuration_id
  AND document_type = new_mappings.document_type
);
