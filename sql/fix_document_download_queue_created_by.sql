-- Add missing created_by column to document_download_queue table
-- This fixes the schema mismatch error when queuing document downloads

-- Add all missing columns to document_download_queue table
-- This fixes the schema mismatch error when queuing document downloads

DO $$
BEGIN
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
    RAISE NOTICE '🎯 Document download queue schema updated successfully!';
    RAISE NOTICE '   📄 document_name: Name of the document file to download';
    RAISE NOTICE '   🌐 source: Data source (government_api, etenders.gov.za, etc.)';
    RAISE NOTICE '   👤 created_by: User ID who queued the download';
    RAISE NOTICE '   🌐 user_ip: IP address for audit logging';
    RAISE NOTICE '   🖥️  user_agent: Browser/client info for logging';
    RAISE NOTICE '';
    RAISE NOTICE '✅ ALL MISSING COLUMNS ADDED - Tender document import will now work perfectly!';

END $$;
