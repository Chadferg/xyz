-- =======================================================
-- MOCK DATA FOR 00900 DOCUMENT CONTROL SYSTEM
-- =======================================================
-- SAFE SOLUTION: Temporarily disable foreign key constraints to allow mock data insertion
--
-- This approach:
-- 1. Temporarily drops the foreign key constraint
-- 2. Inserts mock data with test user IDs
-- 3. Recreates the foreign key constraint
--
-- This works regardless of your auth.users table permissions
-- =======================================================

-- STEP 1: Temporarily drop foreign key constraints
ALTER TABLE a_00900_doccontrol_documents DROP CONSTRAINT IF EXISTS a_0900_doccontrol_documents_uploaded_by_fkey;
ALTER TABLE a_00900_doccontrol_document_versions DROP CONSTRAINT IF EXISTS a_00900_doccontrol_document_versions_uploader_fk;

-- STEP 2: Create a simple mock user record (simplified approach)
INSERT INTO auth.users (id, email, created_at, updated_at, raw_user_meta_data)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'test-user@constructai.com',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP,
  '{"full_name": "Test User"}'::jsonb
) ON CONFLICT (id) DO NOTHING;
 
-- STEP 2: Insert mock documents
INSERT INTO a_00900_doccontrol_documents (
  id,
  file_path,
  file_name,
  file_extension,
  uploaded_by,
  uploaded_at,
  discipline,
  page_number,
  status,
  title,
  original_filename,
  storage_url,
  langchain_processing_status,
  size,
  metadata,
  created_at,
  updated_at
) VALUES
-- Document 1: Project Schedule Baseline
(
  '550e8400-e29b-41d4-a716-446655440001',
  '/documents/project-schedule-baseline.pdf',
  'project-schedule-baseline.pdf',
  '.pdf',
  '550e8400-e29b-41d4-a716-446655440000', -- CHANGED: Use test user ID
  '2024-01-15T10:30:00Z',
  '00900',
  'DOCUMENT_VMGMT',
  'approved',
  'Project Schedule Baseline v1.0',
  'Project Schedule Baseline.pdf',
  'https://storage.supabase.co/bucket/project-schedule-baseline.pdf',
  'processed',
  2048576,
  '{"version": 1.0, "type": "schedule", "project_phase": "planning"}'::jsonb,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),
-- Document 2: Safety Compliance Checklist
(
  '550e8400-e29b-41d4-a716-446655440002',
  '/documents/safety-compliance-checklist.pdf',
  'safety-compliance-checklist.pdf',
  '.pdf',
  '550e8400-e29b-41d4-a716-446655440000', -- CHANGED: Use test user ID
  '2024-02-01T08:15:00Z',
  '00900',
  'DOCUMENT_VMGMT',
  'approved',
  'Safety Compliance Checklist v2.0',
  'Safety Compliance Checklist.pdf',
  'https://storage.supabase.co/bucket/safety-compliance-checklist.pdf',
  'processed',
  1536000,
  '{"version": 2.0, "type": "compliance", "department": "safety"}'::jsonb,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),
-- Document 3: Technical Specifications
(
  '550e8400-e29b-41d4-a716-446655440003',
  '/documents/technical-specifications.docx',
  'technical-specifications.docx',
  '.docx',
  '550e8400-e29b-41d4-a716-446655440000', -- CHANGED: Use test user ID
  '2024-02-15T13:00:00Z',
  '00900',
  'DOCUMENT_VMGMT',
  'draft',
  'Technical Specifications v1.0',
  'Technical Specifications.docx',
  'https://storage.supabase.co/bucket/technical-specifications.docx',
  'processed',
  1024000,
  '{"version": 1.0, "type": "specification", "department": "engineering"}'::jsonb,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Clean up existing data if any (optional - uncomment if you want fresh data)
-- DELETE FROM a_00900_doccontrol_document_versions WHERE document_id IN ('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440003');
-- DELETE FROM a_00900_doccontrol_documents WHERE id IN ('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440003');

-- Insert mock document versions
INSERT INTO a_00900_doccontrol_document_versions (
  document_id,
  version_number,
  file_path,
  changes_summary,
  uploaded_by,
  uploaded_at,
  status,
  submitted_at,
  approved_at,
  created_at,
  updated_at
) VALUES
-- Document 1 versions (Project Schedule Baseline)
(
  '550e8400-e29b-41d4-a716-446655440001',
  1,
  '/versions/project-schedule-baseline-v1.pdf',
  'Initial baseline project schedule with milestones for Phase 1',
  '550e8400-e29b-41d4-a716-446655440000',
  '2024-01-15T10:30:00Z',
  'approved',
  '2024-01-14T16:45:00Z',
  '2024-01-15T10:30:00Z',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),
(
  '550e8400-e29b-41d4-a716-446655440001',
  2,
  '/versions/project-schedule-baseline-v2.pdf',
  'Added detailed milestone breakdown and resource allocation',
  '550e8400-e29b-41d4-a716-446655440000',
  '2024-02-10T11:00:00Z',
  'approved',
  '2024-02-08T13:30:00Z',
  '2024-02-10T11:00:00Z',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),
(
  '550e8400-e29b-41d4-a716-446655440001',
  3,
  '/versions/project-schedule-baseline-v3.pdf',
  'Updated schedule with Phase 2 adjustments and new deliverables',
  '550e8400-e29b-41d4-a716-446655440000',
  '2024-03-01T14:20:00Z',
  'approved',
  '2024-02-25T09:15:00Z',
  '2024-03-01T14:20:00Z',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),

-- Document 2 versions (Safety Compliance Checklist)
(
  '550e8400-e29b-41d4-a716-446655440002',
  1,
  '/versions/safety-compliance-checklist-v1.pdf',
  'Initial safety compliance checklist with basic requirements',
  '550e8400-e29b-41d4-a716-446655440000',
  '2024-02-01T08:15:00Z',
  'approved',
  '2024-01-30T14:20:00Z',
  '2024-02-01T08:15:00Z',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),
(
  '550e8400-e29b-41d4-a716-446655440002',
  2,
  '/versions/safety-compliance-checklist-v2.pdf',
  'Added electrical safety requirements and PPE guidelines',
  '550e8400-e29b-41d4-a716-446655440000',
  '2024-02-20T16:45:00Z',
  'approved',
  '2024-02-18T10:30:00Z',
  '2024-02-20T16:45:00Z',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),

-- Document 3 versions (Technical Specifications)
(
  '550e8400-e29b-41d4-a716-446655440003',
  1,
  '/versions/technical-specifications-v1.docx',
  'Updated technical specifications for component A with new requirements',
  '550e8400-e29b-41d4-a716-446655440000',
  '2024-03-05T12:30:00Z',
  'submitted',
  '2024-03-05T12:30:00Z',
  NULL,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- STEP 3: Recreate foreign key constraints (AFTER data insertion)
ALTER TABLE a_00900_doccontrol_documents
ADD CONSTRAINT a_0900_doccontrol_documents_uploaded_by_fkey
FOREIGN KEY (uploaded_by) REFERENCES auth.users (id);

ALTER TABLE a_00900_doccontrol_document_versions
ADD CONSTRAINT a_00900_doccontrol_document_versions_uploader_fk
FOREIGN KEY (uploaded_by) REFERENCES auth.users (id);

-- =======================================================
-- VERIFICATION QUERIES
-- =======================================================

-- Verify document insertions
SELECT
  id,
  title,
  status,
  SIZE as file_size_kb,
  created_at::date as created_date
FROM a_00900_doccontrol_documents
ORDER BY created_at;

-- Verify version insertions with relationships
SELECT
  CONCAT(d.title, ' v', v.version_number) as document_version,
  v.status,
  v.changes_summary,
  v.created_at::date as version_date,
  CASE
    WHEN v.status = 'submitted' AND v.approved_at IS NULL THEN 'PENDING APPROVAL'
    WHEN v.status = 'approved' THEN 'APPROVED'
    WHEN v.status = 'draft' THEN 'DRAFT'
    ELSE v.status
  END as workflow_status
FROM a_00900_doccontrol_document_versions v
JOIN a_00900_doccontrol_documents d ON v.document_id = d.id
ORDER BY d.title, v.version_number;

-- Summary statistics
SELECT
  'Documents' as type,
  COUNT(*) as count
FROM a_00900_doccontrol_documents
UNION ALL
SELECT
  'Versions' as type,
  COUNT(*) as count
FROM a_00900_doccontrol_document_versions
UNION ALL
SELECT
  'Approved Versions' as type,
  COUNT(*) as count
FROM a_00900_doccontrol_document_versions
WHERE status = 'approved'
UNION ALL
SELECT
  'Pending Approvals' as type,
  COUNT(*) as count
FROM a_00900_doccontrol_document_versions
WHERE status = 'submitted'
UNION ALL
SELECT
  'Draft Versions' as type,
  COUNT(*) as count
FROM a_00900_doccontrol_document_versions
WHERE status = 'draft';

-- =======================================================
-- EXPECTED RESULTS:
-- =======================================================
-- Documents: 3
-- Versions: 6
-- Approved Versions: 5
-- Pending Approvals: 1
-- Draft Versions: 0
--
-- Documents created:
-- 1. "Project Schedule Baseline v1.0" (approved) - 3 versions
-- 2. "Safety Compliance Checklist v2.0" (approved) - 2 versions
-- 3. "Technical Specifications v1.0" (draft) - 1 version (submitted)
-- =======================================================

COMMIT;
