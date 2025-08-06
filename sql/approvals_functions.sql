-- Approvals helper functions and basic workflow procedures
-- These are written as SQL/PLpgSQL helpers to be called from the Node server.
-- They assume tables from approvals_schema.sql already exist.

BEGIN;

-- Helper: compute current step info for a version (lowest step_order with any pending required approvals)
CREATE OR REPLACE FUNCTION fn_approvals_current_step(version_id_input BIGINT)
RETURNS TABLE(step_order INT, pending_required INT, total_required INT) AS $$
BEGIN
  RETURN QUERY
  WITH req AS (
    SELECT step_order,
           COUNT(*) FILTER (WHERE required) AS total_required,
           COUNT(*) FILTER (WHERE required AND status = 'pending') AS pending_required
    FROM a_00900_doccontrol_approvals
    WHERE version_id = version_id_input
    GROUP BY step_order
  )
  SELECT step_order, pending_required, total_required
  FROM req
  WHERE pending_required > 0
  ORDER BY step_order ASC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql STABLE;

-- Helper: are there any required approvals still pending across all steps?
CREATE OR REPLACE FUNCTION fn_approvals_any_pending_required(version_id_input BIGINT)
RETURNS BOOLEAN AS $$
DECLARE
  any_pending BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM a_00900_doccontrol_approvals
    WHERE version_id = version_id_input
      AND required = TRUE
      AND status = 'pending'
  ) INTO any_pending;

  RETURN any_pending;
END;
$$ LANGUAGE plpgsql STABLE;

-- Procedure: after any approve/reject action, update the version.status accordingly
-- Logic:
-- - If any approval row is 'rejected' and required = TRUE => version.status = 'rejected'
-- - Else if any required pending remain => if at least one acted, version.status = 'in_review' else 'submitted'
-- - Else (no required pending) => version.status = 'approved' and approved_at = now()
CREATE OR REPLACE FUNCTION fn_approvals_update_version_status(version_id_input BIGINT)
RETURNS VOID AS $$
DECLARE
  has_rejection BOOLEAN;
  any_pending BOOLEAN;
  any_acted BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM a_00900_doccontrol_approvals
    WHERE version_id = version_id_input AND required = TRUE AND status = 'rejected'
  ) INTO has_rejection;

  IF has_rejection THEN
    UPDATE a_00900_doccontrol_document_versions
    SET status = 'rejected'
    WHERE id = version_id_input;
    RETURN;
  END IF;

  SELECT fn_approvals_any_pending_required(version_id_input) INTO any_pending;

  SELECT EXISTS (
    SELECT 1 FROM a_00900_doccontrol_approvals
    WHERE version_id = version_id_input AND acted_at IS NOT NULL
  ) INTO any_acted;

  IF any_pending THEN
    UPDATE a_00900_doccontrol_document_versions
    SET status = CASE WHEN any_acted THEN 'in_review' ELSE 'submitted' END
    WHERE id = version_id_input;
  ELSE
    UPDATE a_00900_doccontrol_document_versions
    SET status = 'approved',
        approved_at = NOW()
    WHERE id = version_id_input;
  END IF;
END;
$$ LANGUAGE plpgsql VOLATILE;

-- Procedure: mark a single approval row approved
CREATE OR REPLACE FUNCTION fn_approvals_approve(approval_id_input BIGINT, actor UUID, comment_input TEXT)
RETURNS VOID AS $$
DECLARE
  v_version_id BIGINT;
BEGIN
  UPDATE a_00900_doccontrol_approvals
  SET status = 'approved',
      acted_by = actor,
      acted_at = NOW(),
      comment = comment_input
  WHERE id = approval_id_input
    AND status = 'pending';

  SELECT version_id INTO v_version_id
  FROM a_00900_doccontrol_approvals WHERE id = approval_id_input;

  PERFORM fn_approvals_update_version_status(v_version_id);
END;
$$ LANGUAGE plpgsql VOLATILE;

-- Procedure: mark a single approval row rejected
CREATE OR REPLACE FUNCTION fn_approvals_reject(approval_id_input BIGINT, actor UUID, comment_input TEXT)
RETURNS VOID AS $$
DECLARE
  v_version_id BIGINT;
BEGIN
  UPDATE a_00900_doccontrol_approvals
  SET status = 'rejected',
      acted_by = actor,
      acted_at = NOW(),
      comment = comment_input
  WHERE id = approval_id_input
    AND status = 'pending';

  SELECT version_id INTO v_version_id
  FROM a_00900_doccontrol_approvals WHERE id = approval_id_input;

  PERFORM fn_approvals_update_version_status(v_version_id);
END;
$$ LANGUAGE plpgsql VOLATILE;

-- Procedure: submit version (set submitted status and optional generation of approvals from rules)
-- If approvals already exist for this version, it will just set submitted_at/status accordingly.
-- Generation policy: find most specific rule by (discipline_id, store_id) and doc_type exact match if your app supplies these fields.
-- NOTE: This assumes a_00900_doccontrol_document_versions has discipline_id, store_id, doc_type columns or resolvable via join.
-- If not available, the Node server should generate approval rows instead.
CREATE OR REPLACE FUNCTION fn_approvals_submit_version(version_id_input BIGINT)
RETURNS VOID AS $$
BEGIN
  -- Set submitted timestamp and status if currently draft
  UPDATE a_00900_doccontrol_document_versions
  SET submitted_at = NOW(),
      status = CASE WHEN status = 'draft' THEN 'submitted' ELSE status END
  WHERE id = version_id_input;

  -- Do not auto-generate from rules here unless schema guarantees needed fields.
  -- Keep function minimal and let Node service create approvals from your business rules.
END;
$$ LANGUAGE plpgsql VOLATILE;

COMMIT;