-- TEST DOCUMENT CONNECTION VIA WEB UI
-- This SQL will verify document access and enhanced prompt status

-- Step 1: Check if document_references table is populated (should show the 8 records)
SELECT
  COUNT(*) as total_documents,
  COUNT(DISTINCT dt.document_type) as unique_types,
  STRING_AGG(DISTINCT dt.document_type, ', ') as document_types
FROM document_references dr
JOIN document_types dt ON dr.document_type_id = dt.id;

-- Step 2: Test agent document access (these should find records)
SELECT dr.identifier, dr.title, dt.document_type, dr.metadata
FROM document_references dr
JOIN document_types dt ON dr.document_type_id = dt.id
WHERE dr.identifier IN ('VI-003', 'DWG-STR-FD-012-Rev-B', 'BB/DHBEP/C001')
ORDER BY dr.identifier;

-- Step 3: Check enhanced prompt status (should show the markers if applied)
SELECT
  id,
  LEFT(content, 300) as prompt_start,
  CASE WHEN content LIKE '%ENHANCED_PROMPT_ACTIVE_v4.1_TESTING_MODE%' THEN '✅ ENHANCED ACTIVE'
       WHEN content LIKE '%VERBATIM_CLAUSE_ACTIVE%' THEN '⚠️ PARTIALLY ACTIVE'
       ELSE '❌ NOT ENHANCED' END as prompt_status
FROM prompts
WHERE id = '550e8400-e29b-41d4-a716-446655440000';

-- Step 4: Show document reference counts by type
SELECT
  dt.document_type as type,
  COUNT(dr.id) as count,
  STRING_AGG(dr.identifier, ', ' ORDER BY dr.identifier) as identifiers
FROM document_types dt
LEFT JOIN document_references dr ON dt.id = dr.document_type_id
WHERE dt.document_type IN ('variation', 'technical', 'correspondence')
GROUP BY dt.document_type
ORDER BY dt.document_type;
