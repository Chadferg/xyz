/**
 * Form Template Service
 * Handles storage and retrieval of form templates and their HTML
 */

class FormTemplateService {
  constructor() {
    this.supabase = null;
  }

  /**
   * Initialize service with Supabase client
   * @param {Object} supabaseClient - Supabase client instance
   */
  async initialize(supabaseClient) {
    this.supabase = supabaseClient;
    console.log('FormTemplateService initialized');
  }

  /**
   * Save a generated form template
   * @param {Object} templateData - Form template data
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Saved template data
   */
  async saveFormTemplate(templateData, userId) {
    if (!this.supabase) {
      throw new Error('FormTemplateService not initialized with Supabase client');
    }

    try {
      console.log('Saving form template:', templateData.title);

      const formRecord = {
        name: templateData.title,
        description: templateData.description || 'Generated from PDF',
        form_type: templateData.formType || 'approval',
        status: 'draft',
        created_by: userId,
        fields_count: templateData.fields?.length || 0,
        is_active: true,
        template_data: {
          fields: templateData.fields,
          html: templateData.html,
          generated_from_pdf: true,
          pdf_filename: templateData.pdfFilename,
          processed_at: new Date().toISOString()
        }
      };

      const { data, error } = await this.supabase
        .from('form_templates')
        .insert([formRecord])
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to save form template: ${error.message}`);
      }

      console.log('Form template saved successfully:', data.id);
      return data;
    } catch (error) {
      console.error('Error saving form template:', error);
      throw error;
    }
  }

  /**
   * Retrieve form template with HTML
   * @param {string} templateId - Template ID
   * @returns {Promise<Object>} Template with HTML
   */
  async getFormTemplate(templateId) {
    if (!this.supabase) {
      throw new Error('FormTemplateService not initialized');
    }

    try {
      const { data, error } = await this.supabase
        .from('form_templates')
        .select('*')
        .eq('id', templateId)
        .single();

      if (error) {
        throw new Error(`Failed to retrieve form template: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Error retrieving form template:', error);
      throw error;
    }
  }

  /**
   * List all form templates for user
   * @param {string} userId - User ID
   * @param {Object} filters - Optional filters
   * @returns {Promise<Array>} Array of templates
   */
  async listFormTemplates(userId, filters = {}) {
    if (!this.supabase) {
      throw new Error('FormTemplateService not initialized');
    }

    try {
      let query = this.supabase
        .from('form_templates')
        .select('*')
        .eq('created_by', userId)
        .order('created_at', { ascending: false });

      // Apply filters
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.form_type) {
        query = query.eq('form_type', filters.form_type);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(`Failed to list form templates: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Error listing form templates:', error);
      throw error;
    }
  }

  /**
   * Update form template
   * @param {string} templateId - Template ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object>} Updated template
   */
  async updateFormTemplate(templateId, updates) {
    if (!this.supabase) {
      throw new Error('FormTemplateService not initialized');
    }

    try {
      const { data, error } = await this.supabase
        .from('form_templates')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', templateId)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update form template: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Error updating form template:', error);
      throw error;
    }
  }

  /**
   * Delete form template
   * @param {string} templateId - Template ID
   * @returns {Promise<boolean>} Success status
   */
  async deleteFormTemplate(templateId) {
    if (!this.supabase) {
      throw new Error('FormTemplateService not initialized');
    }

    try {
      const { error } = await this.supabase
        .from('form_templates')
        .delete()
        .eq('id', templateId);

      if (error) {
        throw new Error(`Failed to delete form template: ${error.message}`);
      }

      return true;
    } catch (error) {
      console.error('Error deleting form template:', error);
      throw error;
    }
  }

  /**
   * Publish form template (make it live)
   * @param {string} templateId - Template ID
   * @returns {Promise<Object>} Published template
   */
  async publishFormTemplate(templateId) {
    return this.updateFormTemplate(templateId, {
      status: 'published',
      published_at: new Date().toISOString()
    });
  }

  /**
   * Archive form template
   * @param {string} templateId - Template ID
   * @returns {Promise<Object>} Archived template
   */
  async archiveFormTemplate(templateId) {
    return this.updateFormTemplate(templateId, {
      status: 'archived'
    });
  }
}

module.exports = FormTemplateService;
