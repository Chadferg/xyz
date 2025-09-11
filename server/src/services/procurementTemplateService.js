// Procurement Template Service
// Integrates with document control system for template management

const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

class ProcurementTemplateService {

  // =============================================
  // TEMPLATE CRUD OPERATIONS
  // =============================================

  /**
   * Create a new procurement template
   * @param {Object} templateData - Template creation data
   * @returns {Object} Created template
   */
  async createTemplate(templateData) {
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
        content,
        createdBy
      } = templateData;

      // First create document in document control system
      const { data: docData, error: docError } = await supabase
        .from('a_00900_doccontrol_documents')
        .insert({
          title: name,
          description: description,
          document_type: 'procurement_template',
          status: 'draft',
          created_by: createdBy,
          organization_id: organizationId
        })
        .select()
        .single();

      if (docError) throw docError;

      // Then create template record
      const { data, error } = await supabase
        .from('procurement_templates')
        .insert({
          document_id: docData.id,
          organization_id: organizationId,
          template_name: name,
          template_description: description,
          template_type: type,
          template_category: category,
          level1_code: level1Code,
          level2_code: level2Code,
          level3_code: level3Code,
          template_content: content,
          created_by: createdBy
        })
        .select(`
          *,
          procurement_categories!inner(level1_name, level2_name, level3_name)
        `)
        .single();

      if (error) throw error;

      // Track template creation
      await this.trackUsage(createdBy, data.id, 'created', organizationId);

      return data;
    } catch (error) {
      console.error('Error creating template:', error);
      throw error;
    }
  }

  /**
   * Get templates with filtering and pagination
   * @param {Object} filters - Filter criteria
   * @param {Object} pagination - Pagination options
   * @returns {Object} Paginated template results
   */
  async getTemplates(filters = {}, pagination = {}) {
    try {
      let query = supabase
        .from('procurement_templates')
        .select(`
          *,
          procurement_categories!inner(
            level1_name,
            level2_name,
            level3_name,
            level1_name_fr,
            level2_name_fr,
            level3_name_fr
          ),
          created_by_user:user_management(user_id, email, full_name),
          approved_by_user:user_management!approved_by(user_id, email, full_name)
        `);

      // Apply filters
      if (filters.organizationId) {
        query = query.eq('organization_id', filters.organizationId);
      }

      if (filters.type) {
        query = query.eq('template_type', filters.type);
      }

      if (filters.category) {
        query = query.eq('template_category', filters.category);
      }

      if (filters.level1Code) {
        query = query.eq('level1_code', filters.level1Code);
      }

      if (filters.level2Code) {
        query = query.eq('level2_code', filters.level2Code);
      }

      if (filters.level3Code) {
        query = query.eq('level3_code', filters.level3Code);
      }

      if (filters.approvalStatus) {
        query = query.eq('approval_status', filters.approvalStatus);
      }

      if (filters.searchTerm) {
        query = query.or(`template_name.ilike.%${filters.searchTerm}%,template_description.ilike.%${filters.searchTerm}%`);
      }

      // Apply sorting
      const sortBy = filters.sortBy || 'created_at';
      const sortOrder = filters.sortOrder || 'desc';
      query = query.order(sortBy, { ascending: sortOrder === 'asc' });

      // Apply pagination
      const page = pagination.page || 1;
      const limit = pagination.limit || 20;
      const offset = (page - 1) * limit;

      query = query.range(offset, offset + limit - 1);

      const { data, error, count } = await query;

      if (error) throw error;

      return {
        data,
        pagination: {
          page,
          limit,
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      console.error('Error getting templates:', error);
      throw error;
    }
  }

  /**
   * Update template content and metadata
   * @param {string} templateId - Template ID
   * @param {Object} updates - Update data
   * @param {string} updatedBy - User making the update
   * @returns {Object} Updated template
   */
  async updateTemplate(templateId, updates, updatedBy) {
    try {
      const updateData = {
        ...updates,
        updated_by: updatedBy,
        updated_at: new Date().toISOString()
      };

      // Update both template and document records
      const { data, error } = await supabase
        .from('procurement_templates')
        .update(updateData)
        .eq('id', templateId)
        .select(`
          *,
          procurement_categories!inner(level1_name, level2_name, level3_name)
        `)
        .single();

      if (error) throw error;

      // Also update the linked document
      if (updates.template_name || updates.template_description) {
        await supabase
          .from('a_00900_doccontrol_documents')
          .update({
            title: updates.template_name || data.template_name,
            description: updates.template_description || data.template_description,
            updated_by: updatedBy,
            updated_at: new Date().toISOString()
          })
          .eq('id', data.document_id);
      }

      // Track template update
      await this.trackUsage(updatedBy, templateId, 'updated', data.organization_id);

      return data;
    } catch (error) {
      console.error('Error updating template:', error);
      throw error;
    }
  }

  /**
   * Delete template (soft delete through approval status)
   * @param {string} templateId - Template ID
   * @param {string} deletedBy - User deleting the template
   */
  async deleteTemplate(templateId, deletedBy) {
    try {
      const { error } = await supabase
        .from('procurement_templates')
        .update({
          approval_status: 'archived',
          updated_by: deletedBy,
          updated_at: new Date().toISOString()
        })
        .eq('id', templateId);

      if (error) throw error;

      // Track template deletion
      await this.trackUsage(deletedBy, templateId, 'deleted');
    } catch (error) {
      console.error('Error deleting template:', error);
      throw error;
    }
  }

  // =============================================
  // TEMPLATE RELATIONSHIPS AND DEPENDENCIES
  // =============================================

  /**
   * Link data sheets and specifications to templates
   * @param {string} templateId - Template ID
   * @param {string} relatedDocumentId - Related document ID
   * @param {Object} relationshipData - Relationship metadata
   */
  async linkRelatedDocument(templateId, relatedDocumentId, relationshipData) {
    try {
      const { error } = await supabase
        .from('scope_of_work_relationships')
        .insert({
          scope_of_work_id: templateId, // Using template as SOW for relationship
          related_document_id: relatedDocumentId,
          relationship_type: relationshipData.type,
          procurement_code: relationshipData.procurementCode,
          description: relationshipData.description,
          created_by: relationshipData.createdBy
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error linking related document:', error);
      throw error;
    }
  }

  /**
   * Get related documents for a template
   * @param {string} templateId - Template ID
   * @returns {Array} Related documents
   */
  async getRelatedDocuments(templateId) {
    try {
      const { data, error } = await supabase
        .from('scope_of_work_relationships')
        .select(`
          *,
          related_template:procurement_templates!related_document_id(
            id,
            template_name,
            template_type,
            level3_code
          )
        `)
        .eq('scope_of_work_id', templateId)
        .eq('is_active', true);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting related documents:', error);
      throw error;
    }
  }

  // =============================================
  // TEMPLATE VERSIONING AND APPROVAL
  // =============================================

  /**
   * Submit template for approval
   * @param {string} templateId - Template ID
   * @param {string} submittedBy - User submitting for approval
   */
  async submitForApproval(templateId, submittedBy) {
    try {
      const { error } = await supabase
        .from('procurement_templates')
        .update({
          approval_status: 'pending',
          updated_by: submittedBy,
          updated_at: new Date().toISOString()
        })
        .eq('id', templateId);

      if (error) throw error;
    } catch (error) {
      console.error('Error submitting for approval:', error);
      throw error;
    }
  }

  /**
   * Approve or reject template
   * @param {string} templateId - Template ID
   * @param {string} action - 'approve' or 'reject'
   * @param {string} approvedBy - User performing approval
   * @param {string} comments - Optional approval comments
   */
  async approveTemplate(templateId, action, approvedBy, comments = null) {
    try {
      const status = action === 'approve' ? 'approved' : 'rejected';

      const { error } = await supabase
        .from('procurement_templates')
        .update({
          approval_status: status,
          approved_by: approvedBy,
          approved_at: new Date().toISOString(),
          updated_by: approvedBy,
          updated_at: new Date().toISOString()
        })
        .eq('id', templateId);

      if (error) throw error;

      // Track approval action
      await this.trackUsage(approvedBy, templateId, `${action}d`);
    } catch (error) {
      console.error(`Error ${action}ing template:`, error);
      throw error;
    }
  }

  // =============================================
  // DATA SHEETS AND SPECIFICATIONS
  // =============================================

  /**
   * Create data sheet specification
   * @param {Object} specData - Specification data
   * @returns {Object} Created specification
   */
  async createDataSheetSpecification(specData) {
    try {
      const { data, error } = await supabase
        .from('data_sheet_specifications')
        .insert({
          template_id: specData.templateId,
          spec_type: specData.type,
          spec_code: specData.code,
          spec_name: specData.name,
          specifications: specData.specifications,
          compliance_standards: specData.complianceStandards,
          safety_requirements: specData.safetyRequirements,
          supplier_name: specData.supplierName,
          manufacturer: specData.manufacturer,
          model_number: specData.modelNumber,
          serial_number: specData.serialNumber,
          issue_date: specData.issueDate,
          expiry_date: specData.expiryDate,
          revision_number: specData.revisionNumber,
          created_by: specData.createdBy
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating data sheet specification:', error);
      throw error;
    }
  }

  /**
   * Get data sheet specifications for a procurement code
   * @param {string} procurementCode - Procurement code
   * @returns {Array} Specifications
   */
  async getDataSheetSpecifications(procurementCode) {
    try {
      const { data, error } = await supabase
        .from('data_sheet_specifications')
        .select(`
          *,
          template:procurement_templates(
            template_name,
            level1_code,
            level2_code,
            level3_code
          )
        `)
        .eq('procurement_code', procurementCode)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting data sheet specifications:', error);
      throw error;
    }
  }

  // =============================================
  // TEMPLATE USAGE TRACKING
  // =============================================

  /**
   * Track template usage for analytics
   * @param {string} userId - User ID
   * @param {string} templateId - Template ID
   * @param {string} action - Action performed
   * @param {string} procurementCode - Optional procurement code
   * @param {string} organizationId - Organization ID
   */
  async trackUsage(userId, templateId, action, organizationId = null, procurementCode = null) {
    try {
      const { error } = await supabase
        .from('template_usage_tracking')
        .insert({
          user_id: userId,
          template_id: templateId,
          action_type: action,
          procurement_code: procurementCode,
          department_code: organizationId,
          session_id: this.generateSessionId(),
          user_agent: this.getUserAgent(),
          ip_address: this.getClientIP()
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error tracking template usage:', error);
      // Don't throw error for tracking failures as they shouldn't break main functionality
    }
  }

  // =============================================
  // CATEGORY HIERARCHY MANAGEMENT
  // =============================================

  /**
   * Get procurement category hierarchy
   * @returns {Array} Category hierarchy
   */
  async getCategoryHierarchy() {
    try {
      const { data, error } = await supabase
        .rpc('get_category_hierarchy');

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting category hierarchy:', error);
      throw error;
    }
  }

  /**
   * Validate procurement code
   * @param {string} code - Procurement code to validate
   * @returns {boolean} Is valid
   */
  async validateProcurementCode(code) {
    try {
      const { data, error } = await supabase
        .rpc('validate_procurement_code', { code });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error validating procurement code:', error);
      return false;
    }
  }

  /**
   * Get category path for a code
   * @param {string} categoryCode - Category code
   * @returns {string} Full category path
   */
  async getCategoryPath(categoryCode) {
    try {
      const { data, error } = await supabase
        .rpc('get_category_path', { category_code: categoryCode });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting category path:', error);
      throw error;
    }
  }

  // =============================================
  // SCOPE OF WORK INTEGRATION
  // =============================================

  /**
   * Generate scope of work from template with data sheets
   * @param {string} templateId - Template ID
   * @param {Object} sowData - SOW specific data
   * @param {string} userId - User generating SOW
   * @returns {Object} Generated SOW with linked documents
   */
  async generateScopeOfWork(templateId, sowData, userId) {
    try {
      // Get template with content
      const { data: template, error: templateError } = await supabase
        .from('procurement_templates')
        .select(`
          *,
          procurement_categories!inner(
            level1_name, level2_name, level3_name,
            level1_name_fr, level2_name_fr, level3_name_fr
          )
        `)
        .eq('id', templateId)
        .single();

      if (templateError) throw templateError;

      // Get related data sheets
      const relatedDocuments = await this.getRelatedDocuments(templateId);

      // Enhance content with data sheets
      let enhancedContent = template.template_content;

      if (relatedDocuments.length > 0) {
        enhancedContent = this.enhanceWithDataSheets(enhancedContent, relatedDocuments);
      }

      // Create scope of work record
      const sowRecord = {
        title: sowData.title || `${template.template_name} - ${new Date().toISOString().split('T')[0]}`,
        project_id: sowData.projectId,
        country_code: sowData.countryCode || 'ZA',
        description: enhancedContent,
        assigned_to: sowData.assignedTo,
        created_by: userId,
        status: 'draft'
      };

      const { data: sow, error: sowError } = await supabase
        .from('scope_of_work')
        .insert(sowRecord)
        .select()
        .single();

      if (sowError) throw sowError;

      // Link data sheets to the SOW
      for (const rel of relatedDocuments) {
        await this.linkRelatedDocument(sow.id, rel.related_document_id, {
          type: rel.relationship_type,
          procurementCode: rel.procurement_code,
          description: rel.description,
          createdBy: userId
        });
      }

      // Track SOW generation
      await this.trackUsage(userId, templateId, 'generated_sow', sowData.organizationId, template.level3_code);

      return {
        ...sow,
        enhanced_content: enhancedContent,
        linked_documents: relatedDocuments
      };
    } catch (error) {
      console.error('Error generating scope of work:', error);
      throw error;
    }
  }

  // =============================================
  // UTILITY METHODS
  // =============================================

  /**
   * Enhance template content with data sheets
   * @param {Object} content - Template content
   * @param {Array} dataSheets - Related data sheets
   * @returns {Object} Enhanced content
   */
  enhanceWithDataSheets(content, dataSheets) {
    // Implementation for content enhancement with data sheets
    // This would merge template content with data sheet specifications
    return content;
  }

  /**
   * Generate session ID for tracking
   * @returns {string} Session ID
   */
  generateSessionId() {
    return `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get user agent (would typically come from request)
   * @returns {string} User agent string
   */
  getUserAgent() {
    // In a real implementation, this would come from the request headers
    return 'Procurement Template Service';
  }

  /**
   * Get client IP (would typically come from request)
   * @returns {string} Client IP
   */
  getClientIP() {
    // In a real implementation, this would come from the request
    return '127.0.0.1';
  }
}

module.exports = new ProcurementTemplateService();
