-- Register Document Upload Modal in modal_configurations table
-- This enables the modal to be used via the openModal() function

INSERT INTO public.modal_configurations (
  modal_key,
  display_name,
  component_path,
  modal_type,
  is_active,
  description,
  created_at,
  updated_at
) VALUES (
  'A-0900-upload-doc-01-standard',
  'Document Upload',
  'client/src/pages/00900-document-control/components/modals/00900-DocumentUploadModal.js',
  'React',
  true,
  'Modal for uploading documents to Flowise Document Store or Supabase bucket with hybrid storage support',
  now(),
  now()
) ON CONFLICT (modal_key) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  component_path = EXCLUDED.component_path,
  description = EXCLUDED.description,
  updated_at = now();

-- Verify the insertion
SELECT modal_key, display_name, component_path, is_active 
FROM public.modal_configurations 
WHERE modal_key = 'A-0900-upload-doc-01-standard';
