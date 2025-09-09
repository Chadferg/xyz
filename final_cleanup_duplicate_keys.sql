-- FINAL CLEANUP: Actually see the content to differentiate the records

SELECT
  id,
  name,
  LENGTH(content) as length,
  LEFT(REPLACE(content, E'\n', ' '), 200) as content_start,
  CASE
    WHEN LENGTH(content) > 5000 THEN '✅ LONG: CONSTRUCTION INDUSTRY SPECIALIST'
    WHEN LENGTH(content) < 1000 THEN '❌ SHORT: MAYBE BASIC FALLBACK'
    ELSE '⚠️ MEDIUM LENGTH'
  END as likely_specialist
FROM public.prompts
WHERE key = 'contracts_correspondence_agent'
ORDER BY created_at DESC;

-- Manual identification: The ORIGINAL specialist record should have MORE advanced features
-- Let's check for specific advanced features that only the real specialist should have
SELECT
  id,
  name,
  CASE WHEN content LIKE '%verbatim text extraction%' THEN '✅ ADVANCED' ELSE '❌ BASIC' END as verbosity_test,
  CASE WHEN content LIKE '%market rate analysis%' THEN '✅ ADVANCED' ELSE '❌ BASIC' END as market_analysis,
  CASE WHEN content LIKE '%substantiate all claims%' THEN '✅ ADVANCED' ELSE '❌ BASIC' END as substantiation,
  CASE WHEN content LIKE '%contractual entitlement calculations%' THEN '✅ ADVANCED' ELSE '❌ BASIC' END as entitlement_calc,
  CASE WHEN content LIKE '%geotechnical investigation%' THEN '✅ ADVANCED' ELSE '❌ BASIC' END as geotech_analysis
FROM public.prompts
WHERE key = 'contracts_correspondence_agent';

-- CHOSEN SOLUTION: Keep the record with MOST advanced features
-- Archive the other one (the basic/broken version)
WITH candidate_analysis AS (
  SELECT
    id,
    (CASE WHEN content LIKE '%verbatim text extraction%' THEN 1 ELSE 0 END +
     CASE WHEN content LIKE '%market rate analysis%' THEN 1 ELSE 0 END +
     CASE WHEN content LIKE '%substantiate all claims%' THEN 1 ELSE 0 END +
     CASE WHEN content LIKE '%geotechnical investigation%' THEN 1 ELSE 0 END +
     CASE WHEN content LIKE '%contractual entitlement%' THEN 1 ELSE 0 END) as advanced_score
  FROM public.prompts
  WHERE key = 'contracts_correspondence_agent'
)
UPDATE public.prompts
SET key = CONCAT('archived_duplicate_', EXTRACT(epoch FROM now())::text, '_', id)
FROM candidate_analysis ca
WHERE public.prompts.id = ca.id
  AND advanced_score < (SELECT MAX(advanced_score) FROM candidate_analysis);

-- FINAL VERIFICATION
SELECT
  id,
  key,
  name,
  LENGTH(content) as content_length,
  'Only one should remain active now' as status
FROM public.prompts
WHERE key = 'contracts_correspondence_agent';
