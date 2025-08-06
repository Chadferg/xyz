-- Approvals Schema
-- Idempotent creation of approvals-related tables and indexes
-- Depends on existing a_00900_doccontrol_document_versions table

-- First create dependency tables
CREATE TABLE IF NOT EXISTS a_00900_doccontrol_documents (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Then create document_versions with proper status field and constraints
DROP TABLE IF EXISTS a_00900_doccontrol_document_versions CASCADE;
CREATE TABLE a_00900_doccontrol_document_versions (
  id BIGSERIAL,
  document_id UUID NOT NULL,
  CONSTRAINT a_00900_doccontrol_document_versions_document_fk
    FOREIGN KEY (document_id)
    REFERENCES a_00900_doccontrol_documents(id)
    ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  file_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','submitted','in_review','approved','rejected','superseded')),
  submitted_at TIMESTAMPTZ,
  approved_at TIMESTAMPTZ,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  uploaded_by UUID,  -- Removed auth.users FK since schema doesn't exist
  changes_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT a_00900_doccontrol_document_versions_pkey PRIMARY KEY (id)
);

BEGIN;

-- 1) Approvals table: one row per required approval action for a version
CREATE TABLE IF NOT EXISTS a_00900_doccontrol_approvals (
  id BIGSERIAL PRIMARY KEY,
  version_id BIGINT NOT NULL REFERENCES a_00900_doccontrol_document_versions(id) ON DELETE CASCADE,
  step_order INT NOT NULL DEFAULT 1,
  role_slug TEXT,                                 -- e.g., 'discipline_lead', 'qa', 'project_manager'
  approver_id UUID,                               -- explicit user assignment (nullable)
  required BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','skipped')),
  acted_by UUID,                                  -- the user who performed the action
  acted_at TIMESTAMPTZ,
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Useful indexes
CREATE INDEX IF NOT EXISTS idx_approvals_version_id ON a_00900_doccontrol_approvals (version_id);
CREATE INDEX IF NOT EXISTS idx_approvals_version_step ON a_00900_doccontrol_approvals (version_id, step_order);
CREATE INDEX IF NOT EXISTS idx_approvals_status ON a_00900_doccontrol_approvals (status);
CREATE INDEX IF NOT EXISTS idx_approvals_approver ON a_00900_doccontrol_approvals (approver_id);

-- 2) Approval rules (optional for dynamic generation at submission)
CREATE TABLE IF NOT EXISTS a_00900_doccontrol_approval_rules (
  id BIGSERIAL PRIMARY KEY,
  discipline_id BIGINT,
  store_id BIGINT,
  doc_type TEXT,                                   -- pattern or exact value
  routing_mode TEXT NOT NULL DEFAULT 'sequential' CHECK (routing_mode IN ('sequential','parallel')),
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_approval_rules_scope ON a_00900_doccontrol_approval_rules (discipline_id, store_id);

-- Rule steps (normalized from rules for clarity)
CREATE TABLE IF NOT EXISTS a_00900_doccontrol_approval_rule_steps (
  id BIGSERIAL PRIMARY KEY,
  rule_id BIGINT NOT NULL REFERENCES a_00900_doccontrol_approval_rules(id) ON DELETE CASCADE,
  step_order INT NOT NULL,
  role_slug TEXT,
  required BOOLEAN NOT NULL DEFAULT TRUE,
  parallel_group_id INT
);

CREATE INDEX IF NOT EXISTS idx_rule_steps_rule_order ON a_00900_doccontrol_approval_rule_steps (rule_id, step_order);

-- 3) Minimal extensions to versions table to track status and timestamps (if not already present)
-- Note: Adjust column names if your schema already has equivalents.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'a_00900_doccontrol_document_versions' AND column_name = 'status'
  ) THEN
    ALTER TABLE a_00900_doccontrol_document_versions
      ADD COLUMN status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','submitted','in_review','approved','rejected','superseded'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'a_00900_doccontrol_document_versions' AND column_name = 'submitted_at'
  ) THEN
    ALTER TABLE a_00900_doccontrol_document_versions
      ADD COLUMN submitted_at TIMESTAMPTZ;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'a_00900_doccontrol_document_versions' AND column_name = 'approved_at'
  ) THEN
    ALTER TABLE a_00900_doccontrol_document_versions
      ADD COLUMN approved_at TIMESTAMPTZ;
  END IF;
END
$$;

COMMIT;