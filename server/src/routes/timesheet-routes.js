/**
 * timesheet-routes.js
 * Express routes for timesheet submissions and approval workflow.
 */
import express from "express";
import * as timesheet from "../controllers/timesheetController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit a timesheet for approval
router.post("/api/timesheet/submit", authenticate, timesheet.submitTimesheet);

// Get all timesheet submissions for current user
router.get("/api/timesheet/submissions", authenticate, timesheet.getSubmissions);

// Get a specific timesheet submission
router.get("/api/timesheet/submissions/:id", authenticate, timesheet.getSubmission);

// Update timesheet submission status (approve/reject)
router.post("/api/timesheet/submissions/:id/status", authenticate, timesheet.updateSubmissionStatus);

export default router;
