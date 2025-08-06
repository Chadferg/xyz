/**
 * approvalsController.js
 * Backend controller for document approvals workflow.
 * Integrates with Supabase Postgres via server/src/utils/supabase-server-client.js
 *
 * Endpoints implemented:
 * - POST /api/approvals/versions/:versionId/submit
 * - GET  /api/approvals/versions/:versionId
 * - POST /api/approvals/:approvalId/approve
 * - POST /api/approvals/:approvalId/reject
 * - POST /api/approvals/:approvalId/reassign   (DC/Admin only)
 *
 * Notes:
 * - Business rule generation of approval rows is simplified: pass an array of approver assignments from client,
 *   or extend generateApprovalsForVersion() to fetch rules from a_00900_doccontrol_approval_rules.
 */

import { getSupabaseServerClient } from "../utils/supabase-server-client.js";

function getUserId(req) {
  // Prefer auth middleware-injected user; fallback to header if used internally.
  return (req.user && req.user.id) || req.headers["x-user-id"] || null;
}

async function getVersion(client, versionId) {
  const { data, error } = await client
    .from("a_00900_doccontrol_document_versions")
    .select("*")
    .eq("id", versionId)
    .single();
  if (error) throw error;
  return data;
}

async function listApprovals(client, versionId) {
  const { data, error } = await client
    .from("a_00900_doccontrol_approvals")
    .select("*")
    .eq("version_id", versionId)
    .order("step_order", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw error;
  return data || [];
}

async function generateApprovalsForVersion(client, versionId, payload) {
  // Payload shape suggestion:
  // { routingMode: 'sequential'|'parallel',
  //   steps: [ { step_order: 1, items: [{ role_slug, approver_id, required }] }, ... ] }
  // If not provided, just no-op; UI can reassign later.
  if (!payload || !Array.isArray(payload.steps)) return;

  const rows = [];
  for (const step of payload.steps) {
    const stepOrder = step.step_order ?? 1;
    const items = Array.isArray(step.items) ? step.items : [];
    for (const item of items) {
      rows.push({
        version_id: versionId,
        step_order: stepOrder,
        role_slug: item.role_slug || null,
        approver_id: item.approver_id || null,
        required: item.required !== false,
        status: "pending",
      });
    }
  }

  if (rows.length > 0) {
    const { error } = await client
      .from("a_00900_doccontrol_approvals")
      .insert(rows);
    if (error) throw error;
  }
}

async function submitVersion(req, res) {
  try {
    const versionId = req.params.versionId; // Keep as string for BIGINT safety
    const supabase = getSupabaseServerClient(req);

    // Optional: ensure version exists
    await getVersion(supabase, versionId);

    // Optionally create approval rows from rules/payload
    await generateApprovalsForVersion(supabase, versionId, req.body);

    // Update version submitted_at/status (via SQL function)
    const { error: funcErr } = await supabase.rpc(
      "fn_approvals_submit_version",
      {
        version_id_input: versionId,
      }
    );
    if (funcErr) throw funcErr;

    const approvals = await listApprovals(supabase, versionId);
    return res.status(200).json({ ok: true, versionId, approvals });
  } catch (err) {
    console.error("[approvalsController.submitVersion] Error:", err);
    return res
      .status(500)
      .json({ ok: false, error: err.message || String(err) });
  }
}

async function getApprovals(req, res) {
  try {
    const versionId = parseInt(req.params.versionId, 10);
    const supabase = getSupabaseServerClient(req);

    const approvals = await listApprovals(supabase, versionId);
    return res.status(200).json({ ok: true, approvals });
  } catch (err) {
    console.error("[approvalsController.getApprovals] Error:", err);
    return res
      .status(500)
      .json({ ok: false, error: err.message || String(err) });
  }
}

async function approve(req, res) {
  try {
    const approvalId = parseInt(req.params.approvalId, 10);
    const actor = getUserId(req);
    const comment = (req.body && req.body.comment) || null;

    if (!actor) {
      return res
        .status(401)
        .json({ ok: false, error: "Unauthorized: missing user id" });
    }

    const supabase = getSupabaseServerClient(req);
    const { error } = await supabase.rpc("fn_approvals_approve", {
      approval_id_input: approvalId,
      actor,
      comment_input: comment,
    });
    if (error) throw error;

    return res.status(200).json({ ok: true, approvalId, status: "approved" });
  } catch (err) {
    console.error("[approvalsController.approve] Error:", err);
    return res
      .status(500)
      .json({ ok: false, error: err.message || String(err) });
  }
}

async function reject(req, res) {
  try {
    const approvalId = parseInt(req.params.approvalId, 10);
    const actor = getUserId(req);
    const comment = (req.body && req.body.comment) || null;

    if (!actor) {
      return res
        .status(401)
        .json({ ok: false, error: "Unauthorized: missing user id" });
    }
    if (!comment || !comment.trim()) {
      return res
        .status(400)
        .json({ ok: false, error: "Comment is required for rejection" });
    }

    const supabase = getSupabaseServerClient(req);
    const { error } = await supabase.rpc("fn_approvals_reject", {
      approval_id_input: approvalId,
      actor,
      comment_input: comment,
    });
    if (error) throw error;

    return res.status(200).json({ ok: true, approvalId, status: "rejected" });
  } catch (err) {
    console.error("[approvalsController.reject] Error:", err);
    return res
      .status(500)
      .json({ ok: false, error: err.message || String(err) });
  }
}

async function reassign(req, res) {
  try {
    const approvalId = parseInt(req.params.approvalId, 10);
    const { approver_id } = req.body || {};
    if (!approver_id) {
      return res
        .status(400)
        .json({ ok: false, error: "approver_id is required" });
    }

    const supabase = getSupabaseServerClient(req);
    const { error } = await supabase
      .from("a_00900_doccontrol_approvals")
      .update({ approver_id })
      .eq("id", approvalId)
      .eq("status", "pending");

    if (error) throw error;

    return res.status(200).json({ ok: true, approvalId, approver_id });
  } catch (err) {
    console.error("[approvalsController.reassign] Error:", err);
    return res
      .status(500)
      .json({ ok: false, error: err.message || String(err) });
  }
}

export { submitVersion, getApprovals, approve, reject, reassign };
