-- First drop foreign key constraint
ALTER TABLE llm_document_type_mappings 
DROP CONSTRAINT llm_document_type_mappings_llm_configuration_id_fkey;

-- Make api_key nullable temporarily
ALTER TABLE llm_configurations
ALTER COLUMN api_key DROP NOT NULL;

-- Modify both columns to be VARCHAR
ALTER TABLE llm_configurations 
ALTER COLUMN id TYPE VARCHAR(50),
ADD COLUMN purposes TEXT[] DEFAULT ARRAY[]::TEXT[],
ALTER COLUMN provider TYPE VARCHAR(50),
DROP CONSTRAINT llm_configurations_provider_check;

ALTER TABLE llm_configurations
ADD CONSTRAINT llm_configurations_provider_check 
CHECK (provider IN ('OpenAI', 'Anthropic', 'Mistral', 'Google', 'Meta', 'Cohere'));

-- Update llm_document_type_mappings table
ALTER TABLE llm_document_type_mappings
ALTER COLUMN llm_configuration_id TYPE VARCHAR(50);
ALTER TABLE llm_document_type_mappings
ADD COLUMN file_format VARCHAR(20),
ADD COLUMN default_format BOOLEAN DEFAULT false,
ALTER COLUMN analysis_type TYPE VARCHAR(50),
DROP CONSTRAINT llm_document_type_mappings_analysis_type_check;

ALTER TABLE llm_document_type_mappings
ADD CONSTRAINT llm_document_type_mappings_analysis_type_check
CHECK (analysis_type IN (
  'ocr', 
  'document_analysis',
  'metadata_extraction',
  'data_extraction',
  'summarization',
  'image_analysis',
  'classification',
  'validation'
));

-- Recreate foreign key constraint
ALTER TABLE llm_document_type_mappings
ADD CONSTRAINT llm_document_type_mappings_llm_configuration_id_fkey
FOREIGN KEY (llm_configuration_id) REFERENCES llm_configurations(id) ON DELETE CASCADE;

-- Insert default configurations from 00200-ui-display-mappings.js
-- Only insert if they don't already exist
INSERT INTO llm_configurations (
  id, name, provider, model, status, purposes, usage_count, last_used
)
SELECT * FROM (VALUES 
('default-openai', 'Primary OpenAI', 'OpenAI', 'gpt-4-turbo', 'active', 
  ARRAY['general', 'document-analysis', 'content-generation'], 1200, '2025-10-06'),
('backup-anthropic', 'Backup Claude', 'Anthropic', 'claude-3-sonnet', 'standby',
  ARRAY['general', 'backup'], 490, '2025-10-01'),
('mistral-large', 'Mistral Large', 'Mistral', 'mistral-large', 'active',
  ARRAY['translation', 'summarization'], 850, '2025-10-05'),
('google-gemini', 'Google Gemini Pro', 'Google', 'gemini-pro', 'active',
  ARRAY['data-extraction', 'code-assistance'], 620, '2025-10-04'),
('llama-enterprise', 'Llama 2 Enterprise', 'Meta', 'llama-2-70b', 'standby',
  ARRAY['general', 'backup'], 320, '2025-09-28'),
('cohere-command', 'Cohere Command', 'Cohere', 'command-r-plus', 'active',
  ARRAY['chatbot', 'customer-support'], 1050, '2025-10-06')
) AS new_configs(id, name, provider, model, status, purposes, usage_count, last_used)
WHERE NOT EXISTS (
  SELECT 1 FROM llm_configurations WHERE id = new_configs.id
);

-- Insert document type mappings (only if they don't exist)
INSERT INTO llm_document_type_mappings (
  llm_configuration_id, document_type, analysis_type, file_format, default_format
)
SELECT * FROM (VALUES
('default-openai', 'contract', 'document_analysis', 'pdf', true),
('default-openai', 'invoice', 'ocr', 'pdf', true),
('mistral-large', 'report', 'document_analysis', 'docx', true),
('mistral-large', 'presentation', 'document_analysis', 'pptx', true),
('google-gemini', 'specification', 'document_analysis', 'pdf', true),
('google-gemini', 'email', 'document_analysis', 'json', true)
) AS new_mappings(llm_configuration_id, document_type, analysis_type, file_format, default_format)
WHERE NOT EXISTS (
  SELECT 1 FROM llm_document_type_mappings 
  WHERE llm_configuration_id = new_mappings.llm_configuration_id
  AND document_type = new_mappings.document_type
);
