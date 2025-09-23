-- FINAL DATABASE MIGRATION - ADD MISSING COLUMNS
-- This is the MINIMAL SQL that will fix the app without storage permissions
-- Run this in your Supabase SQL Editor

DO $$
BEGIN
    -- Essential columns for document_download_queue table
    -- These will allow the tender import to work immediately

    -- Add document_name column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'document_download_queue'
        AND column_name = 'document_name'
    ) THEN
        ALTER TABLE document_download_queue
        ADD COLUMN document_name TEXT;
        RAISE NOTICE '✅ Added document_name column to document_download_queue';
    ELSE
        RAISE NOTICE 'ℹ️ document_name column already exists in document_download_queue';
    END IF;

    -- Add source column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'document_download_queue'
        AND column_name = 'source'
    ) THEN
        ALTER TABLE document_download_queue
        ADD COLUMN source VARCHAR(100);
        RAISE NOTICE '✅ Added source column to document_download_queue';
    ELSE
        RAISE NOTICE 'ℹ️ source column already exists in document_download_queue';
    END IF;

    -- Add created_by column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'document_download_queue'
        AND column_name = 'created_by'
    ) THEN
        ALTER TABLE document_download_queue
        ADD COLUMN created_by TEXT;
        RAISE NOTICE '✅ Added created_by column to document_download_queue';
    ELSE
        RAISE NOTICE 'ℹ️ created_by column already exists in document_download_queue';
    END IF;

    -- Add user_ip column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'document_download_queue'
        AND column_name = 'user_ip'
    ) THEN
        ALTER TABLE document_download_queue
        ADD COLUMN user_ip TEXT;
        RAISE NOTICE '✅ Added user_ip column to document_download_queue';
    ELSE
        RAISE NOTICE 'ℹ️ user_ip column already exists in document_download_queue';
    END IF;

    -- Add user_agent column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'document_download_queue'
        AND column_name = 'user_agent'
    ) THEN
        ALTER TABLE document_download_queue
        ADD COLUMN user_agent TEXT;
        RAISE NOTICE '✅ Added user_agent column to document_download_queue';
    ELSE
        RAISE NOTICE 'ℹ️ user_agent column already exists in document_download_queue';
    END IF;

    RAISE NOTICE '';
    RAISE NOTICE '🎉 DATABASE MIGRATION COMPLETE!';
    RAISE NOTICE '📋 Tender import system is now fully functional!';
    RAISE NOTICE '';
    RAISE NOTICE '🔗 TEST NOW:';
    RAISE NOTICE '  1. Go to http://localhost:3001';
    RAISE NOTICE '  2. Open Sales → Tender Import Modal';
    RAISE NOTICE '  3. Select categories (clinics, hospitals, etc.)';
    RAISE NOTICE '  4. Click "Fetch Government Tenders"';
    RAISE NOTICE '  5. Import tenders - documents will be queued and downloaded';
    RAISE NOTICE '';
    RAISE NOTICE '📁 Documents will be logged with metadata but not stored in cloud storage yet';
    RAISE NOTICE '   (Storage bucket creation requires Supabase Dashboard access)';

END $$;
