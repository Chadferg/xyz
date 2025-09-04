-- Enhanced Version Control Schema - Implementation Phase 1
-- Adds governance, retention, and performance enhancements to version control system

-- =====================================================
-- DATABASE SCHEMA ENHANCEMENTS FOR VERSION CONTROL
-- =====================================================

-- Step 1: Enhanced document_versions table with governance fields
ALTER TABLE document_versions
ADD COLUMN IF NOT EXISTS approval_required BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS approved_by TEXT,
ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'approved' CHECK (approval_status IN ('pending', 'approved', 'rejected')),

-- Step 2: Retention policy fields
ADD COLUMN IF NOT EXISTS retention_policy TEXT DEFAULT 'standard',
ADD COLUMN IF NOT EXISTS last_accessed TIMESTAMP DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS marked_for_purge BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS purge_date TIMESTAMP,

-- Step 3: Visual diff and comparison tracking
ADD COLUMN IF NOT EXISTS diff_data JSONB,
ADD COLUMN IF NOT EXISTS diff_status TEXT DEFAULT 'pending' CHECK (diff_status IN ('pending', 'completed', 'failed')),
ADD COLUMN IF NOT EXISTS diff_generated_at TIMESTAMP,

-- Step 4: Performance and metadata enhancements
ADD COLUMN IF NOT EXISTS file_type TEXT,
ADD COLUMN IF NOT EXISTS word_count INTEGER,
ADD COLUMN IF NOT EXISTS page_count INTEGER,
ADD COLUMN IF NOT EXISTS is_minor_change BOOLEAN DEFAULT FALSE,

-- Step 5: Change categorization for auto-versioning
ADD COLUMN IF NOT EXISTS change_category TEXT CHECK (change_category IN ('content', 'metadata', 'structure', 'correction', 'major', 'minor'));

-- Create version_references table for inter-version relationships
CREATE TABLE IF NOT EXISTS version_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_version_id UUID REFERENCES document_versions(id) ON DELETE CASCADE,
  to_version_id UUID REFERENCES document_versions(id) ON DELETE CASCADE,
  reference_type TEXT CHECK (reference_type IN ('rollback', 'revision', 'branch', 'merge')),
  created_at TIMESTAMP DEFAULT NOW(),
  created_by TEXT
);

-- Create version_change_tracking table for detailed change log
CREATE TABLE IF NOT EXISTS version_change_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_id UUID REFERENCES document_versions(id) ON DELETE CASCADE,
  field_changed TEXT, -- 'title', 'content', 'metadata', etc.
  old_value TEXT,
  new_value TEXT,
  change_confidence NUMERIC(3,2) DEFAULT 1.0, -- 0.0 to 1.0 confidence score
  ai_detected BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- PERFORMANCE INDEXES
-- =====================================================

-- Composite indexes for version queries
CREATE INDEX IF NOT EXISTS idx_versions_document_status ON document_versions(document_id, version_status);
CREATE INDEX IF NOT EXISTS idx_versions_approval_status ON document_versions(approval_status, approval_required);
CREATE INDEX IF NOT EXISTS idx_versions_creation ON document_versions(document_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_versions_marked_for_purge ON document_versions(marked_for_purge, purge_date);
CREATE INDEX IF NOT EXISTS idx_versions_last_accessed ON document_versions(last_accessed);

-- Indexes for version change tracking
CREATE INDEX IF NOT EXISTS idx_changes_version_field ON version_change_tracking(version_id, field_changed);
CREATE INDEX IF NOT EXISTS idx_changes_confidence ON version_change_tracking(change_confidence, ai_detected);

-- Indexes for version references
CREATE INDEX IF NOT EXISTS idx_references_from_to ON version_references(from_version_id, to_version_id);
CREATE INDEX IF NOT EXISTS idx_references_type ON version_references(reference_type, created_at DESC);

-- Full-text search indexes
CREATE INDEX IF NOT EXISTS idx_versions_search ON document_versions USING GIN (
  to_tsvector('english',
    COALESCE(change_reason, '') || ' ' ||
    COALESCE(change_description, '') || ' ' ||
    COALESCE(change_category, '')
  )
);

-- =====================================================
-- RETENTION POLICY FUNCTIONS
-- =====================================================

-- Function to determine if version should be marked for purge
CREATE OR REPLACE FUNCTION version_should_be_purged(
  version_created_at TIMESTAMP,
  version_status TEXT,
  retention_policy TEXT
) RETURNS BOOLEAN AS $$
BEGIN
  -- Default retention: keep major versions indefinitely, purge minor versions after 6 months
  CASE
    WHEN retention_policy = 'archive_all' THEN RETURN FALSE;
    WHEN retention_policy = 'purge_aggressive' THEN RETURN version_created_at < NOW() - INTERVAL '30 days';
    WHEN retention_policy = 'purge_conservative' THEN RETURN version_created_at < NOW() - INTERVAL '1 year';
    ELSE -- 'standard' policy
      IF version_status = 'major' THEN
        RETURN version_created_at < NOW() - INTERVAL '2 years';
      ELSE
        RETURN version_created_at < NOW() - INTERVAL '6 months';
      END IF;
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- Function to auto-suggest version bump type based on changes
CREATE OR REPLACE FUNCTION suggest_version_bump_type(
  doc_id UUID,
  previous_version TEXT,
  change_description TEXT
) RETURNS TEXT AS $$
DECLARE
  prev_version_num TEXT;
  major_change_count INTEGER := 0;
  minor_change_count INTEGER := 0;
BEGIN
  -- Get previous version number components
  SELECT version_number INTO prev_version_num
  FROM document_versions
  WHERE document_id = doc_id AND version_number < previous_version
  ORDER BY version_number DESC LIMIT 1;

  -- Analyze change description for keywords indicating change type
  change_description := LOWER(change_description);

  IF change_description LIKE '%break%' OR change_description LIKE '%incompatible%' OR
     change_description LIKE '%remove%' OR change_description LIKE '%deprecat%' THEN
    RETURN 'major';
  END IF;

  IF change_description LIKE '%new feature%' OR change_description LIKE '%add%' OR
     change_description LIKE '%enhance%' OR change_description LIKE '%improve%' THEN
    RETURN 'minor';
  END IF;

  -- Default suggestion based on change scope analysis
  IF change_description LIKE '%fix%' OR change_description LIKE '%correct%' THEN
    RETURN 'patch';
  END IF;

  RETURN 'minor'; -- Default conservative approach
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- AUTOMATION TRIGGERS
-- =====================================================

-- Trigger to auto-update last_accessed when version is accessed
CREATE OR REPLACE FUNCTION update_version_last_accessed()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the original document_versions table
  UPDATE document_versions
  SET last_accessed = NOW()
  WHERE id = NEW.id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to version_access_log
DROP TRIGGER IF EXISTS trigger_update_version_last_accessed ON version_access_log;
CREATE TRIGGER trigger_update_version_last_accessed
AFTER INSERT ON version_access_log
FOR EACH ROW EXECUTE FUNCTION update_version_last_accessed();

-- Trigger to automatically mark versions for purge based on retention policy
CREATE OR REPLACE FUNCTION auto_mark_versions_for_purge()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if this version should be marked for purge
  IF NEW.created_at < NOW() - INTERVAL '30 days' THEN
    NEW.marked_for_purge := version_should_be_purged(
      NEW.created_at,
      NEW.version_type,
      COALESCE(NEW.retention_policy, 'standard')
    );
  END IF;

  -- Auto-generate purge date if marked for purge
  IF NEW.marked_for_purge THEN
    NEW.purge_date := NOW() + INTERVAL '30 days'; -- 30 day grace period
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to document_versions
DROP TRIGGER IF EXISTS trigger_auto_mark_versions_for_purge ON document_versions;
CREATE TRIGGER trigger_auto_mark_versions_for_purge
BEFORE INSERT ON document_versions
FOR EACH ROW EXECUTE FUNCTION auto_mark_versions_for_purge();

-- =====================================================
-- DATA MIGRATION
-- =====================================================

-- Migrate existing versions to have approval defaults
UPDATE document_versions
SET approval_status = 'approved'
WHERE approval_status IS NULL;

-- Add retention policy defaults for existing versions
UPDATE document_versions
SET retention_policy = 'standard'
WHERE retention_policy IS NULL;

-- Populate file_type from file_name if available
UPDATE document_versions
SET file_type = lower(split_part(file_name, '.', 2))
WHERE file_type IS NULL AND file_name LIKE '%.%';

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Verify schema updates
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'document_versions'
AND column_name IN ('approval_required', 'approved_by', 'approved_at', 'approval_status', 'retention_policy', 'last_accessed', 'marked_for_purge')
ORDER BY ordinal_position;

-- Check indexes created
SELECT indexname, tablename, indexdef
FROM pg_indexes
WHERE tablename IN ('document_versions', 'version_references', 'version_change_tracking')
AND indexname LIKE '%idx%'
ORDER BY tablename, indexname;

-- Verify function creation
SELECT proname, pronamespace::regnamespace as schema
FROM pg_proc
WHERE proname IN ('version_should_be_purged', 'suggest_version_bump_type', 'update_version_last_accessed', 'auto_mark_versions_for_purge')
ORDER BY proname;

-- Verify trigger creation
SELECT tgname, tgrelid::regclass as table_name, tgfoid::regprocedure as function_name
FROM pg_trigger
WHERE tgname LIKE '%version%'
ORDER BY tgname;

COMMIT;
