/**
 * timesheet-routes.js
 * Express routes for timesheet submissions and approval workflow.
 */
import express from "express";
import * as timesheet from "../controllers/timesheetController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit a timesheet for approval
router.post("/api/timesheet/submit", requireAuth, timesheet.submitTimesheet);

// Get all timesheet submissions for current user
router.get("/api/timesheet/submissions", requireAuth, timesheet.getSubmissions);

// Get a specific timesheet submission
router.get("/api/timesheet/submissions/:id", requireAuth, timesheet.getSubmission);

// Update timesheet submission status (approve/reject)
router.post("/api/timesheet/submissions/:id/status", requireAuth, timesheet.updateSubmissionStatus);

export default router;
