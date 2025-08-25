/**
 * timesheetController.js
 * Backend controller for timesheet submissions and approval workflow.
 * Integrates with Supabase Postgres via server/src/utils/supabase-server-client.js
 */

import { getSupabaseServerClient } from "../utils/supabase-server-client.js";

function getUserId(req) {
  // Prefer auth middleware-injected user; fallback to header if used internally.
  return (req.user && req.user.id) || req.headers["x-user-id"] || null;
}

async function getWeekDates(weekKey) {
  // Parse week key format: YYYY-WXX (e.g., 2025-W34)
  const [year, weekStr] = weekKey.split('-W');
  const week = parseInt(weekStr);
  
  // Get the start date of the week (Monday)
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const monday = simple;
  if (dow <= 1) {
    monday.setDate(simple.getDate() - simple.getDay() + 1);
  } else {
    monday.setDate(simple.getDate() + (8 - simple.getDay()) % 7);
  }
  
  // Get the end date of the week (Sunday)
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  
  return {
    week_start_date: monday,
    week_end_date: sunday
  };
}

async function submitTimesheet(req, res) {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized: missing user id" });
    }

    const { weekKey, tasks, totalHours } = req.body;
    if (!weekKey || !tasks) {
      return res.status(400).json({ ok: false, error: "weekKey and tasks are required" });
    }

    const { week_start_date, week_end_date } = await getWeekDates(weekKey);

    const supabase = getSupabaseServerClient(req);
    
    // Check if a submission already exists for this week
    const { data: existingSubmission, error: existingError } = await supabase
      .from("timesheet_submissions")
      .select("id, status")
      .eq("user_id", userId)
      .eq("week_key", weekKey)
      .single();

    if (existingError && existingError.code !== 'PGRST116') {
      throw existingError;
    }

    let result;
    if (existingSubmission) {
      // Update existing submission
      const { data, error } = await supabase
        .from("timesheet_submissions")
        .update({
          tasks: tasks,
          total_hours: totalHours || 0,
          status: "submitted",
          submitted_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq("id", existingSubmission.id)
        .select()
        .single();

      if (error) throw error;
      result = data;
    } else {
      // Create new submission
      const { data, error } = await supabase
        .from("timesheet_submissions")
        .insert([{
          user_id: userId,
          week_key: weekKey,
          week_start_date: week_start_date,
          week_end_date: week_end_date,
          tasks: tasks,
          total_hours: totalHours || 0,
          status: "submitted",
          submitted_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      result = data;
    }

    return res.status(200).json({ ok: true, submission: result });
  } catch (err) {
    console.error("[timesheetController.submitTimesheet] Error:", err);
    return res.status(500).json({ ok: false, error: err.message || String(err) });
  }
}

async function getSubmissions(req, res) {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized: missing user id" });
    }

    const supabase = getSupabaseServerClient(req);
    
    const { data, error } = await supabase
      .from("timesheet_submissions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return res.status(200).json({ ok: true, submissions: data });
  } catch (err) {
    console.error("[timesheetController.getSubmissions] Error:", err);
    return res.status(500).json({ ok: false, error: err.message || String(err) });
  }
}

async function getSubmission(req, res) {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized: missing user id" });
    }

    const { id } = req.params;
    const supabase = getSupabaseServerClient(req);
    
    const { data, error } = await supabase
      .from("timesheet_submissions")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (error) throw error;

    return res.status(200).json({ ok: true, submission: data });
  } catch (err) {
    console.error("[timesheetController.getSubmission] Error:", err);
    return res.status(500).json({ ok: false, error: err.message || String(err) });
  }
}

async function updateSubmissionStatus(req, res) {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ ok: false, error: "Unauthorized: missing user id" });
    }

    const { id } = req.params;
    const { status, rejectionReason } = req.body;
    
    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ ok: false, error: "Valid status (approved/rejected) is required" });
    }

    const supabase = getSupabaseServerClient(req);
    
    const updateData = {
      status: status,
      approver_id: userId,
      updated_at: new Date().toISOString()
    };

    if (status === 'approved') {
      updateData.approved_at = new Date().toISOString();
    } else if (status === 'rejected') {
      updateData.rejected_at = new Date().toISOString();
      updateData.rejection_reason = rejectionReason || null;
    }

    const { data, error } = await supabase
      .from("timesheet_submissions")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return res.status(200).json({ ok: true, submission: data });
  } catch (err) {
    console.error("[timesheetController.updateSubmissionStatus] Error:", err);
    return res.status(500).json({ ok: false, error: err.message || String(err) });
  }
}

export { submitTimesheet, getSubmissions, getSubmission, updateSubmissionStatus };
