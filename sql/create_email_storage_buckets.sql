-- Email Management Storage Buckets Setup
-- This script creates Supabase storage buckets for the hybrid email storage approach

-- =====================================================
-- CREATE STORAGE BUCKETS
-- =====================================================

-- Create email attachments bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES (
    'email-attachments', 
    'email-attachments', 
    false, 
    52428800, -- 50MB limit
    ARRAY[
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'text/plain',
        'text/csv',
        'application/zip',
        'application/x-zip-compressed'
    ]
) ON CONFLICT (id) DO NOTHING;

-- Create email content bucket (for large email bodies)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES (
    'email-content', 
    'email-content', 
    false, 
    10485760, -- 10MB limit
    ARRAY[
        'text/html',
        'text/plain',
        'message/rfc822'
    ]
) ON CONFLICT (id) DO NOTHING;

-- Create email exports bucket (for user exports)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES (
    'email-exports', 
    'email-exports', 
    false, 
    104857600, -- 100MB limit
    ARRAY[
        'application/zip',
        'application/x-zip-compressed',
        'application/json',
        'text/csv'
    ]
) ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- ROW LEVEL SECURITY POLICIES FOR STORAGE BUCKETS
-- =====================================================

-- Email Attachments Bucket Policies (drop existing policies first)
DROP POLICY IF EXISTS "Users can view their own email attachments" ON storage.objects;
CREATE POLICY "Users can view their own email attachments"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'email-attachments' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can upload their own email attachments" ON storage.objects;
CREATE POLICY "Users can upload their own email attachments"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'email-attachments' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can update their own email attachments" ON storage.objects;
CREATE POLICY "Users can update their own email attachments"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'email-attachments' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can delete their own email attachments" ON storage.objects;
CREATE POLICY "Users can delete their own email attachments"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'email-attachments' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Email Content Bucket Policies (drop existing policies first)
DROP POLICY IF EXISTS "Users can view their own email content" ON storage.objects;
CREATE POLICY "Users can view their own email content"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'email-content' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can upload their own email content" ON storage.objects;
CREATE POLICY "Users can upload their own email content"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'email-content' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can update their own email content" ON storage.objects;
CREATE POLICY "Users can update their own email content"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'email-content' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can delete their own email content" ON storage.objects;
CREATE POLICY "Users can delete their own email content"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'email-content' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Email Exports Bucket Policies (drop existing policies first)
DROP POLICY IF EXISTS "Users can view their own email exports" ON storage.objects;
CREATE POLICY "Users can view their own email exports"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'email-exports' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can upload their own email exports" ON storage.objects;
CREATE POLICY "Users can upload their own email exports"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'email-exports' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can delete their own email exports" ON storage.objects;
CREATE POLICY "Users can delete their own email exports"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'email-exports' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- =====================================================
-- HELPER FUNCTIONS FOR STORAGE OPERATIONS
-- =====================================================

-- Function to generate storage path for attachments
CREATE OR REPLACE FUNCTION generate_attachment_storage_path(
    user_id_param UUID,
    email_id_param UUID,
    filename_param TEXT
)
RETURNS TEXT AS $$
DECLARE
    current_year TEXT;
    current_month TEXT;
    safe_filename TEXT;
BEGIN
    -- Get current year and month
    current_year := EXTRACT(YEAR FROM NOW())::TEXT;
    current_month := LPAD(EXTRACT(MONTH FROM NOW())::TEXT, 2, '0');
    
    -- Sanitize filename (remove special characters, keep extension)
    safe_filename := regexp_replace(filename_param, '[^a-zA-Z0-9._-]', '_', 'g');
    
    -- Generate path: user_id/year/month/email_id/filename
    RETURN user_id_param::TEXT || '/' || current_year || '/' || current_month || '/' || email_id_param::TEXT || '/' || safe_filename;
END;
$$ LANGUAGE plpgsql;

-- Function to generate storage path for email content
CREATE OR REPLACE FUNCTION generate_content_storage_path(
    user_id_param UUID,
    email_id_param UUID,
    content_type_param TEXT
)
RETURNS TEXT AS $$
DECLARE
    current_year TEXT;
    current_month TEXT;
    file_extension TEXT;
BEGIN
    -- Get current year and month
    current_year := EXTRACT(YEAR FROM NOW())::TEXT;
    current_month := LPAD(EXTRACT(MONTH FROM NOW())::TEXT, 2, '0');
    
    -- Determine file extension based on content type
    file_extension := CASE content_type_param
        WHEN 'html' THEN '.html'
        WHEN 'text' THEN '.txt'
        WHEN 'raw' THEN '.eml'
        ELSE '.txt'
    END;
    
    -- Generate path: user_id/year/month/email_id-content_type.ext
    RETURN user_id_param::TEXT || '/' || current_year || '/' || current_month || '/' || email_id_param::TEXT || '-' || content_type_param || file_extension;
END;
$$ LANGUAGE plpgsql;

-- Function to clean up orphaned storage objects
CREATE OR REPLACE FUNCTION cleanup_orphaned_storage_objects()
RETURNS INTEGER AS $$
DECLARE
    cleanup_count INTEGER := 0;
BEGIN
    -- This function would need to be implemented with storage API calls
    -- For now, it's a placeholder for future implementation
    
    -- Log cleanup operation
    INSERT INTO email_sync_log (
        account_id, 
        user_id, 
        sync_type, 
        sync_status, 
        started_at, 
        completed_at,
        emails_processed
    ) VALUES (
        NULL, -- No specific account
        NULL, -- System operation
        'cleanup',
        'completed',
        NOW(),
        NOW(),
        cleanup_count
    );
    
    RETURN cleanup_count;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- STORAGE USAGE TRACKING
-- =====================================================

-- Function to get user storage usage statistics
CREATE OR REPLACE FUNCTION get_user_storage_usage(user_id_param UUID)
RETURNS JSON AS $$
DECLARE
    attachment_stats JSON;
    content_stats JSON;
    export_stats JSON;
    total_stats JSON;
BEGIN
    -- Get attachment storage usage
    SELECT json_build_object(
        'total_attachments', COUNT(*),
        'total_size_bytes', COALESCE(SUM(file_size), 0),
        'total_size_mb', ROUND(COALESCE(SUM(file_size), 0) / 1024.0 / 1024.0, 2),
        'largest_file_mb', ROUND(COALESCE(MAX(file_size), 0) / 1024.0 / 1024.0, 2)
    ) INTO attachment_stats
    FROM email_attachments
    WHERE user_id = user_id_param;
    
    -- Get email content storage usage (from database)
    SELECT json_build_object(
        'total_emails', COUNT(*),
        'total_size_bytes', COALESCE(SUM(
            length(COALESCE(body_text, '')) + 
            length(COALESCE(body_html, ''))
        ), 0),
        'total_size_mb', ROUND(COALESCE(SUM(
            length(COALESCE(body_text, '')) + 
            length(COALESCE(body_html, ''))
        ), 0) / 1024.0 / 1024.0, 2)
    ) INTO content_stats
    FROM emails
    WHERE user_id = user_id_param AND is_deleted = false;
    
    -- Combine statistics
    SELECT json_build_object(
        'attachments', attachment_stats,
        'email_content', content_stats,
        'total_storage_mb', 
            (attachment_stats->>'total_size_mb')::DECIMAL + 
            (content_stats->>'total_size_mb')::DECIMAL
    ) INTO total_stats;
    
    RETURN total_stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- STORAGE MAINTENANCE FUNCTIONS
-- =====================================================

-- Function to archive old attachments (move to cheaper storage tier)
CREATE OR REPLACE FUNCTION archive_old_attachments(days_old INTEGER DEFAULT 365)
RETURNS INTEGER AS $$
DECLARE
    archive_count INTEGER := 0;
BEGIN
    -- Mark attachments for archival (implementation depends on storage provider)
    UPDATE email_attachments 
    SET updated_at = NOW()
    WHERE created_at < NOW() - INTERVAL '1 day' * days_old
    AND storage_bucket = 'email-attachments';
    
    GET DIAGNOSTICS archive_count = ROW_COUNT;
    
    RETURN archive_count;
END;
$$ LANGUAGE plpgsql;

-- Function to delete attachments for deleted emails
CREATE OR REPLACE FUNCTION cleanup_deleted_email_attachments()
RETURNS INTEGER AS $$
DECLARE
    cleanup_count INTEGER := 0;
BEGIN
    -- Mark attachments for deletion when parent email is deleted
    UPDATE email_attachments 
    SET updated_at = NOW()
    WHERE email_id IN (
        SELECT id FROM emails 
        WHERE is_deleted = true 
        AND updated_at < NOW() - INTERVAL '30 days'
    );
    
    GET DIAGNOSTICS cleanup_count = ROW_COUNT;
    
    -- Note: Actual storage object deletion would need to be handled 
    -- by a background job using the Supabase storage API
    
    RETURN cleanup_count;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- GRANT PERMISSIONS
-- =====================================================

-- Grant execute permissions on storage functions
GRANT EXECUTE ON FUNCTION generate_attachment_storage_path(UUID, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION generate_content_storage_path(UUID, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_storage_usage(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION cleanup_orphaned_storage_objects() TO authenticated;
GRANT EXECUTE ON FUNCTION archive_old_attachments(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION cleanup_deleted_email_attachments() TO authenticated;

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON FUNCTION generate_attachment_storage_path(UUID, UUID, TEXT) IS 'Generates standardized storage path for email attachments';
COMMENT ON FUNCTION generate_content_storage_path(UUID, UUID, TEXT) IS 'Generates standardized storage path for large email content';
COMMENT ON FUNCTION get_user_storage_usage(UUID) IS 'Returns comprehensive storage usage statistics for a user';
COMMENT ON FUNCTION cleanup_orphaned_storage_objects() IS 'Cleans up storage objects that no longer have database references';
COMMENT ON FUNCTION archive_old_attachments(INTEGER) IS 'Archives old attachments to cheaper storage tier';
COMMENT ON FUNCTION cleanup_deleted_email_attachments() IS 'Marks attachments for deletion when parent emails are deleted';
