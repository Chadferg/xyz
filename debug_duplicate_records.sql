-- CRITICAL: Identify the duplicate records causing the key conflict

SELECT
  id,
  name,
  LENGTH(content) as content_length,
  LEFT(REPLACE(content, E'\n', ' '), 150) as preview,
  CASE
    WHEN content LIKE '%COMPREHENSIVE AI CONTRACTUAL COMPLIANCE ASSESSOR%' THEN '✅ TRUE SPECIALIST'
    WHEN content LIKE '%You are a professional contracts correspondence agent%' THEN '❌ BASIC FALLBACK'
    ELSE '⚠️ OTHER CONTENT'
  END as content_type
FROM public.prompts
WHERE key = 'contracts_correspondence_agent'
ORDER BY created_at DESC;

-- The fix: Keep the TRUE specialist, remove key from others
UPDATE public.prompts
SET key = CONCAT('contracts_correspondence_agent_archive_', id)
WHERE content LIKE '%You are a professional contracts correspondence agent%'
  AND key = 'contracts_correspondence_agent'
  AND name != 'Enhanced AI Correspondence Analyser - Construction Industry Specialist';

-- Now the query should show only ONE record with the specialist title
SELECT
  COUNT(*) as prompt_count,
  name,
  'Should now be Construction Industry Specialist' as verification
FROM public.prompts
WHERE key = 'contracts_correspondence_agent';
