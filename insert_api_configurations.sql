-- Insert API Configurations into Supabase
-- Run this script in your Supabase SQL editor to set up the required API configurations

-- Insert Tavily Search API Configuration
INSERT INTO external_api_configurations (
  id,
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  description,
  metadata,
  created_at,
  updated_at
) VALUES (
  '35ddb244-7587-4629-bc02-838d8d8cd2c4',
  'Default Tavily API',
  'Tavily',
  'https://api.tavily.com/search',
  'tvly-ABC123_xyz789_ENABLED',
  'default-org',
  true,
  'Primary Tavily API configuration for web search',
  '{}'::jsonb,
  '2025-08-25T17:21:43.732791+00:00',
  '2025-08-25T17:21:43.732791+00:00'
) ON CONFLICT (id) DO UPDATE SET
  api_name = EXCLUDED.api_name,
  api_type = EXCLUDED.api_type,
  endpoint_url = EXCLUDED.endpoint_url,
  api_key = EXCLUDED.api_key,
  is_active = EXCLUDED.is_active,
  description = EXCLUDED.description,
  metadata = EXCLUDED.metadata,
  updated_at = now();

-- Insert OpenAI GPT-4o Vision API for Drawing Analysis
INSERT INTO external_api_configurations (
  id,
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  description,
  metadata,
  created_at,
  updated_at
) VALUES (
  'openai-gpt4o-vision-prod',
  'OpenAI GPT-4o Vision (Production)',
  'OpenAI',
  'https://api.openai.com/v1/chat/completions',
  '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',
  'default-org',
  true,
  'OpenAI GPT-4o with vision capabilities for drawing analysis and visual content processing',
  '{
    "model": "gpt-4o",
    "use_case": "drawing",
    "supports_vision": true,
    "max_tokens": 4000,
    "temperature": 0.2
  }'::jsonb,
  now(),
  now()
) ON CONFLICT DO NOTHING;

-- Insert OpenAI GPT-4 Turbo API for Correspondence
INSERT INTO external_api_configurations (
  id,
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  description,
  metadata,
  created_at,
  updated_at
) VALUES (
  'openai-gpt4-turbo-correspondence-prod',
  'OpenAI GPT-4 Turbo (Correspondence)',
  'OpenAI',
  'https://api.openai.com/v1/chat/completions',
  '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',
  'default-org',
  true,
  'OpenAI GPT-4 Turbo for text generation and correspondence analysis',
  '{
    "model": "gpt-4-turbo-preview",
    "use_case": "correspondence",
    "supports_vision": false,
    "max_tokens": 4000,
    "temperature": 0.9
  }'::jsonb,
  now(),
  now()
) ON CONFLICT DO NOTHING;

-- Verify the configurations were inserted
SELECT id, api_name, api_type, organization_id, is_active, metadata->>'model' as model, metadata->>'use_case' as use_case
FROM external_api_configurations
WHERE organization_id = 'default-org'
ORDER BY created_at DESC;

-- Display count of active configurations by type
SELECT api_type, COUNT(*) as count
FROM external_api_configurations
WHERE is_active = true
GROUP BY api_type
ORDER BY api_type;

-- Confirm total count
SELECT COUNT(*) as total_configurations FROM external_api_configurations WHERE organization_id = 'default-org';
