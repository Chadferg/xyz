/**
 * Enhanced Routing Controller
 * Handles comprehensive document routing workflows with templates, notifications, and escalations
 *
 * Integrates with existing approval system while providing advanced routing features:
 * - Template-based workflows
 * - Parallel and sequential processing
 * - Dynamic participant assignment
 * - Notification and escalation management
 * - Progress tracking and audit trails
 */

import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: "../../../.env" });

// Initialize Supabase client with fallback for development
const supabaseUrl = process.env.SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "placeholder-key";

console.log('[ROUTING_CONTROLLER] Initializing Supabase client...');
console.log('[ROUTING_CONTROLLER] Supabase URL:', supabaseUrl ? 'SET' : 'NOT SET');
console.log('[ROUTING_CONTROLLER] Service Key:', supabaseKey ? 'SET' : 'NOT SET');

const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Enhanced Routing Controller Class
 */
class EnhancedRoutingController {

  // ===========================
  // TEMPLATE MANAGEMENT
  // ===========================

  /**
   * Get all routing templates with filtering
   */
  async getTemplates(req, res) {
    try {
      const { documentType, isActive = true, organizationId } = req.query;

      console.log('[ROUTING_CONTROLLER] Getting templates with filters:', {
        documentType, isActive, organizationId
      });

      // First, let's check if the table exists by doing a raw query
      console.log('[ROUTING_CONTROLLER] Checking Supabase connection...');
      const { data, error: tableCheckError } = await supabase
        .from('document_routing_templates')
        .select('count', { count: 'exact', head: true });

      if (tableCheckError) {
        console.error('[ROUTING_CONTROLLER] Table check error:', tableCheckError);
        console.error('[ROUTING_CONTROLLER] Error details:', {
          message: tableCheckError.message,
          details: tableCheckError.details,
          hint: tableCheckError.hint
        });
      } else {
        console.log(`[ROUTING_CONTROLLER] Table exists, count: ${data}`);
      }

      let query = supabase
        .from('document_routing_templates')
        .select(`
          id, template_name, template_description,
          document_type, organization_id, creator_id,
          is_active, is_default, created_at, updated_at
        `);

      // Apply filters
      if (isActive !== undefined) {
        // Properly convert to boolean - handles both string and boolean inputs
        let activeFilter;
        if (typeof isActive === 'boolean') {
          activeFilter = isActive;
        } else if (typeof isActive === 'string') {
          activeFilter = isActive.toLowerCase() === 'true';
        } else {
          activeFilter = Boolean(isActive);
        }
        query = query.eq('is_active', activeFilter);
        console.log(`[ROUTING_CONTROLLER] Applied is_active filter: ${activeFilter} (input was: ${isActive}, type: ${typeof isActive})`);
      }

      if (documentType) {
        query = query.eq('document_type', documentType);
        console.log(`[ROUTING_CONTROLLER] Applied documentType filter: ${documentType}`);
      }

      if (organizationId) {
        query = query.or(`organization_id.eq.${organizationId},organization_id.is.null`);
        console.log(`[ROUTING_CONTROLLER] Applied organizationId filter`);
      }

      query = query.order('template_name');

      console.log('[ROUTING_CONTROLLER] Executing query...');
      const { data: templates, error } = await query;

      if (error) {
        console.error('[ROUTING_CONTROLLER] Supabase query error:', error);
        console.error('[ROUTING_CONTROLLER] Error details:', JSON.stringify(error, null, 2));
        throw error;
      }

      console.log(`[ROUTING_CONTROLLER] Query successful, found ${templates?.length || 0} templates`);

      if (templates && templates.length > 0) {
        console.log('[ROUTING_CONTROLLER] Template IDs found:', templates.map(t => t.id));
      }

      // Add step count for each template
      if (templates && templates.length > 0) {
        for (let i = 0; i < templates.length; i++) {
          const template = templates[i];
          console.log(`[ROUTING_CONTROLLER] Getting step count for template ${template.id}`);
          const { count, error: countError } = await supabase
            .from('routing_template_steps')
            .select('*', { count: 'exact', head: true })
            .eq('template_id', template.id);

          if (countError) {
            console.warn('[ROUTING_CONTROLLER] Error getting step count for template', template.id, countError);
          } else {
            template.step_count = count || 0;
            console.log(`[ROUTING_CONTROLLER] Template ${template.id} has ${count} steps`);
          }
        }
      }

      console.log('[ROUTING_CONTROLLER] Sending response with', (templates || []).length, 'templates');

      return res.json({
        success: true,
        templates: templates || []
      });

    } catch (error) {
      console.error('[ROUTING_CONTROLLER] Error getting routing templates:', error);
      console.error('[ROUTING_CONTROLLER] Error details:', error.message, error.stack);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve routing templates',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get template details including steps and participants
   */
  async getTemplate(req, res) {
    try {
      const { templateId } = req.params;

      // Get template basic info
      const templateResult = await pool.query(`
        SELECT
          id, template_name, template_description,
          document_type, organization_id, creator_id,
          is_active, is_default, created_at, updated_at
        FROM document_routing_templates
        WHERE id = $1
      `, [templateId]);

      if (templateResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Routing template not found'
        });
      }

      const template = templateResult.rows[0];

      // Get template steps
      const stepsResult = await pool.query(`
        SELECT
          id, template_id, step_order, step_name,
          step_description, step_type, routing_mode,
          required_approvals, deadline_hours,
          escalate_after_hours, escalate_to_role,
          is_optional, auto_advance
        FROM routing_template_steps
        WHERE template_id = $1
        ORDER BY step_order
      `, [templateId]);

      // Get participants for each step
      for (const step of stepsResult.rows) {
        const participantsResult = await pool.query(`
          SELECT
            id, participant_type, participant_identifier,
            required, notification_enabled, notification_priority
          FROM routing_step_participants
          WHERE step_id = $1
          ORDER BY participant_type, participant_identifier
        `, [step.id]);

        step.participants = participantsResult.rows;
      }

      return res.json({
        success: true,
        template: {
          ...template,
          steps: stepsResult.rows
        }
      });

    } catch (error) {
      console.error('Error getting template details:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve template details'
      });
    }
  }

  /**
   * Create new routing template
   */
  async createTemplate(req, res) {
    try {
      const {
        templateName,
        templateDescription,
        documentType,
        organizationId,
        steps
      } = req.body;

      const userId = req.user?.id || null;

      console.log('[CREATE_TEMPLATE] Creating template:', { templateName, documentType, stepsCount: steps?.length });

      // Validate steps
      if (!steps || !Array.isArray(steps) || steps.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'At least one step is required for the template'
        });
      }

      // Insert template using Supabase
      const { data: template, error: templateError } = await supabase
        .from('document_routing_templates')
        .insert({
          template_name: templateName,
          template_description: templateDescription,
          document_type: documentType,
          organization_id: organizationId,
          creator_id: userId,
          is_active: true,
          is_default: false
        })
        .select()
        .single();

      if (templateError) {
        console.error('[CREATE_TEMPLATE] Template insert error:', templateError);
        throw templateError;
      }

      const templateId = template.id;
      console.log('[CREATE_TEMPLATE] Template created with ID:', templateId);

      // Insert steps
      const stepInserts = [];
      for (const [index, step] of steps.entries()) {
        stepInserts.push({
          template_id: templateId,
          step_order: index + 1,
          step_name: step.stepName,
          step_description: step.stepDescription,
          step_type: step.stepType,
          routing_mode: step.routingMode,
          required_approvals: step.requiredApprovals,
          deadline_hours: step.deadlineHours,
          escalate_after_hours: step.escalateAfterHours,
          escalate_to_role: step.escalateToRole,
          is_optional: step.isOptional || false,
          auto_advance: step.autoAdvance || false
        });
      }

      const { data: insertedSteps, error: stepsError } = await supabase
        .from('routing_template_steps')
        .insert(stepInserts)
        .select();

      if (stepsError) {
        console.error('[CREATE_TEMPLATE] Steps insert error:', stepsError);
        throw stepsError;
      }

      // Insert participants for each step
      const participantInserts = [];
      for (let i = 0; i < insertedSteps.length; i++) {
        const step = steps[i];
        const insertedStep = insertedSteps[i];

        if (step.participants && Array.isArray(step.participants)) {
          for (const participant of step.participants) {
            participantInserts.push({
              step_id: insertedStep.id,
              participant_type: participant.participantType,
              participant_identifier: participant.participantIdentifier,
              required: participant.required !== false,
              notification_enabled: participant.notificationEnabled !== false,
              notification_priority: participant.notificationPriority || 'normal'
            });
          }
        }
      }

      if (participantInserts.length > 0) {
        const { error: participantsError } = await supabase
          .from('routing_step_participants')
          .insert(participantInserts);

        if (participantsError) {
          console.error('[CREATE_TEMPLATE] Participants insert error:', participantsError);
          throw participantsError;
        }
      }

      // Log template creation
      console.log('[CREATE_TEMPLATE] Template created successfully');
      console.log('- Template:', templateName);
      console.log('- Steps:', steps.length);
      console.log('- Participants:', participantInserts.length);

      return res.status(201).json({
        success: true,
        message: 'Routing template created successfully',
        template: {
          ...template,
          steps: insertedSteps
        }
      });

    } catch (error) {
      console.error('[CREATE_TEMPLATE] Error creating routing template:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create routing template',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // ===========================
  // WORKFLOW MANAGEMENT
  // ===========================

  /**
   * Initiate routing workflow for document
   */
  async initiateWorkflow(req, res) {
    try {
      const {
        documentId,
        versionId,
        templateId,
        workflowName,
        deadline,
        customParticipants
      } = req.body;

      const userId = req.user?.id || 'system';

      // Validate required parameters
      if (!documentId || !versionId || !templateId) {
        return res.status(400).json({
          success: false,
          message: 'Document ID, Version ID, and Template ID are required'
        });
      }

      // Verify template exists and is active
      const templateResult = await pool.query(`
        SELECT id, template_name, is_active FROM document_routing_templates
        WHERE id = $1 AND is_active = true
      `, [templateId]);

      if (templateResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Routing template not found or inactive'
        });
      }

      // Call database function to initiate workflow
      const workflowResult = await pool.query(`
        SELECT fn_routing_initiate_workflow(
          $1, $2, $3, $4, $5, $6
        ) as workflow_id
      `, [
        documentId,
        versionId,
        templateId,
        userId,
        workflowName,
        deadline ? new Date(deadline) : null
      ]);

      const workflowId = workflowResult.rows[0].workflow_id;

      // Apply custom participants if provided
      if (customParticipants && Array.isArray(customParticipants)) {
        await this.applyCustomParticipants(workflowId, customParticipants);
      }

      // Get workflow status
      const workflowStatus = await this.getWorkflowStatus(workflowId);

      return res.status(201).json({
        success: true,
        message: 'Routing workflow initiated successfully',
        workflowId,
        status: workflowStatus.rows[0]
      });

    } catch (error) {
      console.error('Error initiating routing workflow:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to initiate routing workflow',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get workflow status and progress
   */
  async getWorkflow(req, res) {
    try {
      const { workflowId } = req.params;

      const statusResult = await pool.query(`
        SELECT * FROM fn_routing_get_workflow_status($1)
      `, [workflowId]);

      if (statusResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Workflow not found'
        });
      }

      // Get current step details
      const currentStepResult = await pool.query(`
        SELECT
          wrs.id, wrs.step_name, wrs.step_status,
          wrs.routing_mode, wrs.deadline, wrs.started_at,
          json_agg(
            jsonb_build_object(
              'action_id', rsa.id,
              'participant_id', rsa.participant_id,
              'participant_role', rsa.participant_role,
              'action_type', rsa.action_type,
              'action_status', rsa.action_status,
              'action_comment', rsa.action_comment,
              'completed_at', rsa.completed_at
            )
          ) as actions
        FROM workflow_routing_steps wrs
        LEFT JOIN routing_step_actions rsa ON rsa.routing_step_id = wrs.id
        WHERE wrs.workflow_id = $1 AND wrs.step_status IN ('active', 'pending')
        GROUP BY wrs.id, wrs.step_name, wrs.step_status, wrs.routing_mode, wrs.deadline, wrs.started_at
        ORDER BY wrs.step_order
      `, [workflowId]);

      const status = statusResult.rows[0];

      return res.json({
        success: true,
        workflow: {
          ...status,
          currentSteps: currentStepResult.rows
        }
      });

    } catch (error) {
      console.error('Error getting workflow status:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve workflow status'
      });
    }
  }

  /**
   * Perform action on routing step
   */
  async performAction(req, res) {
    try {
      const { actionId } = req.params;
      const { actionType, comment, additionalData } = req.body;
      const userId = req.user?.id || 'system';

      // Verify action exists and user is authorized
      const actionResult = await pool.query(`
        SELECT rsa.*, wrs.workflow_id, wrs.routing_mode, wrs.required_actions, wrs.completed_actions
        FROM routing_step_actions rsa
        JOIN workflow_routing_steps wrs ON rsa.routing_step_id = wrs.id
        WHERE rsa.id = $1 AND rsa.action_status = 'pending'
      `, [actionId]);

      if (actionResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Action not found or already completed'
        });
      }

      const action = actionResult.rows[0];

      // Verify user authorization
      if (action.participant_type === 'user' && action.participant_id !== userId) {
        return res.status(403).json({
          success: false,
          message: 'User not authorized to perform this action'
        });
      }

      // Update action
      await pool.query(`
        UPDATE routing_step_actions
        SET
          action_type = $1,
          action_status = 'completed',
          action_comment = $2,
          action_data = $3,
          completed_at = NOW()
        WHERE id = $4
      `, [
        actionType,
        comment,
        additionalData,
        actionId
      ]);

      // Update step completion count
      await pool.query(`
        UPDATE workflow_routing_steps
        SET completed_actions = completed_actions + 1
        WHERE id = $1
      `, [action.routing_step_id]);

      // Check if step can be advanced
      const shouldAdvance = await this.shouldAdvanceStep(action.routing_step_id);

      if (shouldAdvance) {
        // Advance workflow
        await pool.query(`
          SELECT fn_routing_advance_workflow($1, $2)
        `, [action.workflow_id, userId]);
      }

      // Create notification
      await this.createWorkflowNotification(
        action.workflow_id,
        action.routing_step_id,
        'action_completed',
        `${actionType.toUpperCase()} completed`,
        comment
      );

      return res.json({
        success: true,
        message: `${actionType} completed successfully`,
        actionId,
        advanced: shouldAdvance
      });

    } catch (error) {
      console.error('Error performing routing action:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to perform routing action'
      });
    }
  }

  /**
   * Get notifications for user
   */
  async getNotifications(req, res) {
    try {
      const userId = req.user?.id || 'system';
      const { includeRead = false } = req.query;

      let query = `
        SELECT
          rn.*,
          drw.workflow_name,
          drw.document_id,
          drw.version_id
        FROM routing_notifications rn
        JOIN document_routing_workflows drw ON rn.workflow_id = drw.id
        WHERE rn.recipient_id = $1
      `;

      const params = [userId];

      if (!includeRead) {
        query += ' AND rn.sent = true AND rn.read_at IS NULL';
      }

      query += ' ORDER BY rn.notification_priority DESC, rn.created_at DESC LIMIT 50';

      const result = await pool.query(query, params);

      return res.json({
        success: true,
        notifications: result.rows
      });

    } catch (error) {
      console.error('Error getting notifications:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve notifications'
      });
    }
  }

  /**
   * Mark notification as read
   */
  async markNotificationRead(req, res) {
    try {
      const { notificationId } = req.params;
      const userId = req.user?.id || 'system';

      await pool.query(`
        UPDATE routing_notifications
        SET read_at = NOW()
        WHERE id = $1 AND recipient_id = $2 AND read_at IS NULL
      `, [notificationId, userId]);

      return res.json({
        success: true,
        message: 'Notification marked as read'
      });

    } catch (error) {
      console.error('Error marking notification as read:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to mark notification as read'
      });
    }
  }

  // ===========================
  // HELPER METHODS
  // ===========================

  /**
   * Check if step should advance based on completion rules
   */
  async shouldAdvanceStep(stepId) {
    const stepResult = await pool.query(`
      SELECT routing_mode, required_actions, completed_actions
      FROM workflow_routing_steps WHERE id = $1
    `, [stepId]);

    if (stepResult.rows.length === 0) return false;

    const step = stepResult.rows[0];

    // Check completion based on routing mode
    switch (step.routing_mode) {
      case 'sequential':
        return step.completed_actions >= step.required_actions;
      case 'parallel':
        return step.completed_actions >= step.required_actions;
      case 'any':
        return step.completed_actions >= 1;
      default:
        return false;
    }
  }

  /**
   * Apply custom participants to workflow
   */
  async applyCustomParticipants(workflowId, customParticipants) {
    if (!customParticipants || !Array.isArray(customParticipants)) return;

    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      for (const participant of customParticipants) {
        await client.query(`
          UPDATE routing_step_actions
          SET participant_id = $1, participant_role = $2
          WHERE routing_step_id = (
            SELECT id FROM workflow_routing_steps
            WHERE workflow_id = $3 AND step_name = $4
          )
          AND participant_role = $2
        `, [
          participant.userId,
          participant.role,
          workflowId,
          participant.stepName
        ]);
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get complete template details
   */
  async getTemplateDetails(templateId) {
    // Implementation for fetching complete template with steps and participants
    const templateResult = await pool.query(`
      SELECT * FROM document_routing_templates WHERE id = $1
    `, [templateId]);

    // Add steps and participants...
    return templateResult.rows[0];
  }

  /**
   * Get workflow status helper
   */
  async getWorkflowStatus(workflowId) {
    return await pool.query(`
      SELECT * FROM fn_routing_get_workflow_status($1)
    `, [workflowId]);
  }

  /**
   * Create workflow notification
   */
  async createWorkflowNotification(workflowId, stepId, type, subject, message, priority = 'normal') {
    try {
      // Get recipients for this step
      const recipientsResult = await pool.query(`
        SELECT participant_id, participant_role
        FROM routing_step_actions
        WHERE routing_step_id = $1 AND participant_id IS NOT NULL
      `, [stepId]);

      // Create notification for each recipient
      for (const recipient of recipientsResult.rows) {
        await pool.query(`
          SELECT fn_routing_create_notification(
            $1, $2, $3, $4, $5, $6, $7
          )
        `, [
          workflowId,
          stepId,
          recipient.participant_id,
          type,
          subject,
          message,
          priority
        ]);
      }
    } catch (error) {
      console.error('Error creating workflow notification:', error);
      // Don't throw - notifications are not critical
    }
  }

  /**
   * Get active workflows for user
   */
  async getActiveWorkflows(req, res) {
    try {
      const userId = req.user?.id || 'system';

      const result = await pool.query(`
        SELECT
          drw.id, drw.workflow_name, drw.workflow_status,
          drw.document_id, drw.version_id, drw.initiated_by,
          drw.deadline, drw.created_at,
          fn_routing_get_workflow_status(drw.id).*,
          COUNT(CASE WHEN rsa.action_status = 'pending' AND rsa.participant_id = $1 THEN 1 END) as pending_actions
        FROM document_routing_workflows drw
        LEFT JOIN routing_step_actions rsa ON rsa.routing_step_id IN (
          SELECT id FROM workflow_routing_steps
          WHERE workflow_id = drw.id
        )
        WHERE drw.workflow_status IN ('active', 'paused')
          AND (
            drw.initiated_by = $1
            OR rsa.participant_id = $1
          )
        GROUP BY drw.id, drw.workflow_name, drw.workflow_status,
                 drw.document_id, drw.version_id, drw.initiated_by,
                 drw.deadline, drw.created_at
        ORDER BY drw.deadline ASC NULLS LAST
        LIMIT 50
      `, [userId]);

      return res.json({
        success: true,
        workflows: result.rows
      });

    } catch (error) {
      console.error('Error getting active workflows:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve active workflows'
      });
    }
  }

  /**
   * Get workflow history and audit trail
   */
  async getWorkflowHistory(req, res) {
    try {
      const { workflowId } = req.params;

      const historyResult = await pool.query(`
        SELECT
          action_type, action_description, actor_role,
          old_status, new_status, step_name,
          action_metadata, created_at
        FROM document_routing_history
        WHERE workflow_id = $1
        ORDER BY created_at DESC
      `, [workflowId]);

      return res.json({
        success: true,
        history: historyResult.rows
      });

    } catch (error) {
      console.error('Error getting workflow history:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve workflow history'
      });
    }
  }
}

// Create and export singleton instance
const enhancedRoutingController = new EnhancedRoutingController();

// Export the instance for ES6 import compatibility
export default enhancedRoutingController;

// Also export individual methods if needed
export {
  enhancedRoutingController
};
