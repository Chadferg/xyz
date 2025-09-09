-- DEBUG: Check current state of prompts table and identify issues
SELECT
  p.id,
  p.name,
  LEFT(p.content, 200) as content_preview,
  p.key,
  p.type,
  p.category,
  CASE
    WHEN p.name = 'Enhanced AI Correspondence Analyser - Construction Industry Specialist'
      AND (p.key IS NULL OR p.key = '') THEN '❌ SPECIALIST RECORD MISSING KEY'
    WHEN p.name != 'Enhanced AI Correspondence Analyser - Construction Industry Specialist'
      AND p.name LIKE '%Correspondence%' THEN '🗑️ SHOULD BE DELETED'
    ELSE '✅ OK'
  END as status
FROM public.prompts p
WHERE p.name LIKE '%Correspondence%'
ORDER BY p.updated_at DESC;

-- Check if agent can find the prompt via key lookup
SELECT 'TEST KEY LOOKUP' as test_type,
       COUNT(*) as records_found_by_key
FROM public.prompts p
WHERE p.key = 'contracts_correspondence_agent';

-- Check if agent can find the prompt via type/category
SELECT 'TEST TYPE LOOKUP' as test_type,
       COUNT(*) as matching_prompts
FROM public.prompts p
WHERE p.type = 'coding' AND p.category = 'contracts';

-- VERIFICATION: Show the actual specialist prompt content
SELECT
  p.id,
  p.name,
  LENGTH(p.content) as content_length,
  p.key as lookup_key,
  p.updated_at,
  LEFT(p.content, 500) as content_head
FROM public.prompts p
WHERE p.name = 'Enhanced AI Correspondence Analyser - Construction Industry Specialist';
