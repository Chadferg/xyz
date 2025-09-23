-- Create the Supabase Storage bucket for tender documents
-- Execute this in Supabase Dashboard > Storage

-- This script needs to be run manually in the Supabase SQL Editor
-- to create the required storage bucket for document uploads

-- Note: Storage buckets in Supabase are typically created via the Dashboard UI
-- but can also be created programmatically. Here's what you need to do:

INSERT INTO storage.buckets (id, name, public)
VALUES (
  'tender-documents',
  'tender-documents',
  false -- Set to false for private access (more secure)
);

-- Enable Row Level Security for the bucket
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated users to access their tender documents
CREATE POLICY "Users can access their tender documents" ON storage.objects
  FOR ALL USING (
    bucket_id = 'tender-documents'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] LIKE '%' || auth.uid()::text || '%'
  );

-- Alternative: Allow public access for debugging (less secure)
-- CREATE POLICY "Public bucket access" ON storage.objects
--   FOR ALL USING (
--     bucket_id = 'tender-documents'
--   );

COMMENT ON COLUMN storage.buckets.id IS 'Primary key for the bucket';
COMMENT ON COLUMN storage.buckets.name IS 'Human-readable name for the bucket';
COMMENT ON COLUMN storage.buckets.public IS 'Whether the bucket is publicly accessible';

-- Verification query (run after creating the bucket)
-- SELECT id, name, public FROM storage.buckets WHERE name = 'tender-documents';
