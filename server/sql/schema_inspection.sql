-- ======================================================================================
-- DATABASE SCHEMA INSPECTION FOR VECTOR SEARCH ENHANCEMENT
--
-- Run these queries to inspect your actual table schemas
-- This will help us create the correct indexes and functions
-- ======================================================================================

-- ======================================================================================
-- 1. LIST ALL TABLES IN PUBLIC SCHEMA
-- ======================================================================================
SELECT
    table_schema,
    table_name,
    table_type,
    row_estimate
FROM information_schema.tables
WHERE table_schema = 'public'
    AND table_type = 'BASE TABLE'
    AND table_name NOT LIKE '%supabase%'
ORDER BY table_name;

-- ======================================================================================
-- 2. INSPECT DOCUMENT TABLE COLUMNS (try different possible table names)
-- ======================================================================================

-- Option A: Schema-specific naming
SELECT *
FROM information_schema.columns
WHERE table_name = 'a_00900_doccontrol_documents'
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- Option B: Legacy naming
SELECT *
FROM information_schema.columns
WHERE table_name = 'doccontrol'
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- Option C: Standard naming
SELECT *
FROM information_schema.columns
WHERE table_name = 'documents'
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- Option D: Alternative naming
SELECT *
FROM information_schema.columns
WHERE table_name = 'document_control'
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- ======================================================================================
-- 3. INSPECT EMAIL TABLE COLUMNS
-- ======================================================================================
SELECT *
FROM information_schema.columns
WHERE table_name = 'emails'
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- ======================================================================================
-- 4. SAMPLE DATA INSPECTION TO SEE ACTUAL STRUCTURE
-- ======================================================================================

-- Get sample row from each potential document table (uncomment the one that works)
-- SELECT * FROM a_00900_doccontrol_documents LIMIT 3;
-- SELECT * FROM doccontrol LIMIT 3;
-- SELECT * FROM documents LIMIT 3;
-- SELECT * FROM document_control LIMIT 3;

-- Get sample from emails
-- SELECT * FROM emails LIMIT 3;

-- ======================================================================================
-- 5. CHECK OBJECT TYPE COLUMNS (for keywords, tags, metadata)
-- ======================================================================================

-- Check if a_00900_doccontrol_documents has object columns
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'a_00900_doccontrol_documents'
    AND table_schema = 'public'
    AND data_type IN ('json', 'jsonb', 'ARRAY')
ORDER BY ordinal_position;

-- ======================================================================================
-- 6. TEXT COLUMN INSPECTION FOR SEARCHABLE CONTENT
-- ======================================================================================

-- Find all text columns in possible document tables
SELECT
    table_name,
    column_name,
    data_type,
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
    AND table_name IN ('a_00900_doccontrol_documents', 'doccontrol', 'documents', 'document_control')
    AND data_type IN ('text', 'varchar', 'character varying')
ORDER BY table_name, ordinal_position;

-- ======================================================================================
-- ======================================================================================
-- AFTER RUNNING THESE QUERIES, SHARE THE RESULTS TO TELL ME:
-- ======================================================================================
-- ======================================================================================

/*
INSTRUCTIONS FOR SCHEMA ANALYSIS:

1. Run queries #1-3 to see which tables exist and their columns
2. Uncomment and run query #4 to see actual data structure
3. Run query #5 to check if you have JSON/object columns
4. Run query #6 to see all text columns that can be searched

THEN TELL ME:

A) Which document table actually exists? (a_00900_doccontrol_documents, doccontrol, documents, etc.)
B) What are the main text columns for search? (title, description, content, etc.)
C) Do you have JSON columns for metadata/keywords/tags?
D) Share the sample data structure from query #4

EXAMPLE RESULT SUMMARY:
------------------------

1. MAIN DOCUMENT TABLE: a_00900_doccontrol_documents
2. SEARCHABLE COLUMNS: title, description, keywords (jsonb), tags (text[])
3. JSON METADATA COLUMN: metadata (jsonb) with keys: 'ui.author', etc.
4. SAMPLE ROW STRUCTURE:
   {
     "id": "uuid",
     "title": "Contract Document.pdf",
     "description": "Main contract agreement",
     "keywords": ["contract", "agreement", "legal"],
     "tags": ["important", "legal"],
     "status": "active",
     "organization_id": "uuid",
     "created_at": "2025-01-01T00:00:00Z"
   }

Once you share this info, I can create the exact indexes and functions for your schema!
*/

-- ======================================================================================
-- END OF SCHEMA INSPECTION
-- ======================================================================================
