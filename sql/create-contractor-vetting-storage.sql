-- Create Contractor Vetting Storage Bucket
-- This SQL file sets up Supabase storage for contractor vetting documents

-- Create contractor vetting storage bucket (aligned with 1300_00220 implementation plan)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES (
    'contractor-vetting', 
    'contractor-vetting', 
    false, 
    52428800, -- 50MB limit per 1300_00220 recommendations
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

-- Storage policies for contractor vetting bucket
-- Drop existing policies first
DROP POLICY IF EXISTS "Users can view their own contractor vetting documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own contractor vetting documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own contractor vetting documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own contractor vetting documents" ON storage.objects;

-- Create new policies
CREATE POLICY "Users can view their own contractor vetting documents"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'contractor-vetting' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can upload their own contractor vetting documents"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'contractor-vetting' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own contractor vetting documents"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'contractor-vetting' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own contractor vetting documents"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'contractor-vetting' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Function to generate storage path for contractor vetting documents
-- Following the 1300_00220_DOCUMENT_MANAGEMENT_IMPLEMENTATION_PLAN pathing rules
CREATE OR REPLACE FUNCTION generate_contractor_document_storage_path(
    user_id_param UUID,
    vetting_id_param INTEGER,
    section_name_param TEXT,
    filename_param TEXT,
    project_id_param UUID DEFAULT NULL,
    project_phase_id_param UUID DEFAULT NULL
)
RETURNS TEXT AS $$
DECLARE
    current_year TEXT;
    current_month TEXT;
    safe_filename TEXT;
    base_path TEXT;
BEGIN
    -- Get current year and month
    current_year := EXTRACT(YEAR FROM NOW())::TEXT;
    current_month := LPAD(EXTRACT(MONTH FROM NOW())::TEXT, 2, '0');
    
    -- Sanitize filename (remove special characters, keep extension)
    safe_filename := regexp_replace(filename_param, '[^a-zA-Z0-9._-]', '_', 'g');
    
    -- Generate base path following document control conventions
    -- Format: /org/{orgId}/dept/{deptCode}/disc/{discCode}/docs/{docNumber}/v{version}/{filename}
    base_path := 'documents';
    
    -- Add project context if available
    IF project_id_param IS NOT NULL THEN
        base_path := base_path || '/project_' || project_id_param::TEXT;
    END IF;
    
    -- Add phase context if available
    IF project_phase_id_param IS NOT NULL THEN
        base_path := base_path || '/phase_' || project_phase_id_param::TEXT;
    END IF;
    
    -- Add contractor vetting specific path
    base_path := base_path || '/contractor_vetting/' || vetting_id_param::TEXT || '/' || section_name_param;
    
    -- Add timestamp and user context
    base_path := base_path || '/' || current_year || '/' || current_month || '/' || user_id_param::TEXT;
    
    -- Generate final path with filename
    RETURN base_path || '/' || safe_filename;
END;
$$ LANGUAGE plpgsql;

-- Function to get contractor vetting storage usage statistics
CREATE OR REPLACE FUNCTION get_contractor_vetting_storage_usage(user_id_param UUID)
RETURNS JSON AS $$
DECLARE
    document_stats JSON;
    total_stats JSON;
BEGIN
    -- Get document storage usage
    SELECT json_build_object(
        'total_documents', COUNT(*),
        'total_size_bytes', COALESCE(SUM(file_size), 0),
        'total_size_mb', ROUND(COALESCE(SUM(file_size), 0) / 1024.0 / 1024.0, 2),
        'largest_file_mb', ROUND(COALESCE(MAX(file_size), 0) / 1024.0 / 1024.0, 2)
    ) INTO document_stats
    FROM a_02400_contractor_vetting_documents
    WHERE uploaded_by = user_id_param;
    
    -- Combine statistics
    SELECT json_build_object(
        'documents', document_stats,
        'total_storage_mb', (document_stats->>'total_size_mb')::DECIMAL
    ) INTO total_stats;
    
    RETURN total_stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions on storage functions
GRANT EXECUTE ON FUNCTION generate_contractor_document_storage_path(UUID, INTEGER, TEXT, TEXT, UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_contractor_vetting_storage_usage(UUID) TO authenticated;

-- Comments for functions
COMMENT ON FUNCTION generate_contractor_document_storage_path(UUID, INTEGER, TEXT, TEXT, UUID, UUID) IS 'Generates standardized storage path for contractor vetting documents with project and phase context';
COMMENT ON FUNCTION get_contractor_vetting_storage_usage(UUID) IS 'Returns storage usage statistics for contractor vetting documents';

-- Confirmation message
SELECT 'Contractor Vetting storage bucket created successfully' AS result;
