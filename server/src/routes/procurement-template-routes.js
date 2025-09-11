// Procurement Template API Routes
// Integrates with document control system and provides template management endpoints

const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');
const ProcurementTemplateService = require('../services/procurementTemplateService');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

// =============================================
// TEMPLATE CRUD OPERATIONS
// =============================================

/**
 * POST /api/procurement-templates
 * Create a new procurement template
 */
router.post('/', async (req, res) => {
  try {
    const {
      organizationId,
      name,
      description,
      type,
      category,
      level1Code,
      level2Code,
      level3Code,
      content
    } = req.body;

    // Validate required fields
    if (!name || !type || !category) {
      return res.status(400).json({
        error: 'Missing required fields: name, type, category'
      });
    }

    const template = await ProcurementTemplateService.createTemplate({
      organizationId,
      name,
      description,
      type,
      category,
      level1Code,
      level2Code,
      level3Code,
      content,
      createdBy: req.user?.id || 'system'
    });

    res.status(201).json({
      success: true,
      data: template
    });
  } catch (error) {
    console.error('Error creating template:', error);
    res.status(500).json({
      error: 'Failed to create template',
      details: error.message
    });
  }
});

/**
 * GET /api/procurement-templates
 * Get templates with filtering and pagination
 */
router.get('/', async (req, res) => {
  try {
    const {
      organizationId,
      type,
      category,
      level1Code,
      level2Code,
      level3Code,
      approvalStatus,
      searchTerm,
      sortBy,
      sortOrder,
      page = 1,
      limit = 20
    } = req.query;

    const filters = {
      organizationId,
      type,
      category,
      level1Code,
      level2Code,
      level3Code,
      approvalStatus,
      searchTerm,
      sortBy,
      sortOrder
    };

    const pagination = {
      page: parseInt(page),
      limit: parseInt(limit)
    };

    const result = await ProcurementTemplateService.getTemplates(filters, pagination);

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Error getting templates:', error);
    res.status(500).json({
      error: 'Failed to get templates',
      details: error.message
    });
  }
});

/**
 * GET /api/procurement-templates/:id
 * Get a specific template by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('procurement_templates')
      .select(`
        *,
        procurement_categories!inner(
          level1_name, level2_name, level3_name,
          level1_name_fr, level2_name_fr, level3_name_fr
        ),
        created_by_user:user_management(user_id, email, full_name),
        approved_by_user:user_management!approved_by(user_id, email, full_name)
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Template not found'
        });
      }
      throw error;
    }

    // Get related documents
    const relatedDocuments = await ProcurementTemplateService.getRelatedDocuments(id);

    res.json({
      success: true,
      data: {
        ...data,
        related_documents: relatedDocuments
      }
    });
  } catch (error) {
    console.error('Error getting template:', error);
    res.status(500).json({
      error: 'Failed to get template',
      details: error.message
    });
  }
});

/**
 * PUT /api/procurement-templates/:id
 * Update a template
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const updatedBy = req.user?.id || 'system';

    const template = await ProcurementTemplateService.updateTemplate(id, updates, updatedBy);

    res.json({
      success: true,
      data: template
    });
  } catch (error) {
    console.error('Error updating template:', error);
    res.status(500).json({
      error: 'Failed to update template',
      details: error.message
    });
  }
});

/**
 * DELETE /api/procurement-templates/:id
 * Soft delete a template
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedBy = req.user?.id || 'system';

    await ProcurementTemplateService.deleteTemplate(id, deletedBy);

    res.json({
      success: true,
      message: 'Template archived successfully'
    });
  } catch (error) {
    console.error('Error deleting template:', error);
    res.status(500).json({
      error: 'Failed to delete template',
      details: error.message
    });
  }
});

// =============================================
// TEMPLATE RELATIONSHIPS
// =============================================

/**
 * POST /api/procurement-templates/:id/relationships
 * Link a related document to a template
 */
router.post('/:id/relationships', async (req, res) => {
  try {
    const { id } = req.params;
    const { relatedDocumentId, type, procurementCode, description } = req.body;

    if (!relatedDocumentId || !type) {
      return res.status(400).json({
        error: 'Missing required fields: relatedDocumentId, type'
      });
    }

    await ProcurementTemplateService.linkRelatedDocument(id, relatedDocumentId, {
      type,
      procurementCode,
      description,
      createdBy: req.user?.id || 'system'
    });

    res.status(201).json({
      success: true,
      message: 'Related document linked successfully'
    });
  } catch (error) {
    console.error('Error linking related document:', error);
    res.status(500).json({
      error: 'Failed to link related document',
      details: error.message
    });
  }
});

/**
 * GET /api/procurement-templates/:id/relationships
 * Get related documents for a template
 */
router.get('/:id/relationships', async (req, res) => {
  try {
    const { id } = req.params;

    const relatedDocuments = await ProcurementTemplateService.getRelatedDocuments(id);

    res.json({
      success: true,
      data: relatedDocuments
    });
  } catch (error) {
    console.error('Error getting related documents:', error);
    res.status(500).json({
      error: 'Failed to get related documents',
      details: error.message
    });
  }
});

/**
 * DELETE /api/procurement-templates/:id/relationships/:relationshipId
 * Remove a related document link
 */
router.delete('/:id/relationships/:relationshipId', async (req, res) => {
  try {
    const { relationshipId } = req.params;

    const { error } = await supabase
      .from('scope_of_work_relationships')
      .update({ is_active: false })
      .eq('id', relationshipId);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Related document link removed'
    });
  } catch (error) {
    console.error('Error removing related document link:', error);
    res.status(500).json({
      error: 'Failed to remove related document link',
      details: error.message
    });
  }
});

// =============================================
// TEMPLATE APPROVAL WORKFLOW
// =============================================

/**
 * POST /api/procurement-templates/:id/submit-approval
 * Submit template for approval
 */
router.post('/:id/submit-approval', async (req, res) => {
  try {
    const { id } = req.params;
    const submittedBy = req.user?.id || 'system';

    await ProcurementTemplateService.submitForApproval(id, submittedBy);

    res.json({
      success: true,
      message: 'Template submitted for approval'
    });
  } catch (error) {
    console.error('Error submitting template for approval:', error);
    res.status(500).json({
      error: 'Failed to submit template for approval',
      details: error.message
    });
  }
});

/**
 * POST /api/procurement-templates/:id/approve
 * Approve or reject a template
 */
router.post('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { action, comments } = req.body;
    const approvedBy = req.user?.id || 'system';

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        error: 'Invalid action. Must be "approve" or "reject"'
      });
    }

    await ProcurementTemplateService.approveTemplate(id, action, approvedBy, comments);

    res.json({
      success: true,
      message: `Template ${action}d successfully`
    });
  } catch (error) {
    console.error(`Error ${req.body.action}ing template:`, error);
    res.status(500).json({
      error: `Failed to ${req.body.action} template`,
      details: error.message
    });
  }
});

// =============================================
// DATA SHEETS AND SPECIFICATIONS
// =============================================

/**
 * POST /api/procurement-templates/data-sheets
 * Create a data sheet specification
 */
router.post('/data-sheets', async (req, res) => {
  try {
    const specData = {
      ...req.body,
      createdBy: req.user?.id || 'system'
    };

    const specification = await ProcurementTemplateService.createDataSheetSpecification(specData);

    res.status(201).json({
      success: true,
      data: specification
    });
  } catch (error) {
    console.error('Error creating data sheet specification:', error);
    res.status(500).json({
      error: 'Failed to create data sheet specification',
      details: error.message
    });
  }
});

/**
 * GET /api/procurement-templates/data-sheets/:procurementCode
 * Get data sheet specifications for a procurement code
 */
router.get('/data-sheets/:procurementCode', async (req, res) => {
  try {
    const { procurementCode } = req.params;

    const specifications = await ProcurementTemplateService.getDataSheetSpecifications(procurementCode);

    res.json({
      success: true,
      data: specifications
    });
  } catch (error) {
    console.error('Error getting data sheet specifications:', error);
    res.status(500).json({
      error: 'Failed to get data sheet specifications',
      details: error.message
    });
  }
});

// =============================================
// CATEGORY HIERARCHY
// =============================================

/**
 * GET /api/procurement-templates/categories/hierarchy
 * Get complete category hierarchy
 */
router.get('/categories/hierarchy', async (req, res) => {
  try {
    const hierarchy = await ProcurementTemplateService.getCategoryHierarchy();

    res.json({
      success: true,
      data: hierarchy
    });
  } catch (error) {
    console.error('Error getting category hierarchy:', error);
    res.status(500).json({
      error: 'Failed to get category hierarchy',
      details: error.message
    });
  }
});

/**
 * POST /api/procurement-templates/categories/validate
 * Validate a procurement code
 */
router.post('/categories/validate', async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        error: 'Missing required field: code'
      });
    }

    const isValid = await ProcurementTemplateService.validateProcurementCode(code);

    res.json({
      success: true,
      data: {
        code,
        isValid
      }
    });
  } catch (error) {
    console.error('Error validating procurement code:', error);
    res.status(500).json({
      error: 'Failed to validate procurement code',
      details: error.message
    });
  }
});

/**
 * GET /api/procurement-templates/categories/:code/path
 * Get full category path for a code
 */
router.get('/categories/:code/path', async (req, res) => {
  try {
    const { code } = req.params;

    const path = await ProcurementTemplateService.getCategoryPath(code);

    res.json({
      success: true,
      data: {
        code,
        path
      }
    });
  } catch (error) {
    console.error('Error getting category path:', error);
    res.status(500).json({
      error: 'Failed to get category path',
      details: error.message
    });
  }
});

// =============================================
// SCOPE OF WORK GENERATION
// =============================================

/**
 * POST /api/procurement-templates/:id/generate-sow
 * Generate scope of work from template
 */
router.post('/:id/generate-sow', async (req, res) => {
  try {
    const { id } = req.params;
    const sowData = req.body;
    const userId = req.user?.id || 'system';

    const sow = await ProcurementTemplateService.generateScopeOfWork(id, sowData, userId);

    res.status(201).json({
      success: true,
      data: sow,
      message: 'Scope of work generated successfully with linked data sheets'
    });
  } catch (error) {
    console.error('Error generating scope of work:', error);
    res.status(500).json({
      error: 'Failed to generate scope of work',
      details: error.message
    });
  }
});

// =============================================
// ANALYTICS AND REPORTING
// =============================================

/**
 * GET /api/procurement-templates/analytics/usage
 * Get template usage analytics
 */
router.get('/analytics/usage', async (req, res) => {
  try {
    const { organizationId, startDate, endDate, groupBy = 'template' } = req.query;

    let query = supabase
      .from('template_usage_tracking')
      .select(`
        template_id,
        action_type,
        procurement_code,
        department_code,
        created_at,
        templates:procurement_templates(
          template_name,
          template_type,
          level1_code,
          level2_code,
          level3_code
        )
      `);

    if (organizationId) {
      query = query.eq('department_code', organizationId);
    }

    if (startDate) {
      query = query.gte('timestamp', startDate);
    }

    if (endDate) {
      query = query.lte('timestamp', endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Group data by requested field
    const analytics = {};
    data.forEach(record => {
      const key = groupBy === 'template' ? record.template_id :
                  groupBy === 'action' ? record.action_type :
                  groupBy === 'category' ? record.templates?.level1_code : 'other';

      if (!analytics[key]) {
        analytics[key] = {
          count: 0,
          actions: {},
          template_name: record.templates?.template_name
        };
      }

      analytics[key].count++;
      analytics[key].actions[record.action_type] = (analytics[key].actions[record.action_type] || 0) + 1;
    });

    res.json({
      success: true,
      data: analytics,
      groupBy,
      totalRecords: data.length
    });
  } catch (error) {
    console.error('Error getting usage analytics:', error);
    res.status(500).json({
      error: 'Failed to get usage analytics',
      details: error.message
    });
  }
});

/**
 * GET /api/procurement-templates/analytics/popular
 * Get most popular templates by usage
 */
router.get('/analytics/popular', async (req, res) => {
  try {
    const { limit = 10, organizationId } = req.query;

    let query = supabase
      .from('template_usage_tracking')
      .select(`
        template_id,
        count,
        templates:procurement_templates(
          template_name,
          template_type,
          level1_code,
          level2_code,
          level3_code,
          approval_status
        )
      `)
      .eq('action_type', 'used');

    if (organizationId) {
      query = query.eq('department_code', organizationId);
    }

    const { data, error } = await query.limit(parseInt(limit));

    if (error) throw error;

    res.json({
      success: true,
      data: data.sort((a, b) => b.count - a.count)
    });
  } catch (error) {
    console.error('Error getting popular templates:', error);
    res.status(500).json({
      error: 'Failed to get popular templates',
      details: error.message
    });
  }
});

module.exports = router;
