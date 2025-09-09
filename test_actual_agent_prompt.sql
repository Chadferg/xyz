-- CRITICAL VERIFICATION: What is the agent ACTUALLY getting right now?

-- 1. CHECK the actual prompt being served to agents
SELECT
  id,
  name,
  key,
  LENGTH(content) as length,
  LEFT(REPLACE(content, E'\n', ' '), 300) as actual_content_start,
  CASE
    WHEN content LIKE '%COMPREHENSIVE AI CONTRACTUAL COMPLIANCE ASSESSOR%' THEN '✅ CONSTRUCTION INDUSTRY SPECIALIST - CORRECT'
    WHEN content LIKE '%You are a professional contracts correspondence agent%' THEN '❌ BASIC FALLBACK - WRONG'
    WHEN LEFT(content, 50) LIKE '%#%' THEN '⚠️ SAW MARKDOWN HEADER'
    ELSE '❌ UNKNOWN'
  END as prompt_type
FROM public.prompts
WHERE key = 'contracts_correspondence_agent';

-- 2. Also get the content in raw form for comparison
SELECT content
FROM public.prompts
WHERE key = 'contracts_correspondence_agent';

-- COMPARISON: The agent SHOULD be getting this exact prompt:
-- If not, there's still something wrong!
