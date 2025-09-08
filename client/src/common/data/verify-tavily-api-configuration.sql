-- Verify Tavily API Configuration SQL Script
-- Generated on 2025-08-29T18:00:00.000Z
-- Verifies that Tavily API configuration is properly set up

-- =====================================================
-- CHECK EXTERNAL APIS TABLE EXISTS
-- =====================================================
-- Verify that the external_apis table exists and has the correct structure
SELECT
  schemaname,
  tablename,
  tableowner
FROM pg_tables
WHERE tablename = 'external_apis';

-- =====================================================
-- GET TABLE STRUCTURE
-- =====================================================
-- Verify the structure of the external_apis table
SELECT
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'external_apis'
ORDER BY ordinal_position;

-- =====================================================
-- SHOW ALL EXTERNAL API CONFIGURATIONS
-- =====================================================
SELECT
  id,
  api_name,
  api_type,
  endpoint_url,
  LEFT(api_key, 10) || '...' as api_key_preview,
  organization_id,
  is_active,
  created_at,
  updated_at
FROM external_apis
ORDER BY api_type, created_at DESC;

-- =====================================================
-- VERIFY TAVILY API CONFIGURATION
-- =====================================================
-- Check specifically for Tavily API configurations
SELECT
  id,
  api_name,
  api_type,
  endpoint_url,
  LEFT(api_key, 10) || '...' as api_key_preview,
  organization_id,
  is_active,
  created_at
FROM external_apis
WHERE api_type = 'Tavily'
ORDER BY created_at DESC;

-- =====================================================
-- COUNT ACTIVE CONFIGURATIONS BY TYPE
-- =====================================================
SELECT
  api_type,
  COUNT(*) as total_count,
  COUNT(CASE WHEN is_active = true THEN 1 END) as active_count,
  COUNT(CASE WHEN is_active = false THEN 1 END) as inactive_count
FROM external_apis
GROUP BY api_type
ORDER BY api_type;

-- =====================================================
-- CHECK FOR DUPLICATE TAVILY CONFIGURATIONS
-- =====================================================
-- Identify if there are multiple Tavily configurations (which might cause conflicts)
SELECT
  COUNT(*) as tavily_config_count,
  COUNT(CASE WHEN is_active = true THEN 1 END) as active_tavily_configs
FROM external_apis
WHERE api_type = 'Tavily';

-- =====================================================
-- VALIDATION QUERIES
-- =====================================================

-- 1. Check if there's at least one active Tavily configuration
DO $$
DECLARE
    tavily_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO tavily_count
    FROM external_apis
    WHERE api_type = 'Tavily' AND is_active = true;

    IF tavily_count = 0 THEN
        RAISE NOTICE 'WARNING: No active Tavily API configuration found!';
        RAISE NOTICE 'Please run add-tavily-api-configuration.sql or configure through UI';
    ELSIF tavily_count = 1 THEN
        RAISE NOTICE 'SUCCESS: Exactly one active Tavily API configuration found';
    ELSIF tavily_count > 1 THEN
        RAISE NOTICE 'WARNING: Multiple active Tavily configurations found (%). This may cause issues.', tavily_count;
        RAISE NOTICE 'Consider deactivating older configurations';
    END IF;
END $$;

-- 2. Check if API keys exist (not placeholder values)
DO $$
DECLARE
    placeholder_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO placeholder_count
    FROM external_apis
    WHERE api_type = 'Tavily'
      AND (api_key LIKE '%YOUR%' OR api_key LIKE '%HERE%' OR LENGTH(api_key) < 10);

    IF placeholder_count > 0 THEN
        RAISE NOTICE 'WARNING: % Tavily configuration(s) have placeholder API keys!', placeholder_count;
        RAISE NOTICE 'Please update with real Tavily API keys';
    ELSE
        RAISE NOTICE 'SUCCESS: All Tavily configurations appear to have real API keys';
    END IF;
END $$;

-- =====================================================
-- CONTACT SCRAPER READINESS CHECK
-- =====================================================
-- Verify that both Contact Scraper prompts and Tavily API are configured

-- Check Contact Scraper Prompts
SELECT
  'Contact Scraper Prompts' as feature,
  COUNT(*) as count,
  'Ready' as status
FROM prompts
WHERE category = 'procurement' AND name LIKE '%Contact%'
  AND is_active = true;

-- Check Tavily API Configuration
SELECT
  'Tavily API Configuration' as feature,
  COUNT(*) as count,
  CASE
    WHEN COUNT(*) > 0 THEN 'Ready'
    ELSE 'Not Configured'
  END as status
FROM external_apis
WHERE api_type = 'Tavily' AND is_active = true;

-- =====================================================
-- COMPLETE SYSTEM STATUS
-- =====================================================
DO $$
DECLARE
    prompt_count INTEGER;
    tavily_count INTEGER;
BEGIN
    -- Check Contact Scraper prompts
    SELECT COUNT(*) INTO prompt_count
    FROM prompts
    WHERE category = 'procurement' AND name LIKE '%Contact%';
    
    -- Check Tavily API
    SELECT COUNT(*) INTO tavily_count
    FROM external_apis
    WHERE api_type = 'Tavily' AND is_active = true;

    -- Give overall status
    RAISE NOTICE '';
    RAISE NOTICE '=== CONTACT SCRAPER SYSTEM STATUS ===';
    RAISE NOTICE 'Contact Scraper Prompts: %', prompt_count;
    RAISE NOTICE 'Active Tavily API Configs: %', tavily_count;
    
    IF prompt_count > 0 AND tavily_count > 0 THEN
        RAISE NOTICE '🎉 SYSTEM STATUS: FULLY CONFIGURED - Ready to use Contact Scraper!';
        RAISE NOTICE '📍 Access at: http://localhost:3001/pages/01900-procurement/scope-of-work';
    ELSIF prompt_count > 0 THEN
        RAISE NOTICE '⚠️  SYSTEM STATUS: Missing Tavily API - Configure through External API Settings';
        RAISE NOTICE '📍 External API Settings: http://localhost:3001/pages/02050-information-technology/external-api-settings';
    ELSIF tavily_count > 0 THEN
        RAISE NOTICE '⚠️  SYSTEM STATUS: Missing AI Prompts - Deploy contact-scraper-prompts.sql';
    ELSE
        RAISE NOTICE '❌ SYSTEM STATUS: Not Configured - Deploy both scripts';
    END IF;
END $$;

-- =====================================================
-- EXECUTION INSTRUCTIONS
-- =====================================================
-- To execute this script:
-- 1. Connect to your PostgreSQL/Supabase database
-- 2. Run: psql -d your_database_name -f verify-tavily-api-configuration.sql
--    OR execute in your Supabase SQL editor
--
-- The script will show you:
-- • Current database schema and table structure
-- • All external API configurations
-- • Tavily API specific configurations
-- • System readiness status
-- • Any warnings or issues that need attention
