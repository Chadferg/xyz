// Procurement Service - Centralized template and procurement management
// Integrates with template management system and SOW creation workflow

class ProcurementService {
  constructor() {
    this.baseUrl = '/api/procurement-templates';
    this.templates = [];
    this.categories = [];
    this.isLoaded = false;
  }

  // =============================================
  // API METHODS
  // =============================================

  async getTemplates(filters = {}, pagination = {}) {
    try {
      const params = new URLSearchParams();

      // Add filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach(val => params.append(key, val));
          } else {
            params.append(key, value);
          }
        }
      });

      // Add pagination
      Object.entries(pagination).forEach(([key, value]) => {
        params.append(key, value);
      });

      const response = await fetch(`${this.baseUrl}?${params}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch templates');
      }

      this.templates = data.data || [];
      return {
        success: true,
        data: this.templates,
        pagination: data.pagination || { total: this.templates.length }
      };
    } catch (error) {
      console.error('ProcurementService.getTemplates error:', error);
      return {
        success: false,
        error: error.message,
        data: []
      };
    }
  }

  async getApprovedTemplates() {
    return this.getTemplates({ approvalStatus: 'approved', type: 'scope_of_work' });
  }

  async getCategoryHierarchy() {
    try {
      const response = await fetch(`${this.baseUrl}/categories/hierarchy`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch category hierarchy');
      }

      this.categories = data.data || [];
      return {
        success: true,
        data: this.categories
      };
    } catch (error) {
      console.error('ProcurementService.getCategoryHierarchy error:', error);
      return {
        success: false,
        error: error.message,
        data: []
      };
    }
  }

  async createTemplate(templateData) {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templateData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create template');
      }

      return {
        success: true,
        data: data,
        message: 'Template created successfully'
      };
    } catch (error) {
      console.error('ProcurementService.createTemplate error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async updateTemplate(templateId, templateData) {
    try {
      const response = await fetch(`${this.baseUrl}/${templateId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templateData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update template');
      }

      return {
        success: true,
        data: data,
        message: 'Template updated successfully'
      };
    } catch (error) {
      console.error('ProcurementService.updateTemplate error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async deleteTemplate(templateId) {
    try {
      const response = await fetch(`${this.baseUrl}/${templateId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete template');
      }

      return {
        success: true,
        message: 'Template deleted successfully'
      };
    } catch (error) {
      console.error('ProcurementService.deleteTemplate error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // =============================================
  // TEMPLATE MANAGEMENT METHODS
  // =============================================

  async loadApprovedSOWTemplates() {
    const result = await this.getApprovedTemplates();
    if (result.success) {
      this.templates = result.data.filter(template =>
        template.template_type === 'scope_of_work' ||
        template.type === 'scope_of_work'
      );
    }
    return result;
  }

  getTemplatesByCategory(categoryCode) {
    return this.templates.filter(template =>
      template.category_code === categoryCode ||
      template.level3_code === categoryCode
    );
  }

  getTemplateById(templateId) {
    return this.templates.find(template => template.id === templateId);
  }

  // =============================================
  // CATEGORY MANAGEMENT METHODS
  // =============================================

  getCategoryOptions(level = 1) {
    if (!this.categories || this.categories.length === 0) {
      return [];
    }

    if (level === 1) {
      return this.categories.map(cat => ({
        value: cat.level1_code || cat.level1Code,
        label: `${cat.level1_code || cat.level1Code} - ${cat.level1_name || cat.level1Name || cat.level1_name || cat.level1Name}`
      })).filter((item, index, self) => self.findIndex(t => t.value === item.value) === index); // Remove duplicates
    }

    if (level === 2) {
      return this.categories.flatMap(cat =>
        (cat.level2 || []).map(sub => ({
          value: sub.level2_code || sub.code,
          label: `${sub.level2_code || sub.code} - ${sub.level2_name || sub.name}`
        }))
      ).filter((item, index, self) => self.findIndex(t => t.value === item.value) === index);
    }

    if (level === 3) {
      return this.categories.flatMap(cat =>
        (cat.level2 || []).flatMap(sub =>
          (sub.level3 || []).map(third => ({
            value: third.level3_code || third.code,
            label: `${third.level3_code || third.code} - ${third.level3_name || third.name}`
          }))
        )
      ).filter((item, index, self) => self.findIndex(t => t.value === item.value) === index);
    }

    return [];
  }

  getCategoryHierarchy() {
    return this.categories;
  }

  // =============================================
  // UTILITY METHODS
  // =============================================

  normalizeTemplateData(templateData) {
    return {
      id: templateData.id || templateData.template_id,
      template_name: templateData.template_name || templateData.name,
      template_description: templateData.template_description || templateData.description,
      template_content: templateData.template_content || templateData.content,
      template_type: templateData.template_type || templateData.type,
      category: templateData.category || templateData.category_code,
      level1_code: templateData.level1_code || templateData.level1Code,
      level2_code: templateData.level2_code || templateData.level2Code,
      level3_code: templateData.level3_code || templateData.level3Code,
      version: templateData.version || 1,
      approval_status: templateData.approval_status || templateData.status || 'draft',
      updated_at: templateData.updated_at || new Date().toISOString(),
      created_at: templateData.created_at || new Date().toISOString(),
      features: templateData.features || [],
      last_updated: templateData.last_updated || templateData.lastUpdated
    };
  }

  // =============================================
  // OFFLINE FALLBACK METHODS
  // =============================================

  getFallbackTemplates() {
    return [
      {
        id: 'sow-fallback-1',
        template_name: 'Professional Services Scope of Work',
        template_description: 'Comprehensive template for professional services procurement with detailed specifications',
        template_type: 'scope_of_work',
        category: 'SERVICES',
        version: 1,
        approval_status: 'approved',
        features: ['Project scoping', 'Technical requirements', 'Quality standards', 'HSE compliance'],
        last_updated: '2025-09-15'
      },
      {
        id: 'sow-fallback-2',
        template_name: 'Construction & Engineering Services',
        template_description: 'Specialized template for construction and engineering services with safety requirements',
        template_type: 'scope_of_work',
        category: 'SERVICES',
        version: 1,
        approval_status: 'approved',
        features: ['Construction methodology', 'Safety protocols', 'Quality assurance', 'Risk management'],
        last_updated: '2025-09-15'
      },
      {
        id: 'sow-fallback-3',
        template_name: 'Consulting & Advisory Services',
        template_description: 'Template for consulting and advisory services with deliverable specifications',
        template_type: 'scope_of_work',
        category: 'SERVICES',
        version: 1,
        approval_status: 'approved',
        features: ['Expertise requirements', 'Deliverable specifications', 'Reporting standards', 'Intellectual property'],
        last_updated: '2025-09-15'
      }
    ];
  }

  // =============================================
  // INITIALIZATION
  // =============================================

  async initialize() {
    try {
      await this.loadApprovedSOWTemplates();
      await this.getCategoryHierarchy();
      this.isLoaded = true;
      return { success: true };
    } catch (error) {
      console.error('ProcurementService.initialize error:', error);
      this.templates = this.getFallbackTemplates();
      this.isLoaded = true;
      return { success: false, error: error.message, fallback: true };
    }
  }

  isInitialized() {
    return this.isLoaded;
  }

  getStatus() {
    return {
      initialized: this.isLoaded,
      templateCount: this.templates.length,
      categoryCount: this.categories.length,
      lastSync: new Date().toISOString()
    };
  }

  // =============================================
  // SEARCH AND FILTERING
  // =============================================

  searchTemplates(query, filters = {}) {
    const searchTerm = query.toLowerCase();
    let results = this.templates;

    // Apply text search
    if (query) {
      results = results.filter(template =>
        template.template_name?.toLowerCase().includes(searchTerm) ||
        template.template_description?.toLowerCase().includes(searchTerm) ||
        template.category?.toLowerCase().includes(searchTerm) ||
        template.features?.some(feature => feature.toLowerCase().includes(searchTerm))
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        results = results.filter(template => template[key] === value);
      }
    });

    return results;
  }
}

// Export singleton instance
export default new ProcurementService();
