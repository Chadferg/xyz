-- URGENT: Check which prompt the agent is ACTUALLY USING right now
-- Find the two records with the key and compare their content

SELECT
  id,
  name,
  key,
  LENGTH(content) as content_length,
  CASE
    WHEN content LIKE '%COMPREHENSIVE AI CONTRACTUAL COMPLIANCE ASSESSOR%' THEN '✅ CONSTRUCTION INDUSTRY SPECIALIST'
    WHEN content LIKE '%You are a professional contracts correspondence agent%' THEN '⚠️ BASIC AGENT FALLBACK'
    ELSE '❌ OTHER VERSION'
  END as prompt_version,
  CASE
    WHEN content LIKE '%verbatim%' OR content LIKE '%substantiate%' THEN '✅ ADVANCED FEATURES'
    ELSE '❌ BASIC FEATURES'
  END as capability_level,
  LEFT(REPLACE(content, E'\n', ' '), 200) as content_preview
FROM public.prompts
WHERE key = 'contracts_correspondence_agent'
ORDER BY updated_at DESC;

-- THE CRITICAL QUESTION: If both have the same key, which one wins?
SELECT
  name,
  'Current database sorting may pick this first' as winner_status,
  LENGTH(content) as content_length
FROM public.prompts
WHERE key = 'contracts_correspondence_agent'
ORDER BY created_at ASC
LIMIT 1;

-- IMMEDIATE CLEANUP: Ensure only Construction Industry Specialist has this key
UPDATE public.prompts
SET key = NULL
WHERE key = 'contracts_correspondence_agent'
  AND name != 'Enhanced AI Correspondence Analyser - Construction Industry Specialist';

-- VERIFICATION: Should now have exactly ONE record with the key
SELECT COUNT(*) as records_with_key
FROM public.prompts
WHERE key = 'contracts_correspondence_agent';
