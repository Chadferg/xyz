-- TEST: Simulate what the PromptsService does when looking up the correspondence prompt

-- Simulate the agent's call: getContractsPromptByType('correspondence')
-- This should call getPromptByKey('contracts_correspondence_agent')

SELECT
  '🔍 SIMULATING AGENT LOOKUP' as test_phase,
  COUNT(*) as look_records_found,
  COUNT(CASE WHEN key = 'contracts_correspondence_agent' THEN 1 END) as key_matches,
  COUNT(CASE WHEN name = 'Enhanced AI Correspondence Analyser - Construction Industry Specialist' THEN 1 END) as specialist_records,
  COUNT(CASE WHEN category = 'contracts' AND type = 'coding' THEN 1 END) as contract_coding_records
FROM public.prompts
WHERE name LIKE '%Correspondence%' OR key = 'contracts_correspondence_agent';

-- CHECK: What does the actual specialist record look like?
SELECT
  '📋 SPECIALIST RECORD DETAILS' as record_info,
  id,
  name,
  key,
  type,
  category,
  LEFT(content, 100) as content_head,
  LENGTH(content) as content_length,
  created_at,
  updated_at
FROM public.prompts
WHERE name LIKE '%Enhanced AI Correspondence%'
ORDER BY updated_at DESC;

-- CHECK: What prompts would match getContractsPromptByType() method?
SELECT
  '📋 CONTRACTS TYPE MATCH CANDIDATES' as candidate_prompts,
  id,
  name,
  key,
  type,
  category,
  LEFT(content, 100) as content_preview
FROM public.prompts p
WHERE (key = 'contracts_correspondence_agent')
   OR (type = 'coding' AND category = 'contracts' AND key IS NOT NULL)
   OR (name LIKE '%Correspondence%' AND category = 'contracts')
ORDER BY
  CASE
    WHEN key = 'contracts_correspondence_agent' THEN 1
    WHEN name = 'Enhanced AI Correspondence Analyser - Construction Industry Specialist' THEN 2
    ELSE 3
  END;
