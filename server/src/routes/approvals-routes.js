/**
 * approvals-routes.js
 * Express routes for approvals workflow.
 */
const express = require('express');
const router = express.Router();

const approvals = require('../controllers/approvalsController');

// Submit a version for approvals (optionally with steps payload)
router.post('/api/approvals/versions/:versionId/submit', approvals.submitVersion);

// Get approvals for a version
router.get('/api/approvals/versions/:versionId', approvals.getApprovals);

// Approve a single approval row
router.post('/api/approvals/:approvalId/approve', approvals.approve);

// Reject a single approval row (requires comment)
router.post('/api/approvals/:approvalId/reject', approvals.reject);

// Reassign an approval row to a different approver (DC/Admin flow)
router.post('/api/approvals/:approvalId/reassign', approvals.reassign);

module.exports = router;