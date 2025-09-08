-- External API Templates SQL Script
-- Generated on 2025-08-29T18:00:00.000Z
-- Provides template configurations for various API types

-- =====================================================
-- TEXT GENERATION/CONVERSATION APIs
-- =====================================================

-- OpenAI GPT-4
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'OpenAI GPT-4',
  'OpenAI',
  'https://api.openai.com/v1/chat/completions',
  'sk-YOUR_OPENAI_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- OpenAI GPT-3.5 Turbo
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'OpenAI GPT-3.5 Turbo',
  'OpenAI',
  'https://api.openai.com/v1/chat/completions',
  'sk-YOUR_OPENAI_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Claude (Anthropic)
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Claude 3 Sonnet',
  'Claude',
  'https://api.anthropic.com/v1/messages',
  'sk-ant-YOUR_CLAUDE_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Google Gemini
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Google Gemini 1.5',
  'Google Gemini',
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
  'YOUR_GOOGLE_GEMINI_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- IMAGE GENERATION/PROCESSING APIs
-- =====================================================

-- OpenAI DALL-E 3
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'OpenAI DALL-E 3',
  'OpenAI Vision',
  'https://api.openai.com/v1/images/generations',
  'sk-YOUR_OPENAI_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Google Vision AI
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Google Vision AI',
  'Google Vision AI',
  'https://vision.googleapis.com/v1/images:annotate',
  'YOUR_GOOGLE_VISION_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- VOICE/SPEECH RECOGNITION APIs
-- =====================================================

-- OpenAI Whisper
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'OpenAI Whisper',
  'Whisper',
  'https://api.openai.com/v1/audio/transcriptions',
  'sk-YOUR_OPENAI_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Google Speech-to-Text
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Google Speech-to-Text',
  'Google Speech',
  'https://speech.googleapis.com/v1/speech:recognize',
  'YOUR_GOOGLE_SPEECH_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- VISION/COMPUTER VISION APIs
-- =====================================================

-- OpenAI Vision GPT-4
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'OpenAI GPT-4 Vision',
  'OpenAI Vision',
  'https://api.openai.com/v1/chat/completions',
  'sk-YOUR_OPENAI_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- AWS Rekognition
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'AWS Rekognition',
  'Amazon Rekognition',
  'https://rekognition.us-east-1.amazonaws.com',
  'AWS_ACCESS_KEY_ID:YOUR_AWS_ACCESS_KEY_ID_HERE,SECRET_ACCESS_KEY:YOUR_AWS_SECRET_ACCESS_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Roboflow Custom Vision
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Roboflow Custom Vision',
  'Roboflow',
  'https://classify.roboflow.com/YOUR_MODEL_ID_HERE',
  'YOUR_ROBOFLOW_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- SEARCH/APPLICATION APIs
-- =====================================================

-- Tavily Search
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Tavily Search',
  'Tavily',
  'https://api.tavily.com/search',
  'tvly-YOUR_TAVILY_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Google Custom Search
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Google Custom Search',
  'Google Search',
  'https://www.googleapis.com/customsearch/v1',
  'YOUR_GOOGLE_SEARCH_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Bing Search
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Bing Web Search',
  'Bing Search',
  'https://api.bing.microsoft.com/v7.0/search',
  'YOUR_BING_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- SAFETY ANALYSIS APIs
-- =====================================================

-- OpenAI Safety Analysis
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'OpenAI Safety Analysis',
  'OpenAI Vision',
  'https://api.openai.com/v1/chat/completions',
  'sk-YOUR_OPENAI_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Google Safety Analysis
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Google Safety Analysis',
  'Google Vision AI',
  'https://vision.googleapis.com/v1/images:annotate?features=SAFE_SEARCH',
  'YOUR_GOOGLE_SAFETY_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Custom Safety API
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Custom Safety API',
  'Custom Safety API',
  'https://your-custom-safety-api.com/v1/analyze',
  'YOUR_CUSTOM_SAFETY_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- VIDEO ANALYSIS APIs
-- =====================================================

-- OpenAI Video Analysis
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'OpenAI Video Analysis',
  'OpenAI Vision',
  'https://api.openai.com/v1/chat/completions',
  'sk-YOUR_OPENAI_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Computer Vision API
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Video Analysis API',
  'Computer Vision API',
  'https://api.microsoft.com/computervision/v1.0/video/analyze',
  'YOUR_COMPUTER_VISION_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- LOGISTICS & SHIPPING APIs (Already in TD)
-- =====================================================

-- FedEx API
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'FedEx Tracking',
  'FedEx',
  'https://apis.fedex.com/track/v1/trackingDocuments',
  'YOUR_FEDEX_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- UPS API
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'UPS Tracking',
  'UPS',
  'https://onlinetools.ups.com/rest/Track',
  'YOUR_UPS_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- WEB SCRAPING APIs
-- =====================================================

-- ScrapingBee
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'ScrapingBee Web Scraping',
  'Web Scraping API',
  'https://app.scrapingbee.com/api/v1/',
  'YOUR_SCRAPINGBEE_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Bright Data
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Bright Data Scraping',
  'Web Scraping API',
  'https://api.brightdata.com/scraping',
  'YOUR_BRIGHT_DATA_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- PROMPT ENHANCEMENT & AI APIs (From EnhancePromptModal)
-- =====================================================

-- AI Prompt Enhancement Service
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'AI Prompt Enhancer',
  'AI Prompt Service',
  'https://api.promptai.com/v1/enhance',
  'YOUR_AI_PROMPT_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Template Management API
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Template Service',
  'Prompt Templates',
  'https://api.templates.com/v1/prompts/templates',
  'YOUR_TEMPLATE_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- FILE STORAGE & UPLOAD APIs
-- =====================================================

-- AWS S3 Storage
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'AWS S3 File Storage',
  'File Storage',
  'https://s3.amazonaws.com',
  'AWS_ACCESS_KEY_ID:YOUR_AWS_ACCESS_KEY_ID_HERE,SECRET_ACCESS_KEY:YOUR_AWS_SECRET_ACCESS_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Google Cloud Storage
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Google Cloud Storage',
  'File Storage',
  'https://storage.googleapis.com',
  'YOUR_GOOGLE_CLOUD_STORAGE_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- RESOURCE MANAGEMENT APIs
-- =====================================================

-- Equipment Resource API
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Equipment Database API',
  'Resource Management',
  'https://api.equipment.com/v1/equipment',
  'YOUR_EQUIPMENT_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Materials Resource API
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Materials Database API',
  'Resource Management',
  'https://api.materials.com/v1/materials',
  'YOUR_MATERIALS_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Services Resource API
INSERT INTO external_apis (
  api_name,
  api_type,
  endpoint_url,
  api_key,
  organization_id,
  is_active,
  created_at,
  updated_at
) VALUES (
  'Services Database API',
  'Resource Management',
  'https://api.services.com/v1/services',
  'YOUR_SERVICES_API_KEY_HERE',
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Check all configurations by API type
SELECT
  api_type,
  COUNT(*) as count,
  STRING_AGG(api_name, ', ') as configurations
FROM external_apis
WHERE is_active = true
GROUP BY api_type
ORDER BY api_type;

-- Display all active configurations
SELECT
  api_name,
  api_type,
  LEFT(api_key, 15) || '...' as api_key_preview,
  is_active,
  created_at
FROM external_apis
WHERE is_active = true
ORDER BY api_type, api_name;

-- =====================================================
-- USAGE INSTRUCTIONS
-- =====================================================
/*
To use this script:

1. Replace all placeholder values like:
   - 'sk-YOUR_OPENAI_API_KEY_HERE' with actual API keys
   - 'tvly-YOUR_TAVILY_API_KEY_HERE' with actual keys
   - 'YOUR_GOOGLE_VISION_API_KEY_HERE' with actual keys
   - etc.

2. Execute in Supabase SQL Editor or PostgreSQL client:
   psql -d your_database_name -f external-api-templates.sql

3. Optional: Adjust organization_id from 'default-org' to your actual org
4. Some APIs support multiple configurations (dev/staging/prod environments)
5. Update endpoint URLs if they change (APIs sometimes update their endpoints)

Important Notes:
- Store actual API keys securely and use environment variables or secure key management
- Enable/disable configurations using the is_active column
- The UNIQUE constraint on (api_name, api_type) prevents duplicates
- Some APIs may require additional configuration parameters not covered here

Templates provided:
- ✅ Text Generation: OpenAI, Claude, Google Gemini
- ✅ Image Processing: OpenAI DALL-E, Google Vision
- ✅ Voice Recognition: Whisper, Google Speech
- ✅ Computer Vision: GPT-4 Vision, AWS Rekognition, Roboflow
- ✅ Search APIs: Tavily, Google Search, Bing
- ✅ Safety Analysis: OpenAI, Google Vision (safety focus)
- ✅ Video Analysis: OpenAI Vision, Azure Computer Vision
- ✅ Shipping: FedEx, UPS (logistics)
- ✅ Web Scraping: ScrapingBee, Bright Data
*/
