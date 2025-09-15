// Procurement Template Service
// Handles master → project template relationships and SOW-driven auto-population

import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

class ProcurementTemplateService {
  constructor() {
    this.supabaseClient = null;
    this.templates = new Map();
    this.initialized = false;
  }

  // Initialize service
  async initialize() {
    if (this.initialized) return;

    try {
      this.supabaseClient = await supabaseClientModule.getSupabase();
      this.initialized = true;
      console.log('[ProcurementTemplateService] Initialized successfully');
    } catch (error) {
      console.error('[ProcurementTemplateService] Initialization failed:', error);
      throw error;
    }
  }

  // Ensure service is initialized
  async ensureInitialized() {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  // Get approved master templates
  async getApprovedMasterTemplates() {
    await this.ensureInitialized();

    try {
      const { data, error } = await this.supabaseClient
        .from('master_templates')
        .select('*')
        .eq('status', 'approved')
        .eq('is_active', true);

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('[ProcurementTemplateService] Error fetching master templates:', error);
      return [];
    }
  }

  // Create project templates for new project
  async createProjectTemplates(projectId) {
    await this.ensureInitialized();

    try {
      console.log(`[ProcurementTemplateService] Creating project templates for project ${projectId}`);

      // Get approved master templates
      const masterTemplates = await this.getApprovedMasterTemplates();

      if (masterTemplates.length === 0) {
        console.log('[ProcurementTemplateService] No approved master templates found');
        return [];
      }

      // Create project-specific copies
      const projectTemplates = [];
      for (const master of masterTemplates) {
        const projectTemplate = {
          project_id: projectId,
          master_template_id: master.id,
          template_name: `${master.template_name} - Project ${projectId}`,
          template_type: master.template_type,
          category: master.procurement_category,
          status: 'created',
          content: master.content,
          tags: master.tags || [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        const { data, error } = await this.supabaseClient
          .from('project_templates')
          .insert([projectTemplate])
          .select()
          .single();

        if (error) {
          console.error(`[ProcurementTemplateService] Error creating project template for ${master.template_name}:`, error);
          continue;
        }

        projectTemplates.push(data);
      }

      console.log(`[ProcurementTemplateService] Created ${projectTemplates.length} project templates`);
      return projectTemplates;
    } catch (error) {
      console.error('[ProcurementTemplateService] Error creating project templates:', error);
      return [];
    }
  }

  // Get project templates
  async getProjectTemplates(projectId) {
    await this.ensureInitialized();

    try {
      const { data, error } = await this.supabaseClient
        .from('project_templates')
        .select('*')
        .eq('project_id', projectId)
        .neq('status', 'cancelled');

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('[ProcurementTemplateService] Error fetching project templates:', error);
      return [];
    }
  }

  // Handle SOW acceptance and auto-population
  async handleSOWAcceptance(sowData) {
    await this.ensureInitialized();

    try {
      console.log('[ProcurementTemplateService] Processing SOW acceptance:', sowData.id);

      // Get project templates
      const projectTemplates = await this.getProjectTemplates(sowData.project_id);

      if (projectTemplates.length === 0) {
        console.log('[ProcurementTemplateService] No project templates found, creating them now');
        const createdTemplates = await this.createProjectTemplates(sowData.project_id);

        if (createdTemplates.length === 0) {
          console.log('[ProcurementTemplateService] Failed to create or retrieve project templates');
          return { populated: 0, errors: 1, message: 'No project templates available' };
        }
      }

      // Detect required document types
      const requiredDocs = this.detectRequiredDocuments(sowData);

      if (requiredDocs.length === 0) {
        console.log('[ProcurementTemplateService] No document types detected as required');
        return { populated: 0, errors: 0, message: 'No documents required based on SOW content' };
      }

      console.log('[ProcurementTemplateService] Required document types:', requiredDocs);

      // Filter relevant project templates
      const relevantTemplates = projectTemplates.filter(template =>
        requiredDocs.includes(template.template_type)
      );

      console.log(`[ProcurementTemplateService] Found ${relevantTemplates.length} relevant templates to populate`);

      // Auto-populate templates
      const results = {
        populated: 0,
        errors: 0,
        details: []
      };

      for (const template of relevantTemplates) {
        try {
          const populated = await this.populateTemplate(template, sowData);
          results.populated++;
          results.details.push({
            template_type: template.template_type,
            template_name: template.template_name,
            status: 'populated',
            populated_at: new Date().toISOString()
          });
        } catch (error) {
          console.error(`[ProcurementTemplateService] Error populating template ${template.id}:`, error);
          results.errors++;
          results.details.push({
            template_type: template.template_type,
            template_name: template.template_name,
            status: 'error',
            error: error.message
          });
        }
      }

      console.log('[ProcurementTemplateService] Auto-population complete:', results);
      return results;
    } catch (error) {
      console.error('[ProcurementTemplateService] Error handling SOW acceptance:', error);
      return { populated: 0, errors: 1, message: error.message };
    }
  }

  // Detect required document types from SOW content
  detectRequiredDocuments(sowData) {
    const requiredTypes = [];

    const content = JSON.stringify(sowData.content || {}).toLowerCase();
    const category = (sowData.category || '').toLowerCase();

    // Category-based detection
    if (category.startsWith('c')) {
      // Industrial supplies - typically purchase order
      requiredTypes.push('purchase_order');
    }

    if (category.startsWith('b')) {
      // Industrial equipment - purchase order + possible work order/installation
      requiredTypes.push('purchase_order');
      if (content.includes('installation') || content.includes('commissioning')) {
        requiredTypes.push('work_order');
      }
    }

    if (['j', 'k', 'l', 'm'].includes(category.charAt(0))) {
      // Services - service order
      requiredTypes.push('service_order');
    }

    // Content-based detection
    if (content.includes('construction') || content.includes('maintenance') ||
        content.includes('installation') || content.includes('repair')) {
      requiredTypes.push('work_order');
    }

    if (content.includes('consulting') || content.includes('engineering design') ||
        content.includes('technical support') || content.includes('training')) {
      requiredTypes.push('service_order');
    }

    // Equipment-specific detection (C06 = Lubricants)
    if (category === 'c06' || content.includes('lubricant')) {
      requiredTypes.push('purchase_order');
      if (content.includes('delivery') || content.includes('logistics')) {
        requiredTypes.push('service_order');
      }
    }

    // Safety requirements trigger work orders
    if (content.includes('safety requirements') || content.includes('permits') ||
        content.includes('environmental compliance')) {
      requiredTypes.push('work_order');
    }

    // Technical specifications imply purchase orders
    if (content.includes('technical specifications') || content.includes('quality standards')) {
      requiredTypes.push('purchase_order');
    }

    // Remove duplicates
    return [...new Set(requiredTypes)];
  }

  // Populate template with SOW data
  async populateTemplate(template, sowData) {
    await this.ensureInitialized();

    try {
      console.log(`[ProcurementTemplateService] Populating template: ${template.template_name} (${template.template_type})`);

      let populatedContent;

      switch (template.template_type) {
        case 'purchase_order':
          populatedContent = this.populatePurchaseOrder(template, sowData);
          break;
        case 'work_order':
          populatedContent = this.populateWorkOrder(template, sowData);
          break;
        case 'service_order':
          populatedContent = this.populateServiceOrder(template, sowData);
          break;
        default:
          populatedContent = this.populateGenericTemplate(template, sowData);
      }

      // Update template in database
      const updateData = {
        populated_data: populatedContent,
        sow_reference: sowData.id,
        auto_populated_at: new Date().toISOString(),
        status: 'populated',
        updated_at: new Date().toISOString()
      };

      if (this.supabaseClient) {
        const { error } = await this.supabaseClient
          .from('project_templates')
          .update(updateData)
          .eq('id', template.id);

        if (error) throw error;
      }

      console.log(`[ProcurementTemplateService] Successfully populated template: ${template.template_name}`);
      return populatedContent;

    } catch (error) {
      console.error(`[ProcurementTemplateService] Error populating template ${template.id}:`, error);
      throw error;
    }
  }

  // Populate purchase order template
  populatePurchaseOrder(template, sowData) {
    const content = JSON.parse(JSON.stringify(template.content || {}));

    return {
      ...content,
      populated: true,
      populated_at: new Date().toISOString(),
      sow_reference: sowData.id,
      procurement_data: {
        po_number: this.generatePONumber(sowData.project_id),
        date: new Date().toISOString().split('T')[0],
        vendor: 'To be determined',
        ship_to: sowData.project_location || 'Project site',
        terms: this.getPaymentTerms(sowData.category),
        currency: sowData.currency || 'USD',
        category: sowData.category,
        requirements: {
          delivery_date: sowData.end_date || 'TBD',
          quality_standards: this.getQualityStandards(sowData.category),
          compliance_requirements: this.getComplianceRequirements(sowData.category)
        }
      },
      line_items: this.extractLineItemsFromSOW(sowData),
      total_amount: this.calculateTotalFromSOW(sowData)
    };
  }

  // Populate work order template
  populateWorkOrder(template, sowData) {
    const content = JSON.parse(JSON.stringify(template.content || {}));

    return {
      ...content,
      populated: true,
      populated_at: new Date().toISOString(),
      sow_reference: sowData.id,
      work_order_data: {
        work_order_number: this.generateWONumber(sowData.project_id),
        project_details: {
          name: sowData.project_name || 'Project',
          location: sowData.project_location || 'Site location',
          manager: sowData.project_manager || 'Project Manager',
          contractor: 'To be determined'
        },
        scope_of_work: {
          detailed_description: sowData.content?.description || sowData.description || 'Detailed scope to be provided',
          deliverables: this.extractDeliverables(sowData),
          exclusions: [],
          assumptions: []
        },
        safety_requirements: this.getSafetyRequirements(sowData.category),
        quality_standards: this.getQualityStandards(sowData.category),
        timelines: {
          start_date: sowData.start_date,
          completion_date: sowData.end_date,
          milestones: this.extractMilestones(sowData)
        },
        resource_requirements: {
          personnel: this.extractPersonnel(sowData),
          equipment: this.extractEquipment(sowData),
          materials: this.extractMaterials(sowData)
        },
        permits_required: this.getPermitRequirements(sowData.category),
        documentation_requirements: this.getDocumentationRequirements(sowData.category)
      }
    };
  }

  // Populate service order template
  populateServiceOrder(template, sowData) {
    const content = JSON.parse(JSON.stringify(template.content || {}));

    return {
      ...content,
      populated: true,
      populated_at: new Date().toISOString(),
      sow_reference: sowData.id,
      service_order_data: {
        service_order_number: this.generateSONumber(sowData.project_id),
        service_provider: 'To be determined',
        service_description: sowData.content?.description || sowData.description || 'Service description',
        deliverables: this.extractServiceDeliverables(sowData),
        qualifications_required: this.getServiceQualifications(sowData.category),
        performance_metrics: this.getPerformanceMetrics(sowData.category),
        reporting_requirements: this.getReportingRequirements(sowData.category),
        payment_schedule: this.getPaymentSchedule(sowData),
        deliverables_schedule: this.extractDeliverablesSchedule(sowData)
      }
    };
  }

  // Populate generic template
  populateGenericTemplate(template, sowData) {
    const content = JSON.parse(JSON.stringify(template.content || {}));

    return {
      ...content,
      populated: true,
      populated_at: new Date().toISOString(),
      sow_reference: sowData.id,
      project_data: {
        project_id: sowData.project_id,
        project_name: sowData.project_name,
        category: sowData.category,
        location: sowData.project_location,
        start_date: sowData.start_date,
        end_date: sowData.end_date,
        description: sowData.description
      },
      content_populated: true
    };
  }

  // Helper methods for template population
  generatePONumber(projectId) {
    const timestamp = Date.now().toString().slice(-6);
    return `PO-${projectId}-${timestamp}`;
  }

  generateWONumber(projectId) {
    const timestamp = Date.now().toString().slice(-6);
    return `WO-${projectId}-${timestamp}`;
  }

  generateSONumber(projectId) {
    const timestamp = Date.now().toString().slice(-6);
    return `SO-${projectId}-${timestamp}`;
  }

  getPaymentTerms(category) {
    const terms = {
      'c': 'Net 30 days', // Goods
      'b': 'Net 30 days EOM', // Equipment
      'default': 'Net 30 days'
    };
    return terms[category?.charAt(0)] || terms.default;
  }

  getQualityStandards(category) {
    const standards = {
      'c06': 'ISO 9001 compliant lubricants',
      'b': 'Equipment meets manufacturer specifications',
      'default': 'Industry standard quality requirements'
    };
    return standards[category] || standards.default;
  }

  getComplianceRequirements(category) {
    const requirements = {
      'c06': 'Material Safety Data Sheet (MSDS) compliance',
      'b': 'CE marking or equivalent certification',
      'default': 'General regulatory compliance'
    };
    return requirements[category] || requirements.default;
  }

  // Extract data from SOW (placeholder implementations)
  extractLineItemsFromSOW(sowData) {
    // This would parse the SOW content for specific line items
    return [
      {
        description: 'Procurement line item example',
        quantity: 1,
        unit: 'each',
        unit_price: 0,
        extended_amount: 0
      }
    ];
  }

  calculateTotalFromSOW(sowData) {
    // Calculate total from line items or SOW budget
    return 0;
  }

  extractDeliverables(sowData) {
    return ['Deliverable 1', 'Deliverable 2'];
  }

  extractMilestones(sowData) {
    return [
      { name: 'Start', date: sowData.start_date },
      { name: 'Complete', date: sowData.end_date }
    ];
  }

  getSafetyRequirements(category) {
    return ['General safety protocols', 'PPE requirements', 'Site safety procedures'];
  }

  getPermitRequirements(category) {
    return ['Site access permits', 'Environmental permits where applicable'];
  }

  getDocumentationRequirements(category) {
    return ['Safety documentation', 'Quality reports', 'Completion certificates'];
  }

  extractPersonnel(sowData) {
    return [
      { role: 'Project Manager', quantity: 1 },
      { role: 'Technicians', quantity: 2 }
    ];
  }

  extractEquipment(sowData) {
    return ['Standard work equipment'];
  }

  extractMaterials(sowData) {
    return ['Required materials'];
  }

  extractServiceDeliverables(sowData) {
    return [
      { name: 'Service Deliverable 1', description: 'Description', timeline: 'Timeline' }
    ];
  }

  getServiceQualifications(category) {
    return ['Licensed/certified professionals', 'Relevant experience'];
  }

  getPerformanceMetrics(category) {
    return ['Quality metrics', 'Timeline compliance', 'Safety record'];
  }

  getReportingRequirements(category) {
    return ['Weekly progress reports', 'Monthly status updates'];
  }

  getPaymentSchedule(sowData) {
    return {
      milestone_1: { amount: 0.3, description: 'Mobilization and setup' },
      milestone_2: { amount: 0.4, description: 'Progress payment' },
      milestone_final: { amount: 0.3, description: 'Final completion' }
    };
  }

  extractDeliverablesSchedule(sowData) {
    return [
      { deliverable: 'Deliverable 1', due_date: 'TBD' }
    ];
  }
}

export default ProcurementTemplateService;
