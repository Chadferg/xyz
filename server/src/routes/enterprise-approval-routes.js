/**
 * enterprise-approval-routes.js
 * 
 * Enterprise Approval System Routes
 * Handles procurement and safety approval workflows with e-signatures
 */

import express from 'express';
import * as approvalController from '../controllers/enterpriseApprovalController.js';

const router = express.Router();

// =====================================================
// APPROVAL WORKFLOW TEMPLATES (Governance Management)
// =====================================================

// Get all workflow templates (with optional filtering)
router.get('/api/approval-templates', approvalController.getWorkflowTemplates);

// Get specific workflow template
router.get('/api/approval-templates/:templateId', approvalController.getWorkflowTemplate);

// Create new workflow template (governance only)
router.post('/api/approval-templates', approvalController.createWorkflowTemplate);

// Update workflow template (governance only)
router.put('/api/approval-templates/:templateId', approvalController.updateWorkflowTemplate);

// Delete workflow template (governance only)
router.delete('/api/approval-templates/:templateId', approvalController.deleteWorkflowTemplate);

// Get approval matrix for specific conditions (used by clients to determine routing)
router.post('/api/approval-templates/resolve-matrix', approvalController.resolveApprovalMatrix);

// =====================================================
// APPROVAL INSTANCES (Document Approval Workflows)
// =====================================================

// Submit document for approval
router.post('/api/approvals/submit', approvalController.submitForApproval);

// Get approval instances (with filtering and pagination)
router.get('/api/approvals', approvalController.getApprovalInstances);

// Get specific approval instance details
router.get('/api/approvals/:instanceId', approvalController.getApprovalInstance);

// Update approval instance (limited fields, by initiator)
router.put('/api/approvals/:instanceId', approvalController.updateApprovalInstance);

// Cancel approval instance
router.post('/api/approvals/:instanceId/cancel', approvalController.cancelApprovalInstance);

// Get approval status summary
router.get('/api/approvals/:instanceId/status', approvalController.getApprovalStatus);

// =====================================================
// APPROVAL STEPS (Individual Approval Actions)
// =====================================================

// Get pending approval steps for current user
router.get('/api/approval-steps/pending', approvalController.getPendingApprovalSteps);

// Get approval step details
router.get('/api/approval-steps/:stepId', approvalController.getApprovalStep);

// Approve a step (with e-signature)
router.post('/api/approval-steps/:stepId/approve', approvalController.approveStep);

// Reject a step
router.post('/api/approval-steps/:stepId/reject', approvalController.rejectStep);

// Delegate approval step to another user
router.post('/api/approval-steps/:stepId/delegate', approvalController.delegateStep);

// Escalate approval step
router.post('/api/approval-steps/:stepId/escalate', approvalController.escalateStep);

// Bulk approve multiple steps
router.post('/api/approval-steps/bulk-approve', approvalController.bulkApproveSteps);

// =====================================================
// INTERNAL NOTIFICATIONS
// =====================================================

// Get notifications for current user
router.get('/api/notifications', approvalController.getNotifications);

// Mark notification as read
router.put('/api/notifications/:notificationId/read', approvalController.markNotificationRead);

// Mark all notifications as read
router.put('/api/notifications/mark-all-read', approvalController.markAllNotificationsRead);

// Get unread notification count
router.get('/api/notifications/unread-count', approvalController.getUnreadNotificationCount);

// Delete notification
router.delete('/api/notifications/:notificationId', approvalController.deleteNotification);

// Create system notification (admin only)
router.post('/api/notifications/system', approvalController.createSystemNotification);

// =====================================================
// E-SIGNATURE MANAGEMENT
// =====================================================

// Create e-signature for approval step
router.post('/api/esignature/sign', approvalController.createESignature);

// Verify e-signature
router.get('/api/esignature/:signatureId/verify', approvalController.verifyESignature);

// Get e-signature audit trail
router.get('/api/esignature/audit/:stepId', approvalController.getESignatureAudit);

// Invalidate e-signature (admin/compliance only)
router.post('/api/esignature/:signatureId/invalidate', approvalController.invalidateESignature);

// =====================================================
// APPROVAL DELEGATIONS
// =====================================================

// Get user's delegations
router.get('/api/delegations', approvalController.getDelegations);

// Create delegation
router.post('/api/delegations', approvalController.createDelegation);

// Update delegation
router.put('/api/delegations/:delegationId', approvalController.updateDelegation);

// Delete delegation
router.delete('/api/delegations/:delegationId', approvalController.deleteDelegation);

// Get active delegations for role/department
router.get('/api/delegations/active', approvalController.getActiveDelegations);

// =====================================================
// AUDIT AND REPORTING
// =====================================================

// Get approval history for instance
router.get('/api/approvals/:instanceId/history', approvalController.getApprovalHistory);

// Get approval statistics/dashboard data
router.get('/api/approvals/stats', approvalController.getApprovalStatistics);

// Generate compliance report
router.get('/api/approvals/compliance-report', approvalController.generateComplianceReport);

// Export approval data (CSV/Excel)
router.get('/api/approvals/export', approvalController.exportApprovalData);

// =====================================================
// SYSTEM ADMINISTRATION
// =====================================================

// Get system health check
router.get('/api/approvals/health', approvalController.getSystemHealth);

// Run escalation check (admin only - typically called by cron job)
router.post('/api/approvals/process-escalations', approvalController.processEscalations);

// Clean up expired notifications
router.post('/api/approvals/cleanup-notifications', approvalController.cleanupNotifications);

// Reset approval workflow (admin only)
router.post('/api/approvals/:instanceId/reset', approvalController.resetApprovalWorkflow);

// =====================================================
// WEBHOOKS (for external system integration)
// =====================================================

// Webhook for approval status changes
router.post('/api/approvals/webhook/status-change', approvalController.handleStatusChangeWebhook);

// Webhook for escalation alerts
router.post('/api/approvals/webhook/escalation', approvalController.handleEscalationWebhook);

// =====================================================
// MIDDLEWARE for common functionality
// =====================================================

// Middleware to validate approval permissions
router.use('/api/approval-templates', approvalController.validateTemplatePermissions);
router.use('/api/approvals/*/admin', approvalController.validateAdminPermissions);

export default router;
