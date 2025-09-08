-- Add Tavily API Configuration SQL Script
-- Generated on 2025-08-29T18:00:00.000Z
-- Creates a sample Tavily API configuration for Contact Scraper

-- =====================================================
-- INSERT TAVILY API CONFIGURATION
-- =====================================================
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
  'Tavily Search API',
  'Tavily',
  'https://api.tavily.com/search',
  'tvly-YOUR_API_KEY_HERE', -- Replace with actual Tavily API key
  'default-org',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- =====================================================
-- VERIFICATION QUERY
-- =====================================================
-- Check if the configuration was added successfully
SELECT
  id,
  api_name,
  api_type,
  endpoint_url,
  LEFT(api_key, 10) || '...' as api_key_preview,
  is_active,
  created_at
FROM external_apis
WHERE api_type = 'Tavily'
ORDER BY created_at DESC
LIMIT 1;

-- =====================================================
-- UPDATE EXISTING CONFIGURATION (if needed)
-- =====================================================
-- Uncomment and modify the following query to update an existing configuration
-- UPDATE external_apis
-- SET api_key = 'tvly-YOUR_NEW_API_KEY_HERE',
--     updated_at = CURRENT_TIMESTAMP
-- WHERE api_type = 'Tavily' AND api_name = 'Tavily Search API';

-- =====================================================
-- EXECUTION INSTRUCTIONS
-- =====================================================
-- To execute this script:
-- 1. Replace 'tvly-YOUR_API_KEY_HERE' with your actual Tavily API key
-- 2. Connect to your PostgreSQL/Supabase database
-- 3. Run: psql -d your_database_name -f add-tavily-api-configuration.sql
--    OR execute in your Supabase SQL editor

-- =====================================================
-- ALTERNATIVE: ADD MULTIPLE CONFIGURATIONS
-- =====================================================
-- Uncomment the following INSERT statements to add multiple Tavily configurations

-- INSERT INTO external_apis (api_name, api_type, endpoint_url, api_key, organization_id, is_active, created_at, updated_at)
-- VALUES ('Tavily Search API - Production', 'Tavily', 'https://api.tavily.com/search', 'tvly-PROD_KEY_HERE', 'default-org', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- INSERT INTO external_apis (api_name, api_type, endpoint_url, api_key, organization_id, is_active, created_at, updated_at)
-- VALUES ('Tavily Search API - Development', 'Tavily', 'https://api.tavily.com/search', 'tvly-DEV_KEY_HERE', 'default-org', false, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- =====================================================
-- CLEANUP (if needed)
-- =====================================================
-- Uncomment to remove all Tavily configurations
-- DELETE FROM external_apis WHERE api_type = 'Tavily';

-- =====================================================
-- SHOW ALL TAVILY CONFIGURATIONS
-- =====================================================
-- Display all Tavily API configurations
-- SELECT * FROM external_apis WHERE api_type = 'Tavily' ORDER BY created_at DESC;
