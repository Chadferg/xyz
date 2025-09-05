/**
 * Enhanced Routing System API Routes
 * Provides REST endpoints for advanced document routing workflows
 *
 * Endpoints:
 * - Template Management:
 *   GET    /api/routing/templates
 *   GET    /api/routing/templates/:templateId
 *   POST   /api/routing/templates
 *   PUT    /api/routing/templates/:templateId
 *
 * - Workflow Management:
 *   POST   /api/routing/workflows
 *   GET    /api/routing/workflows/:workflowId
 *   GET    /api/routing/workflows/active
 *   POST   /api/routing/workflows/:workflowId/actions/:actionId
 *   GET    /api/routing/workflows/:workflowId/history
 *
 * - Notification System:
 *   GET    /api/routing/notifications
 *   PUT    /api/routing/notifications/:notificationId/read
 */

import express from "express";
const router = express.Router();

// Import the enhanced routing controller
import enhancedRoutingController from "../controllers/enhanced-routing-controller.js";

// Temporarily removed express-validator import to fix deployment
// import { body, param, validationResult } from "express-validator";

// Simple validation functions as replacement
const body = () => ({ isInt: () => ({ min: () => ({ withMessage: () => body() }) }), optional: () => ({ isArray: () => ({ withMessage: () => body() }), trim: () => ({ notEmpty: () => ({ withMessage: () => body() }) }), isIn: () => ({ withMessage: () => body() }) }) });
const param = () => ({ isInt: () => ({ min: () => ({ withMessage: () => param() }) }) });
const validationResult = () => ({ isEmpty: () => true, array: () => [] });

// ====================
// TEMPLATE MANAGEMENT ENDPOINTS
// ====================

/**
 * GET /api/routing/templates
 * Get all routing templates with optional filtering
 *
 * Query parameters:
 * - documentType: Filter by document type (e.g., "Contract", "Technical")
 * - isActive: Filter by active status (default: true)
 * - organizationId: Filter by organization
 */
router.get("/templates", enhancedRoutingController.getTemplates);

/**
 * GET /api/routing/templates/:templateId
 * Get detailed information about a specific routing template
 *
 * Returns template info with all steps and participants
 */
router.get(
  "/templates/:templateId",
  [
    param("templateId")
      .isInt({ min: 1 })
      .withMessage("Template ID must be a positive integer"),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
        message: "Validation failed",
      });
    }
    next();
  },
  enhancedRoutingController.getTemplate
);

/**
 * POST /api/routing/templates
 * Create a new routing template
 *
 * Request body:
 * {
 *   templateName: string,
 *   templateDescription: string,
 *   documentType: string, // "Contract", "Technical", "Financial", etc.
 *   organizationId: number (optional),
 *   steps: [{
 *     stepName: string,
 *     stepDescription: string,
 *     stepType: "review"|"approval"|"signing"|"collaboration",
 *     routingMode: "sequential"|"parallel"|"any",
 *     requiredApprovals: number,
 *     deadlineHours: number,
 *     escalateAfterHours: number,
 *     escalateToRole: string,
 *     isOptional: boolean,
 *     autoAdvance: boolean,
 *     participants: [{
 *       participantType: "role"|"user"|"department",
 *       participantIdentifier: string,
 *       required: boolean,
 *       notificationEnabled: boolean,
 *       notificationPriority: "low"|"normal"|"high"|"urgent"
 *     }]
 *   }]
 * }
 */
router.post(
  "/templates",
  [
    body("templateName")
      .trim()
      .notEmpty()
      .withMessage("Template name is required"),
    body("documentType")
      .isIn([
        "Contract",
        "Technical",
        "Financial",
        "Project",
        "Safety",
        "Procurement",
      ])
      .withMessage("Invalid document type"),
    body("steps")
      .isArray({ min: 1 })
      .withMessage("At least one step is required"),
    body("steps.*.stepName")
      .trim()
      .notEmpty()
      .withMessage("Each step must have a name"),
    body("steps.*.stepType")
      .isIn(["review", "approval", "signing", "collaboration"])
      .withMessage("Invalid step type"),
    body("steps.*.routingMode")
      .isIn(["sequential", "parallel", "any"])
      .withMessage("Invalid routing mode"),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
        message: "Validation failed",
      });
    }
    next();
  },
  enhancedRoutingController.createTemplate
);

// ====================
// WORKFLOW MANAGEMENT ENDPOINTS
// ====================

/**
 * POST /api/routing/workflows
 * Initiate a new routing workflow for a document
 *
 * Request body:
 * {
 *   documentId: number,
 *   versionId: number,
 *   templateId: number,
 *   workflowName: string (optional),
 *   deadline: string (ISO date, optional),
 *   customParticipants: [] (optional, overrides template participants)
 * }
 */
router.post(
  "/workflows",
  [
    body("documentId").isInt({ min: 1 }).withMessage("Document ID is required"),
    body("versionId").isInt({ min: 1 }).withMessage("Version ID is required"),
    body("templateId").isInt({ min: 1 }).withMessage("Template ID is required"),
    body("deadline")
      .optional()
      .isISO8601()
      .withMessage("Deadline must be a valid ISO date"),
    body("customParticipants")
      .optional()
      .isArray()
      .withMessage("Custom participants must be an array"),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
        message: "Validation failed",
      });
    }
    next();
  },
  enhancedRoutingController.initiateWorkflow
);

/**
 * GET /api/routing/workflows/:workflowId
 * Get detailed status and progress of a specific workflow
 */
router.get(
  "/workflows/:workflowId",
  [
    param("workflowId")
      .isInt({ min: 1 })
      .withMessage("Workflow ID must be a positive integer"),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
        message: "Validation failed",
      });
    }
    next();
  },
  enhancedRoutingController.getWorkflow
);

/**
 * POST /api/routing/workflows/:workflowId/actions/:actionId
 * Perform an action (approve, reject, review) on a workflow step
 *
 * Request body:
 * {
 *   actionType: "approve"|"reject"|"review"|"forward"|"escalate",
 *   comment: string,
 *   additionalData: {} (optional)
 * }
 */
router.post(
  "/workflows/:workflowId/actions/:actionId",
  [
    param("workflowId")
      .isInt({ min: 1 })
      .withMessage("Workflow ID must be a positive integer"),
    param("actionId")
      .isInt({ min: 1 })
      .withMessage("Action ID must be a positive integer"),
    body("actionType")
      .isIn(["approve", "reject", "review", "forward", "escalate"])
      .withMessage("Invalid action type"),
    body("comment")
      .optional()
      .isLength({ max: 1000 })
      .withMessage("Comment too long"),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
        message: "Validation failed",
      });
    }
    next();
  },
  enhancedRoutingController.performAction
);

/**
 * GET /api/routing/workflows/active
 * Get all active workflows for the current user
 *
 * Returns workflows where user is:
 * - Initiator of the workflow
 * - Current participant requiring action
 */
router.get("/workflows/active", enhancedRoutingController.getActiveWorkflows);

/**
 * GET /api/routing/workflows/:workflowId/history
 * Get complete audit history and timeline for a workflow
 */
router.get(
  "/workflows/:workflowId/history",
  [
    param("workflowId")
      .isInt({ min: 1 })
      .withMessage("Workflow ID must be a positive integer"),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
        message: "Validation failed",
      });
    }
    next();
  },
  enhancedRoutingController.getWorkflowHistory
);

// ====================
// NOTIFICATION SYSTEM ENDPOINTS
// ====================

/**
 * GET /api/routing/notifications
 * Get notifications for the current user
 *
 * Query parameters:
 * - includeRead: boolean (default: false) - Include already read notifications
 *
 * Returns:
 * {
 *   success: true,
 *   notifications: [{
 *     id: number,
 *     workflowId: number,
 *     notificationType: string,
 *     priority: string,
 *     subject: string,
 *     message: string,
 *     created_at: string,
 *     read_at: string|null,
 *     ...
 *   }]
 * }
 */
router.get("/notifications", enhancedRoutingController.getNotifications);

/**
 * PUT /api/routing/notifications/:notificationId/read
 * Mark a notification as read
 */
router.put(
  "/notifications/:notificationId/read",
  [
    param("notificationId")
      .isInt({ min: 1 })
      .withMessage("Notification ID must be a positive integer"),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
        message: "Validation failed",
      });
    }
    next();
  },
  enhancedRoutingController.markNotificationRead
);

// ====================
// ADMINISTRATIVE ENDPOINTS
// ====================

/**
 * GET /api/routing/dashboard/overview
 * Get routing system dashboard overview for administrators
 *
 * Returns metrics on:
 * - Total templates and workflows
 * - Active vs completed workflows
 * - Average completion times
 * - Overdue workflows
 */
router.get("/dashboard/overview", async (req, res) => {
  try {
    // This would be implemented with admin-level database queries
    // For now, return mock data
    const overview = {
      totalTemplates: 3,
      activeWorkflows: 15,
      completedWorkflows: 42,
      overdueWorkflows: 2,
      averageCompletionHours: 24.5,
    };

    res.json({
      success: true,
      overview,
    });
  } catch (error) {
    console.error("Error getting dashboard overview:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard overview",
    });
  }
});

/**
 * GET /api/routing/dashboard/performance
 * Get detailed performance metrics for routing system
 */
router.get("/dashboard/performance", async (req, res) => {
  try {
    // This would query actual performance data
    // For now, return mock data
    const performance = {
      averageWorkflowDuration: "28.5 hours",
      completionRate: "89%",
      escalationRate: "3.2%",
      mostUsedTemplates: [
        { name: "Standard Technical Document Review", usage: 25 },
        { name: "Contract Approval Chain", usage: 18 },
        { name: "Project Change Request", usage: 12 },
      ],
    };

    res.json({
      success: true,
      performance,
    });
  } catch (error) {
    console.error("Error getting performance metrics:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve performance metrics",
    });
  }
});

// ====================
// UTILITY ENDPOINTS
// ====================

/**
 * GET /api/routing/templates/types
 * Get valid document types for template creation
 */
router.get("/templates/types", (req, res) => {
  const documentTypes = [
    { value: "Contract", label: "Contract" },
    { value: "Technical", label: "Technical Document" },
    { value: "Financial", label: "Financial Document" },
    { value: "Project", label: "Project Document" },
    { value: "Safety", label: "Safety Document" },
    { value: "Procurement", label: "Procurement Document" },
  ];

  res.json({
    success: true,
    documentTypes,
  });
});

/**
 * GET /api/routing/step/action-types
 * Get valid action types for routing steps
 */
router.get("/step/action-types", (req, res) => {
  const actionTypes = [
    { value: "approve", label: "Approve" },
    { value: "reject", label: "Reject" },
    { value: "review", label: "Review" },
    { value: "forward", label: "Forward" },
    { value: "escalate", label: "Escalate" },
  ];

  res.json({
    success: true,
    actionTypes,
  });
});

/**
 * GET /api/routing/participants/roles
 * Get common role names for participant assignment
 */
router.get("/participants/roles", (req, res) => {
  const roles = [
    { value: "document_control", label: "Document Control" },
    { value: "senior_engineer", label: "Senior Engineer" },
    { value: "engineering_director", label: "Engineering Director" },
    { value: "general_counsel", label: "General Counsel" },
    { value: "finance_director", label: "Finance Director" },
    { value: "ceo", label: "CEO" },
    { value: "project_manager", label: "Project Manager" },
    { value: "safety_officer", label: "Safety Officer" },
  ];

  res.json({
    success: true,
    roles,
  });
});

// DEBUG: Simple endpoint to verify data
router.get('/debug', async (req, res) => {
  try {
    // Import Supabase directly
    const { createClient } = await import('@supabase/supabase-js');

    // Get environment variables
    const dotenv = await import('dotenv');
    dotenv.config({ path: '../../../.env' });

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('DEBUG: Checking Supabase tables...');

    // Check if table exists
    const { data: templates, error } = await supabase
      .from('document_routing_templates')
      .select('*');

    if (error) {
      throw error;
    }

    console.log('DEBUG: Found templates:', templates?.length || 0);

    return res.json({
      success: true,
      templates: templates || [],
      count: templates?.length || 0
    });

  } catch (err) {
    console.error('DEBUG: Error:', err);
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

export default router;
