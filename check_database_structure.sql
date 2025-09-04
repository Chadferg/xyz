-- =======================================================
-- DATABASE STRUCTURE VERIFICATION
-- =======================================================
-- Run this script first to gather database structure information
-- before creating the mock data SQL script
-- =======================================================

-- Check what users exist in auth.users
SELECT
  'Users in auth.users' as info_type,
  COUNT(*) as count
FROM auth.users;

-- Get sample user IDs
SELECT
  'Sample Users' as info_type,
  id as user_id,
  email,
  created_at::date as created_date,
  last_sign_in_at::date as last_sign_in,
  CASE WHEN confirmed_at IS NOT NULL THEN 'Confirmed' ELSE 'Unconfirmed' END as status
FROM auth.users
LIMIT 5;

-- Check what companies exist
SELECT
  'Companies' as info_type,
  COUNT(*) as count
FROM companies;

-- Check what companies exist (if table exists)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'companies') THEN
    RAISE NOTICE 'Companies table exists - checking contents...';
    PERFORM 1 FROM (SELECT 'Companies' as info_type, COUNT(*)::text as count FROM companies) x;
  ELSE
    RAISE NOTICE 'Companies table does not exist';
  END IF;
END $$;

-- Check document stores
SELECT
  'Document Stores' as info_type,
  COUNT(*) as count
FROM document_stores
WHERE true;

-- Check document stores (sample data)
SELECT
  'Document Stores' as info_type,
  id,
  name,
  created_at::date as created_date
FROM document_stores
ORDER BY created_at DESC
LIMIT 3;

-- Check document categories
SELECT
  'Document Categories' as info_type,
  COUNT(*) as count
FROM document_categories
WHERE true;

-- Check document categories (sample data)
SELECT
  'Document Categories' as info_type,
  id,
  name,
  created_at::date as created_date
FROM document_categories
ORDER BY created_at DESC
LIMIT 3;

-- Show the foreign key constraints for the document control tables
SELECT
  'Foreign Key Constraints' as info_type,
  tc.table_name,
  kcu.column_name,
  ccu.table_name as referenced_table,
  ccu.column_name as referenced_column
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_name IN ('a_00900_doccontrol_documents', 'a_00900_doccontrol_document_versions')
ORDER BY tc.table_name, kcu.column_name;

-- Check table schemas
SELECT
  'Table Structure' as info_type,
  table_name,
  column_name,
  data_type,
  is_nullable,
  column_default,
  CASE WHEN position('_fkey' in constraint_name) > 0 THEN 'FOREIGN KEY' ELSE 'NO' END as key_type
FROM information_schema.columns c
LEFT JOIN information_schema.key_column_usage kcu ON c.column_name = kcu.column_name
  AND c.table_name = kcu.table_name
LEFT JOIN information_schema.table_constraints tc ON kcu.constraint_name = tc.constraint_name
  AND tc.constraint_type = 'FOREIGN KEY'
WHERE table_name IN ('a_00900_doccontrol_documents', 'a_00900_doccontrol_document_versions')
ORDER BY table_name, ordinal_position;
