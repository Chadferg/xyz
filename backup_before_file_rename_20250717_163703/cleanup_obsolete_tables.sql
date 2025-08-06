-- Cleanup Script for Obsolete Tables
-- This script identifies and removes tables that are no longer required for the hybrid email management system

-- =====================================================
-- TABLE ANALYSIS FOR EMAIL MANAGEMENT SYSTEM
-- =====================================================

-- ✅ REQUIRED TABLES (DO NOT REMOVE)
-- All email management tables are REQUIRED for the hybrid system:
-- - emails (core email storage - metadata + small content)
-- - email_attachments (attachment metadata - references to storage buckets)
-- - email_content_storage (references for large content in storage buckets)
-- - email_threads (email conversation threading)
-- - email_drafts (draft email storage)
-- - email_providers (email provider configurations - Gmail, Outlook, etc.)
-- - email_sync_log (email synchronization tracking)
-- - email_search_history (user search history)
-- - email_ai_processing_queue (AI processing queue for emails)
-- - email_templates (email templates for composition)
-- - user_email_accounts (user email account configurations)

-- ❌ POTENTIALLY OBSOLETE TABLES
-- dropdown_selections - Generic UI component table, not related to email functionality
-- flowise_documents - Used by Flowise chatbot system (KEEP - used by other systems)

-- =====================================================
-- SAFE CLEANUP OF OBSOLETE TABLES
-- =====================================================

-- Check if dropdown_selections table exists and is used
DO $$
DECLARE
    table_exists boolean;
    row_count integer;
BEGIN
    -- Check if table exists
    SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'dropdown_selections'
    ) INTO table_exists;
    
    IF table_exists THEN
        -- Check if table has data
        EXECUTE 'SELECT COUNT(*) FROM dropdown_selections' INTO row_count;
        
        RAISE NOTICE 'dropdown_selections table exists with % rows', row_count;
        
        -- If table is empty or has minimal data, it's likely obsolete
        IF row_count = 0 THEN
            RAISE NOTICE 'dropdown_selections table is empty - safe to remove';
            DROP TABLE dropdown_selections;
            RAISE NOTICE 'Dropped empty dropdown_selections table';
        ELSIF row_count < 10 THEN
            RAISE NOTICE 'dropdown_selections table has minimal data (% rows) - review before removal', row_count;
            -- Uncomment the next line to force removal if confirmed obsolete
            -- DROP TABLE dropdown_selections;
        ELSE
            RAISE NOTICE 'dropdown_selections table has significant data (% rows) - keeping table', row_count;
        END IF;
    ELSE
        RAISE NOTICE 'dropdown_selections table does not exist';
    END IF;
END $$;

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- List all email-related tables to verify they exist
SELECT 
    table_name,
    CASE 
        WHEN table_name LIKE 'email_%' OR table_name = 'user_email_accounts' THEN '✅ REQUIRED'
        WHEN table_name = 'flowise_documents' THEN '🔒 KEEP (used by other systems)'
        WHEN table_name = 'dropdown_selections' THEN '❌ POTENTIALLY OBSOLETE'
        ELSE '❓ REVIEW'
    END as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND (
    table_name LIKE 'email_%' 
    OR table_name = 'user_email_accounts'
    OR table_name = 'dropdown_selections'
    OR table_name = 'flowise_documents'
)
ORDER BY 
    CASE 
        WHEN table_name LIKE 'email_%' OR table_name = 'user_email_accounts' THEN 1
        WHEN table_name = 'flowise_documents' THEN 2
        ELSE 3
    END,
    table_name;

-- Count rows in each email table to verify data integrity
DO $$
DECLARE
    rec record;
    row_count integer;
BEGIN
    RAISE NOTICE '=== EMAIL SYSTEM TABLE ROW COUNTS ===';
    
    FOR rec IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND (table_name LIKE 'email_%' OR table_name = 'user_email_accounts')
        ORDER BY table_name
    LOOP
        EXECUTE format('SELECT COUNT(*) FROM %I', rec.table_name) INTO row_count;
        RAISE NOTICE '%: % rows', rec.table_name, row_count;
    END LOOP;
END $$;

-- =====================================================
-- SUMMARY
-- =====================================================

/*
CLEANUP SUMMARY:

✅ ALL EMAIL TABLES ARE REQUIRED - DO NOT REMOVE:
- emails
- email_attachments  
- email_content_storage
- email_threads
- email_drafts
- email_providers
- email_sync_log
- email_search_history
- email_ai_processing_queue
- email_templates
- user_email_accounts

❌ POTENTIALLY OBSOLETE:
- dropdown_selections (will be removed if empty)

🔒 KEEP (used by other systems):
- flowise_documents

The hybrid email management system requires all email-related tables to function properly:
- Database tables store metadata and small content
- Storage bucket references are tracked in email_attachments and email_content_storage
- AI processing uses email_ai_processing_queue
- User experience relies on email_search_history, email_templates, etc.
*/
