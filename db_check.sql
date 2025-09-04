-- Quick database check for 00900 Document Control tables

-- Check if tables exist
SELECT
  schemaname,
  tablename,
  tableowner
FROM pg_catalog.pg_tables
WHERE schemaname = 'public'
  AND tablename LIKE '%00900%';

-- Check document table content
SELECT
  id,
  title,
  status,
  discipline,
  created_at
FROM a_00900_doccontrol_documents
ORDER BY created_at DESC;

-- Check version table content (with document join)
SELECT
  d.title as document_title,
  v.version_number,
  v.status,
  v.changes_summary,
  v.created_at
FROM a_00900_doccontrol_document_versions v
LEFT JOIN a_00900_doccontrol_documents d ON v.document_id = d.id
ORDER BY d.title, v.version_number;

-- Count documents and versions
SELECT
  'Documents' as table_name,
  COUNT(*) as count
FROM a_00900_doccontrol_documents
UNION ALL
SELECT
  'Versions' as table_name,
  COUNT(*) as count
FROM a_00900_doccontrol_document_versions;

-- Check recent documents (in case they exist but are old)
SELECT
  id,
  title,
  status,
  created_at
FROM a_00900_doccontrol_documents
WHERE created_at > CURRENT_TIMESTAMP - INTERVAL '1 hour'
ORDER BY created_at DESC;
