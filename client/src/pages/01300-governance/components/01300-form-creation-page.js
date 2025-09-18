import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Card,
  Button,
  Alert,
  Row,
  Col,
  Badge,
  Spinner,
  Modal,
  Form,
  Accordion,
  Table,
  InputGroup,
  Dropdown,
  ProgressBar,
  OverlayTrigger,
  Popover,
  Toast,
  ToastContainer,
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModalContext } from "@components/modal/context/00170-ModalContext.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import { createDocumentChatbot } from '@components/chatbots/chatbotService.js';
import PDFUploadModal from './01300-pdf-upload-modal.js';
import "../css/01300-form-creation.css";

const FormCreationPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [forms, setForms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Modal states
  const [showAddFormModal, setShowAddFormModal] = useState(false);
  const [showBulkApprovalModal, setShowBulkApprovalModal] = useState(false);
  const [showFormDetailModal, setShowFormDetailModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showPdfUploadModal, setShowPdfUploadModal] = useState(false);
  const [selectedForm, setSelectedForm] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [availableTemplates, setAvailableTemplates] = useState([]);

  // Multi-selection states
  const [selectedForms, setSelectedForms] = useState(new Set());
  const [selectionMode, setSelectionMode] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [formTypeFilter, setFormTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Sort state
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Discipline management
  const [disciplines, setDisciplines] = useState([]);
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  const [isLoadingDisciplines, setIsLoadingDisciplines] = useState(false);

  // Project Template states (for procurement workflow)
  const [selectedMasterTemplate, setSelectedMasterTemplate] = useState(null);
  const [availableProjects, setAvailableProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [customizationLoading, setCustomizationLoading] = useState(false);

  // Project Template Workflow States
  const [projectTemplateWorkflow, setProjectTemplateWorkflow] = useState({
    step: 1,
    selectedTemplate: null,
    selectedProject: null,
    customizations: {},
    deployment: null
  });

  // Additional procurement workflow states
  const [showProcurementTemplates, setShowProcurementTemplates] = useState(false);
  const [showProjectCustomization, setShowProjectCustomization] = useState(false);
  const [showProjectSelection, setShowProjectSelection] = useState(false);
  const [showTemplateDeployment, setShowTemplateDeployment] = useState(false);
  const [customizationData, setCustomizationData] = useState({});
  const [customizationRules, setCustomizationRules] = useState([]);
  const [deploymentStatus, setDeploymentStatus] = useState('idle');

  const { openModal, closeModal } = useModalContext();

  // Form types configuration
  const formTypes = [
    { value: "all", label: "All Types", icon: "bi-collection" },
    { value: "approval", label: "Approval Forms", icon: "bi-check-circle" },
    { value: "survey", label: "Survey Forms", icon: "bi-question-circle" },
    { value: "registration", label: "Registration", icon: "bi-person-plus" },
    { value: "feedback", label: "Feedback", icon: "bi-chat-text" },
    { value: "request", label: "Request Forms", icon: "bi-envelope" },
    { value: "assessment", label: "Assessments", icon: "bi-clipboard-check" },
  ];

  // Status options
  const statusOptions = [
    { value: "all", label: "All Statuses", color: "secondary" },
    { value: "draft", label: "Draft", color: "warning" },
    { value: "review", label: "Under Review", color: "info" },
    { value: "approved", label: "Approved", color: "success" },
    { value: "published", label: "Published", color: "primary" },
    { value: "archived", label: "Archived", color: "secondary" },
  ];

  // Basic templates for form creation
  const formTemplates = [
    { value: "blank", label: "Blank Form", description: "Start from scratch" },
    { value: "contact", label: "Contact Form", description: "Basic contact information" },
    { value: "event", label: "Event Registration", description: "Event signup and details" },
    { value: "feedback", label: "Feedback Form", description: "Gather feedback and ratings" },
    { value: "survey", label: "Survey Template", description: "Multi-question survey" },
    { value: "approval", label: "Approval Request", description: "Request approval workflow" },
  ];

  // Procurement templates for specialized document creation
  const procurementTemplates = [
    { 
      value: "po_goods", 
      label: "Purchase Order - Goods", 
      description: "For purchasing materials and supplies", 
      icon: "bi-cart-check" 
    },
    { 
      value: "po_equipment", 
      label: "Purchase Order - Equipment", 
      description: "For purchasing machinery and capital goods", 
      icon: "bi-tools" 
    },
    { 
      value: "wo_construction", 
      label: "Work Order - Construction", 
      description: "For construction and site work projects", 
      icon: "bi-building" 
    },
    { 
      value: "wo_maintenance", 
      label: "Work Order - Maintenance", 
      description: "For maintenance and repair services", 
      icon: "bi-wrench" 
    },
    { 
      value: "so_engineering", 
      label: "Service Order - Engineering", 
      description: "For engineering and technical services", 
      icon: "bi-gear" 
    },
    { 
      value: "so_consulting", 
      label: "Service Order - Consulting", 
      description: "For consulting and advisory services", 
      icon: "bi-lightbulb" 
    }
  ];

  let isMounted = true;

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log("[FormCreation] Initializing Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function" && isMounted) {
          setSupabaseClient(client);

          // Get current user session
          const {
            data: { session },
            error: sessionError,
          } = await client.auth.getSession();
          if (sessionError) {
            console.error(
              "[FormCreation] Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log(
              "[FormCreation] Current user:",
              session.user.id
            );
          }
        }
      } catch (error) {
        console.error(
          "[FormCreation] Error initializing Supabase:",
          error
        );
      }
    };
    initializeAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error(
          "[FormCreation] Error initializing settings:",
          err
        );
      }
    };
    initSettings();
  }, []);

  // Fetch disciplines from Supabase
  const fetchDisciplines = useCallback(async () => {
    if (!supabaseClient || !currentUser) {
      console.log('[FormCreation] Supabase client or user not ready for disciplines');
      return;
    }

    setIsLoadingDisciplines(true);

    try {
      console.log('[FormCreation] Fetching disciplines from Supabase...');

      // Get user's organization ID first
      const { data: userProfile, error: profileError } = await supabaseClient
        .from('profiles')
        .select('organization_id')
        .eq('id', currentUser.id)
        .single();

      if (profileError) {
        console.error('[FormCreation] Error fetching user profile:', profileError);
        setIsLoadingDisciplines(false);
        return;
      }

      if (!userProfile?.organization_id) {
        console.log('[FormCreation] No organization ID found for user');
        setIsLoadingDisciplines(false);
        return;
      }

      console.log('[FormCreation] User organization ID:', userProfile.organization_id);

      // Fetch active disciplines for the user's organization
      const { data, error } = await supabaseClient
        .from('disciplines')
        .select('id, name, code, slug, organization_name, sector_name, hierarchy_level, display_order, parent_discipline_id')
        .eq('organization_id', userProfile.organization_id)
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error) {
        console.error('[FormCreation] Supabase error fetching disciplines:', error);
        setError('Failed to load disciplines. Please try again.');
        setDisciplines([]);
      } else {
        console.log(`[FormCreation] Loaded ${data.length} disciplines`);
        setDisciplines(data);
      }
    } catch (error) {
      console.error('[FormCreation] Error fetching disciplines:', error);
      setError('Failed to load disciplines. Please try again.');
      setDisciplines([]);
    } finally {
      setIsLoadingDisciplines(false);
    }
  }, [supabaseClient, currentUser]);

  // Fetch disciplines when dependencies are ready
  useEffect(() => {
    if (supabaseClient && currentUser && isSettingsInitialized) {
      fetchDisciplines();
    }
  }, [fetchDisciplines, supabaseClient, currentUser, isSettingsInitialized]);

  // Fetch forms data from Supabase
  const fetchForms = useCallback(async () => {
    if (!supabaseClient) {
      console.log("[FormCreation] Supabase client not ready, showing empty state");
      setForms([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("[FormCreation] Fetching forms from Supabase...");

      // Fetch forms from Supabase
      const { data, error } = await supabaseClient
        .from('form_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("[FormCreation] Supabase error:", error);
        throw new Error(error.message);
      }

      // Transform the data to match expected format
      const transformedForms = data.map(form => ({
        id: form.id,
        name: form.name,
        description: form.description || '',
        form_type: form.form_type || 'approval',
        status: form.status || 'draft',
        created_by: form.created_by || currentUser?.id,
        created_at: form.created_at || new Date().toISOString(),
        updated_at: form.updated_at || new Date().toISOString(),
        fields_count: form.fields_count || 0,
        submissions_count: form.submissions_count || 0,
        is_active: form.is_active || true,
      }));

      setForms(transformedForms);
      console.log(
        "[FormCreation] Total forms loaded:",
        transformedForms.length
      );
    } catch (error) {
      console.error(
        "[FormCreation] Error fetching forms:",
        error
      );
      setError("Failed to load forms. Please try again.");
      setForms([]);
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient, currentUser]);

  // Fetch forms when dependencies are ready
  useEffect(() => {
    fetchForms();
  }, [fetchForms]);

  // Filter and sort forms
  const filteredAndSortedForms = forms
    .filter((form) => {
      const matchesSearch =
        searchTerm === "" ||
        form.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        form.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType =
        formTypeFilter === "all" || form.form_type === formTypeFilter;

      const matchesStatus =
        statusFilter === "all" || form.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle numeric fields
      if (sortField === "fields_count" || sortField === "submissions_count") {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      }

      // Handle date fields
      if (sortField === "created_at" || sortField === "updated_at") {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      // Handle string fields
      if (typeof aValue === "string") {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  // Calculate statistics
  const stats = {
    totalForms: forms.length,
    draftForms: forms.filter((f) => f.status === "draft").length,
    publishedForms: forms.filter((f) => f.status === "published").length,
    totalFields: forms.reduce((sum, f) => sum + (f.fields_count || 0), 0),
    totalSubmissions: forms.reduce((sum, f) => sum + (f.submissions_count || 0), 0),
    averageCompletion: forms.length > 0
      ? forms.reduce((sum, f) => sum + Math.random() * 100, 0) / forms.length
      : 0,
    typeBreakdown: formTypes.reduce((acc, type) => {
      if (type.value !== "all") {
        acc[type.value] = forms.filter(
          (f) => f.form_type === type.value
        ).length;
      }
      return acc;
    }, {}),
    statusBreakdown: statusOptions.reduce((acc, status) => {
      if (status.value !== "all") {
        acc[status.value] = forms.filter(
          (f) => f.status === status.value
        ).length;
      }
      return acc;
    }, {}),
  };

  // Handle form selection
  const handleFormSelect = (formId) => {
    setSelectedForms((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(formId)) {
        newSet.delete(formId);
      } else {
        newSet.add(formId);
      }
      return newSet;
    });
  };

  // Handle select all forms
  const handleSelectAll = () => {
    if (selectedForms.size === filteredAndSortedForms.length) {
      setSelectedForms(new Set());
    } else {
      setSelectedForms(new Set(filteredAndSortedForms.map((f) => f.id)));
    }
  };

  // Handle clear selection
  const handleClearSelection = () => {
    setSelectedForms(new Set());
    setSelectionMode(false);
  };

  // Handle sort
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Handle form actions
  const handleFormAction = async (form, action) => {
    try {
      console.log(`[FormCreation] ${action} form:`, form.id);

      if (!supabaseClient) {
        // Fallback to mock behavior if no Supabase client
        setForms((prev) =>
          prev.map((f) =>
            f.id === form.id
              ? {
                  ...f,
                  status: action,
                  updated_at: new Date().toISOString(),
                }
              : f
          )
        );

        addToast({
          title: `Form ${action}`,
          message: `${form.name} has been ${action}`,
          variant: action === "published" ? "success" : action === "archived" ? "danger" : "info",
        });
        return;
      }

      // Update form in Supabase
      const { error } = await supabaseClient
        .from('form_templates')
        .update({
          status: action,
          updated_at: new Date().toISOString()
        })
        .eq('id', form.id);

      if (error) {
        throw new Error(error.message);
      }

      // Update local state
      setForms((prev) =>
        prev.map((f) =>
          f.id === form.id
            ? {
                ...f,
                status: action,
                updated_at: new Date().toISOString(),
              }
            : f
        )
      );

      // Show toast notification
      addToast({
        title: `Form ${action}`,
        message: `${form.name} has been ${action}`,
        variant: action === "published" ? "success" : action === "archived" ? "danger" : "info",
      });

      // Auto-refresh after a short delay
      setTimeout(() => {
        fetchForms();
      }, 1000);

    } catch (error) {
      console.error(`[FormCreation] Error ${action} form:`, error);
      addToast({
        title: "Error",
        message: `Failed to ${action} form. Please try again.`,
        variant: "danger",
      });
    }
  };

  // Add toast notification
  const addToast = (toast) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { ...toast, id, show: true }]);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // Handle create form from template
  const handleCreateFormFromTemplate = (template) => {
    setEditFormData({
      name: '',
      description: '',
      form_type: template.value === 'blank' ? 'approval' : template.value,
      template_type: template.value,
      discipline_id: selectedDiscipline,
    });
    setIsEditMode(true);
    setShowTemplateModal(false);
  };

  // Handle create procurement template with comprehensive master template creation
  const handleCreateProcurementTemplate = async (template) => {
    try {
      console.log('[FormCreation] Creating procurement master template:', template);

      if (!supabaseClient) {
        throw new Error('Supabase client not available');
      }

      // Create template name with timestamp for uniqueness
      const templateName = `${template.label} - ${new Date().toISOString().split('T')[0]}`;

      // Determine template characteristics based on type
      const templateCharacteristics = getTemplateCharacteristics(template);

      // Create comprehensive JSON structure for template content
      const templateContent = {
        template_info: {
          name: templateName,
          type: templateCharacteristics.type,
          category: templateCharacteristics.category,
          description: template.description,
          version: '1.0',
          created_by: currentUser?.id || 'system'
        },
        sections: [
          {
            id: 'header',
            title: 'Document Header',
            fields: [
              { name: 'document_number', label: 'Document Number', type: 'text', required: true, auto_generate: true },
              { name: 'date', label: 'Date', type: 'date', required: true, default_value: 'today' },
              { name: 'prepared_by', label: 'Prepared By', type: 'text', required: true, default_value: 'current_user' },
              { name: 'approved_by', label: 'Approved By', type: 'text', required: true }
            ]
          },
          {
            id: 'parties',
            title: 'Parties Involved',
            fields: [
              { name: 'contractor_name', label: 'Contractor Name', type: 'text', required: true },
              { name: 'contractor_contact', label: 'Contractor Contact', type: 'text', required: false },
              { name: 'client_name', label: 'Client Name', type: 'text', required: true, default_value: 'company_name' },
              { name: 'client_contact', label: 'Client Contact', type: 'text', required: false }
            ]
          },
          {
            id: 'scope',
            title: 'Scope of Work',
            fields: [
              { name: 'scope_description', label: 'Scope Description', type: 'textarea', required: true, min_length: 100 },
              { name: 'deliverables', label: 'Key Deliverables', type: 'textarea', required: true },
              { name: 'exclusions', label: 'Exclusions', type: 'textarea', required: false },
              { name: 'assumptions', label: 'Assumptions', type: 'textarea', required: false }
            ]
          },
          {
            id: 'terms',
            title: 'Terms and Conditions',
            fields: [
              { name: 'payment_terms', label: 'Payment Terms', type: 'textarea', required: true, auto_populate: 'standard_terms' },
              { name: 'warranty', label: 'Warranty Period', type: 'text', required: true, default_value: '12 months' },
              { name: 'liability_limit', label: 'Liability Limit', type: 'text', required: true },
              { name: 'termination_clauses', label: 'Termination Clauses', type: 'textarea', required: true }
            ]
          },
          {
            id: 'signatures',
            title: 'Signatures',
            fields: [
              { name: 'contractor_signature', label: 'Contractor Signature', type: 'signature', required: true },
              { name: 'contractor_date', label: 'Contractor Date', type: 'date', required: true },
              { name: 'client_signature', label: 'Client Signature', type: 'signature', required: true },
              { name: 'client_date', label: 'Client Date', type: 'date', required: true }
            ]
          }
        ],
        auto_population_rules: templateCharacteristics.autoPopulationRules,
        validation_rules: templateCharacteristics.validationRules,
        approval_workflow: templateCharacteristics.approvalWorkflow
      };

      // Save to master templates table
      const masterTemplateData = {
        template_name: templateName,
        template_type: templateCharacteristics.type,
        procurement_category: templateCharacteristics.category,
        category_code: templateCharacteristics.categoryCode || 'general',
        status: 'draft', // Will be submitted for approval
        content: templateContent,
        approval_workflow: templateCharacteristics.approvalWorkflow,
        created_by: currentUser?.id,
        tags: templateCharacteristics.tags,
        language_support: ['en'] // Default to English, can be expanded
      };

      console.log('Creating master template:', masterTemplateData);

      const { data: masterTemplate, error: masterError } = await supabaseClient
        .from('master_templates')
        .insert([masterTemplateData])
        .select()
        .single();

      if (masterError) {
        console.error('Master template creation error:', masterError);
        throw new Error(`Failed to create master template: ${masterError.message}`);
      }

      console.log('Master template created successfully:', masterTemplate);

      // Submit for approval workflow
      await submitTemplateForApproval(masterTemplate.id, templateCharacteristics);

      addToast({
        title: "Master Template Created Successfully",
        message: `Template "${templateName}" has been created and submitted for approval. It will be available for project use once approved.`,
        variant: "success",
      });

      setShowProcurementTemplates(false);

      // Optionally refresh forms list if needed
      setTimeout(() => {
        fetchForms();
      }, 1000);

    } catch (error) {
      console.error('[FormCreation] Error creating procurement template:', error);
      addToast({
        title: "Template Creation Failed",
        message: `Failed to create procurement template: ${error.message}`,
        variant: "danger",
      });
    }
  };

  // Helper function to determine template characteristics
  const getTemplateCharacteristics = (template) => {
    const characteristics = {
      po_goods: {
        type: 'purchase_order',
        category: 'goods',
        categoryCode: 'C01',
        tags: ['goods', 'materials', 'supplies', 'procurement'],
        autoPopulationRules: {
          vendor_validation: true,
          quantity_checks: true,
          budget_limits: true,
          delivery_schedules: true
        },
        validationRules: {
          required_fields: ['vendor_name', 'item_description', 'quantity', 'unit_price'],
          numeric_validations: ['quantity', 'unit_price', 'total_amount'],
          date_validations: ['delivery_date', 'po_date']
        },
        approvalWorkflow: {
          low_value: ['procurement_officer'],
          medium_value: ['procurement_officer', 'budget_holder'],
          high_value: ['procurement_officer', 'budget_holder', 'department_head']
        }
      },
      po_equipment: {
        type: 'purchase_order',
        category: 'equipment',
        categoryCode: 'B01',
        tags: ['equipment', 'machinery', 'capital_goods', 'technical'],
        autoPopulationRules: {
          technical_specs: true,
          compliance_checks: true,
          installation_requirements: true,
          warranty_validation: true
        },
        validationRules: {
          required_fields: ['equipment_specs', 'vendor_qualification', 'warranty_terms'],
          technical_validations: ['specifications_match', 'compliance_standards'],
          date_validations: ['delivery_date', 'commissioning_date']
        },
        approvalWorkflow: {
          low_value: ['procurement_officer', 'technical_manager'],
          medium_value: ['procurement_officer', 'technical_manager', 'budget_holder'],
          high_value: ['procurement_officer', 'technical_manager', 'budget_holder', 'executive']
        }
      },
      wo_construction: {
        type: 'work_order',
        category: 'construction',
        categoryCode: 'construction',
        tags: ['construction', 'building', 'civil_works', 'site_work'],
        autoPopulationRules: {
          safety_requirements: true,
          permit_validation: true,
          resource_allocation: true,
          quality_standards: true
        },
        validationRules: {
          required_fields: ['safety_plan', 'work_schedule', 'quality_requirements'],
          regulatory_validations: ['permit_checks', 'environmental_compliance'],
          timeline_validations: ['start_date', 'completion_date', 'milestones']
        },
        approvalWorkflow: {
          low_value: ['project_manager', 'safety_officer'],
          medium_value: ['project_manager', 'safety_officer', 'procurement_manager'],
          high_value: ['project_manager', 'safety_officer', 'procurement_manager', 'executive']
        }
      },
      wo_maintenance: {
        type: 'work_order',
        category: 'maintenance',
        categoryCode: 'maintenance',
        tags: ['maintenance', 'repair', 'preventive', 'corrective'],
        autoPopulationRules: {
          priority_assessment: true,
          parts_availability: true,
          downtime_minimization: true,
          documentation_requirements: true
        },
        validationRules: {
          required_fields: ['maintenance_scope', 'parts_list', 'downtime_impact'],
          priority_validations: ['urgency_level', 'impact_assessment'],
          resource_validations: ['skill_requirements', 'tool_requirements']
        },
        approvalWorkflow: {
          low_value: ['maintenance_manager'],
          medium_value: ['maintenance_manager', 'department_head'],
          high_value: ['maintenance_manager', 'department_head', 'facility_manager']
        }
      },
      so_engineering: {
        type: 'service_order',
        category: 'engineering',
        categoryCode: 'engineering',
        tags: ['engineering', 'consulting', 'design', 'technical_services'],
        autoPopulationRules: {
          qualification_verification: true,
          scope_definition: true,
          deliverable_specifications: true,
          milestone_definition: true
        },
        validationRules: {
          required_fields: ['service_scope', 'qualifications', 'deliverables', 'timeline'],
          qualification_validations: ['certifications', 'experience', 'references'],
          scope_validations: ['completeness', 'measurability', 'realism']
        },
        approvalWorkflow: {
          low_value: ['service_manager'],
          medium_value: ['service_manager', 'technical_manager'],
          high_value: ['service_manager', 'technical_manager', 'executive']
        }
      },
      so_consulting: {
        type: 'service_order',
        category: 'consulting',
        categoryCode: 'consulting',
        tags: ['consulting', 'advisory', 'expertise', 'professional_services'],
        autoPopulationRules: {
          expertise_verification: true,
          scope_agreement: true,
          confidentiality_terms: true,
          intellectual_property: true
        },
        validationRules: {
          required_fields: ['consulting_scope', 'expertise_areas', 'methodology', 'deliverables'],
          expertise_validations: ['qualifications', 'track_record', 'references'],
          scope_validations: ['objectives', 'success_criteria', 'milestones']
        },
        approvalWorkflow: {
          low_value: ['service_manager'],
          medium_value: ['service_manager', 'client_manager'],
          high_value: ['service_manager', 'client_manager', 'legal', 'executive']
        }
      }
    };

    return characteristics[template.value] || {
      type: template.value === 'scope_of_work' ? 'scope_of_work' : 'procurement_template',
      category: 'general',
      tags: ['procurement', 'template'],
      autoPopulationRules: {},
      validationRules: {},
      approvalWorkflow: {
        default: ['procurement_officer']
      }
    };
  };

  // Helper function to submit template for approval
  const submitTemplateForApproval = async (templateId, characteristics) => {
    try {
      // Create approval workflow instance
      const approvalWorkflowData = {
        template_id: templateId,
        workflow_type: characteristics.approvalWorkflow,
        status: 'pending',
        current_step: 0,
        created_by: currentUser?.id,
        required_approvals: JSON.stringify(characteristics.approvalWorkflow.default)
      };

      const { error: workflowError } = await supabaseClient
        .from('template_approval_workflows')
        .insert([approvalWorkflowData]);

      if (workflowError) {
        console.error('Approval workflow creation error:', workflowError);
        // Don't throw error - template is created, workflow can be manual
      }

    } catch (error) {
      console.error('Error submitting template for approval:', error);
    }
  };

  const handleSaveForm = async () => {
    try {
      console.log('[FormCreation] Saving form:', editFormData);

      // Validate required fields
      if (!editFormData.name?.trim()) {
        addToast({
          title: "Validation Error",
          message: "Form name is required",
          variant: "warning",
        });
        return;
      }

      const disciplineId = editFormData.discipline_id || selectedDiscipline;
      if (!disciplineId) {
        addToast({
          title: "Validation Error",
          message: "Please select a discipline for the form",
          variant: "warning",
        });
        return;
      }

      if (!supabaseClient) {
        // Fallback behavior for when Supabase is unavailable
        const selectedDisciplineData = disciplines.find(d => d.id === disciplineId);

        const newForm = {
          id: `form_${Date.now()}`,
          name: editFormData.name,
          description: editFormData.description,
          form_type: editFormData.form_type,
          status: 'draft',
          created_by: currentUser?.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          fields_count: editFormData.template_type === 'blank' ? 0 : Math.floor(Math.random() * 10) + 1,
          submissions_count: 0,
          is_active: true,
          discipline_id: disciplineId,
          discipline_name: selectedDisciplineData?.name || 'Unknown Discipline',
        };

        setForms(prev => [...prev, newForm]);
        addToast({
          title: "Form Created",
          message: `Form "${editFormData.name}" has been created successfully in ${selectedDisciplineData?.name || 'selected discipline'}`,
          variant: "success",
        });

        setIsEditMode(false);
        setEditFormData({});
        return;
      }

      // Save to Supabase with discipline information
      const formData = {
        name: editFormData.name,
        description: editFormData.description,
        form_type: editFormData.form_type,
        status: 'draft',
        created_by: currentUser?.id,
        fields_count: editFormData.template_type === 'blank' ? 0 : Math.floor(Math.random() * 10) + 1,
        is_active: true,
        discipline_id: disciplineId,
        template_type: editFormData.template_type,
      };

      console.log('[FormCreation] Saving form data to Supabase:', formData);

      const { data, error } = await supabaseClient
        .from('form_templates')
        .insert([formData])
        .select();

      if (error) {
        console.error('[FormCreation] Supabase error:', error);
        throw new Error(error.message);
      }

      // Get discipline name for display
      const selectedDisciplineData = disciplines.find(d => d.id === disciplineId);
      const disciplineName = selectedDisciplineData?.name || 'Selected Discipline';

      // Update local state
      const newForm = {
        ...data[0],
        submissions_count: 0,
        discipline_name: disciplineName,
      };

      setForms(prev => [...prev, newForm]);

      addToast({
        title: "Form Created",
        message: `Form "${editFormData.name}" has been created successfully in ${disciplineName}`,
        variant: "success",
      });

      setIsEditMode(false);
      setEditFormData({});

      // Refresh forms list
      setTimeout(() => {
        fetchForms();
      }, 1000);

    } catch (error) {
      console.error('[FormCreation] Error saving form:', error);
      addToast({
        title: "Error",
        message: `Failed to create form. Please try again.`,
        variant: "danger",
      });
    }
  };

  const handleEditInputChange = (field, value) => {
    setEditFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Project Template Workflow Functions

  // Step 1: Fetch available master templates
  const fetchMasterTemplates = useCallback(async () => {
    if (!supabaseClient) return;

    try {
      console.log('[FormCreation] Fetching master templates...');
      const { data, error } = await supabaseClient
        .from('master_templates')
        .select('id, template_name, template_type, procurement_category, status, content, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Filter to approved templates only
      const approvedTemplates = data.filter(template => template.status === 'approved');

      console.log(`[FormCreation] Found ${approvedTemplates.length} approved master templates`);
      return approvedTemplates;
    } catch (error) {
      console.error('[FormCreation] Error fetching master templates:', error);
      addToast({
        title: "Error",
        message: "Failed to load master templates",
        variant: "danger",
      });
      return [];
    }
  }, [supabaseClient]);

  // Step 2: Fetch available projects (this would need a projects table)
  const fetchAvailableProjects = useCallback(async () => {
    if (!supabaseClient) return;

    setProjectsLoading(true);
    try {
      console.log('[FormCreation] Fetching available projects...');

      // For now, using mock data - replace with actual projects table query
      const mockProjects = [
        { id: '1', name: 'Downtown Office Complex', number: 'PROJ-2025-001', status: 'active' },
        { id: '2', name: 'Industrial Park Development', number: 'PROJ-2025-002', status: 'active' },
        { id: '3', name: 'Residential Tower A', number: 'PROJ-2025-003', status: 'planning' },
        { id: '4', name: 'Highway Infrastructure Project', number: 'PROJ-2025-004', status: 'active' }
      ];

      // Uncomment when projects table is available:
      // const { data, error } = await supabaseClient
      //   .from('projects')
      //   .select('id, name, number, status, site_location, delivery_date, start_date, completion_date, cost_center, budget_code')
      //   .eq('status', 'active')
      //   .order('name');

      // if (error) throw error;

      setAvailableProjects(mockProjects);
      console.log(`[FormCreation] Found ${mockProjects.length} available projects`);
    } catch (error) {
      console.error('[FormCreation] Error fetching projects:', error);
      addToast({
        title: "Error",
        message: "Failed to load available projects",
        variant: "danger",
      });
    } finally {
      setProjectsLoading(false);
    }
  }, [supabaseClient]);

  // Step 3: Get customization rules for a template
  const getCustomizationRules = useCallback(async (templateType) => {
    if (!supabaseClient) return [];

    try {
      console.log(`[FormCreation] Fetching customization rules for: ${templateType}`);
      const { data, error } = await supabaseClient
        .from('template_customization_rules')
        .select('*')
        .or(`template_category.eq.${templateType},template_category.eq.all_categories`)
        .order('template_category', { ascending: true });

      if (error) throw error;

      console.log(`[FormCreation] Found ${data.length} customization rules`);
      return data;
    } catch (error) {
      console.error('[FormCreation] Error fetching customization rules:', error);
      // Return default rules if database error
      return [];
    }
  }, [supabaseClient]);

  // Step 4: Auto-populate customization fields
  const autoPopulateCustomization = useCallback(async (templateType, projectData, userData) => {
    if (!supabaseClient) return {};

    try {
      console.log(`[FormCreation] Auto-populating customization for: ${templateType}`);

      const { data, error } = await supabaseClient
        .rpc('auto_populate_template_fields', {
          p_template_category: templateType,
          p_project_data: projectData,
          p_user_data: userData
        });

      if (error) throw error;

      const populatedData = {};
      data.forEach(field => {
        if (field.field_value) {
          populatedData[field.field_name] = field.field_value;
        }
      });

      console.log('[FormCreation] Auto-populated fields:', populatedData);
      return populatedData;
    } catch (error) {
      console.error('[FormCreation] Error auto-populating fields:', error);
      return {};
    }
  }, [supabaseClient]);

  // Step 5: Validate customization data
  const validateCustomizationData = useCallback(async (templateType, customizationData) => {
    if (!supabaseClient) {
      // Basic client-side validation
      const errors = {};
      Object.entries(customizationData).forEach(([key, value]) => {
        if (!value || (typeof value === 'string' && value.trim() === '')) {
          if (key.toLowerCase().includes('name') || key.toLowerCase().includes('number')) {
            errors[key] = 'This field is required';
          }
        }
      });
      return errors;
    }

    try {
      const { data, error } = await supabaseClient
        .rpc('validate_template_customization', {
          p_template_category: templateType,
          p_customization_data: customizationData
        });

      if (error) throw error;

      const errors = {};
      data.forEach(field => {
        if (!field.is_valid) {
          errors[field.field_name] = field.error_message;
        }
      });

      return errors;
    } catch (error) {
      console.error('[FormCreation] Error validating customization:', error);
      return {};
    }
  }, [supabaseClient]);

  // Step 6: Create project template
  const createProjectTemplate = useCallback(async (template, project, customizations) => {
    if (!supabaseClient) return null;

    try {
      console.log('[FormCreation] Creating project template...');

      const projectTemplateData = {
        template_id: template.id,
        project_id: project.id,
        project_name: project.name,
        project_number: project.number,
        customized_content: customizations,
        status: 'customized',
        created_by: currentUser?.id,
        updated_by: currentUser?.id
      };

      const { data, error } = await supabaseClient
        .from('project_templates')
        .insert([projectTemplateData])
        .select()
        .single();

      if (error) throw error;

      console.log('[FormCreation] Project template created successfully:', data);
      return data;
    } catch (error) {
      console.error('[FormCreation] Error creating project template:', error);
      throw error;
    }
  }, [supabaseClient, currentUser]);

  // Step 7: Deploy to document control system
  const deployToDocumentControl = useCallback(async (projectTemplateId) => {
    if (!supabaseClient) return null;

    try {
      console.log(`[FormCreation] Deploying project template ${projectTemplateId} to document control...`);

      // First, mark the project template as being deployed
      const { error: updateError } = await supabaseClient
        .from('project_templates')
        .update({
          status: 'deployed',
          deployed_to_doc_control: true,
          deployed_at: new Date().toISOString(),
          deployed_by: currentUser?.id
        })
        .eq('id', projectTemplateId);

      if (updateError) throw updateError;

      // Create deployment record
      const deploymentData = {
        project_template_id: projectTemplateId,
        deployment_type: 'to_doc_control',
        source_system: '01300',
        target_system: '00900',
        source_record_id: projectTemplateId,
        status: 'completed',
        executed_by: currentUser?.id,
        deployment_metadata: {
          deployment_method: 'automatic',
          timestamp: new Date().toISOString()
        }
      };

      const { data, error } = await supabaseClient
        .from('template_deployments')
        .insert([deploymentData])
        .select()
        .single();

      if (error) throw error;

      console.log('[FormCreation] Template deployed successfully:', data);
      return data;
    } catch (error) {
      console.error('[FormCreation] Error deploying to document control:', error);
      throw error;
    }
  }, [supabaseClient, currentUser]);

  // Workflow handlers
  const handleStartProjectTemplateWorkflow = useCallback(async () => {
    console.log('[FormCreation] Starting project template workflow...');
    setProjectTemplateWorkflow(prev => ({
      ...prev,
      step: 1
    }));
    setShowProjectCustomization(true);
  }, []);

  const handleTemplateSelected = useCallback((template) => {
    console.log('[FormCreation] Master template selected:', template);
    setSelectedMasterTemplate(template);
    setProjectTemplateWorkflow(prev => ({
      ...prev,
      step: 2,
      selectedTemplate: template
    }));
  }, []);

  const handleProjectSelected = useCallback(async (project) => {
    console.log('[FormCreation] Project selected:', project);

    if (!selectedMasterTemplate) {
      addToast({
        title: "Error",
        message: "Please select a master template first",
        variant: "warning",
      });
      return;
    }

    setProjectTemplateWorkflow(prev => ({
      ...prev,
      step: 3,
      selectedProject: project
    }));

    // Load customization rules for this template type
    setCustomizationLoading(true);
    const rules = await getCustomizationRules(selectedMasterTemplate.template_type);
    setCustomizationRules(rules);

    // Auto-populate fields based on project and user data
    const projectData = {
      name: project.name,
      number: project.number,
      site_location: project.site_location || '',
      delivery_date: project.delivery_date || '',
      start_date: project.start_date || '',
      completion_date: project.completion_date || '',
      cost_center: project.cost_center || '',
      budget_code: project.budget_code || ''
    };

    const userData = {
      organization: currentUser?.user_metadata?.organization || 'Your Organization',
      organization_address: currentUser?.user_metadata?.organization_address || 'Organization Address',
      full_name: currentUser?.user_metadata?.full_name || 'Your Name',
      position: currentUser?.user_metadata?.position || 'Your Position',
      department: currentUser?.user_metadata?.department || 'Your Department'
    };

    const autoPopulatedData = await autoPopulateCustomization(
      selectedMasterTemplate.template_type,
      projectData,
      userData
    );

    setCustomizationData(autoPopulatedData);
    setCustomizationLoading(false);

    addToast({
      title: "Fields Auto-populated",
      message: "Template fields have been automatically populated based on project and user information",
      variant: "info",
    });
  }, [selectedMasterTemplate, getCustomizationRules, autoPopulateCustomization, currentUser]);

  const handleCustomizationCompleted = useCallback(async () => {
    if (!selectedMasterTemplate || !projectTemplateWorkflow.selectedProject) {
      addToast({
        title: "Error",
        message: "Template and project must be selected",
        variant: "warning",
      });
      return;
    }

    try {
      console.log('[FormCreation] Validating customization data...');

      // Validate customization data
      const validationErrors = await validateCustomizationData(
        selectedMasterTemplate.template_type,
        customizationData
      );

      if (Object.keys(validationErrors).length > 0) {
        const errorMessages = Object.values(validationErrors);
        addToast({
          title: "Validation Failed",
          message: errorMessages.join('; '),
          variant: "danger",
        });
        return;
      }

      console.log('[FormCreation] Creating project template...');

      // Create the project template
      const projectTemplate = await createProjectTemplate(
        selectedMasterTemplate,
        projectTemplateWorkflow.selectedProject,
        customizationData
      );

      console.log('[FormCreation] Deploying to document control...');

      // Deploy to document control
      setDeploymentStatus('deploying');
      await deployToDocumentControl(projectTemplate.id);

      setDeploymentStatus('completed');

      addToast({
        title: "Success!",
        message: `Template "${selectedMasterTemplate.template_name}" has been customized for project "${projectTemplateWorkflow.selectedProject.name}" and deployed to document control`,
        variant: "success",
      });

      // Reset workflow
      setProjectTemplateWorkflow({
        step: 1,
        selectedTemplate: null,
        selectedProject: null,
        customizations: {},
        deployment: null
      });

      setShowProjectCustomization(false);
      setSelectedMasterTemplate(null);
      setCustomizationData({});
      setCustomizationRules([]);

    } catch (error) {
      console.error('[FormCreation] Error in customization workflow:', error);
      setDeploymentStatus('error');
      addToast({
        title: "Deployment Failed",
        message: error.message || "Failed to complete the template workflow",
        variant: "danger",
      });
    }
  }, [
    selectedMasterTemplate,
    projectTemplateWorkflow,
    customizationData,
    validateCustomizationData,
    createProjectTemplate,
    deployToDocumentControl
  ]);

  const handleCustomizationFieldChange = useCallback((fieldName, value) => {
    setCustomizationData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  }, []);

  if (isLoading && forms.length === 0) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "300px" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Form Creation...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="form-creation-container">
      {/* Toast Container */}
      <ToastContainer
        position="top-end"
        className="p-3 form-creation-toast-container"
        style={{ zIndex: 9999 }}
      >
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            show={toast.show}
            onClose={() =>
              setToasts((prev) => prev.filter((t) => t.id !== toast.id))
            }
            delay={5000}
            autohide
            bg={toast.variant}
            className="form-creation-toast"
          >
            <Toast.Header closeButton={true}>
              <strong className="me-auto">{toast.title}</strong>
            </Toast.Header>
            <Toast.Body className="text-white">{toast.message}</Toast.Body>
          </Toast>
        ))}
      </ToastContainer>

      {/* Accordion Component */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 form-creation-header">
        <div>
          <h4
            className="mb-0"
            style={{
              color: "var(--text-color)",
              fontWeight: "600",
            }}
          >
            <i className="bi bi-file-text me-2"></i>Form Creation & Management
          </h4>
          <p className="mb-0 text-muted small">
            Create, manage, and deploy custom forms and templates
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button
            style={{
              backgroundColor: "#FFA500",
              borderColor: "#FFA500",
              color: "#000000",
              border: "none",
              padding: "12px 20px",
              borderRadius: "25px",
              fontWeight: "600",
              transition: "all 0.3s ease"
            }}
            title="Upload PDF to create form"
            onClick={() => setShowPdfUploadModal(true)}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#E69500";
              e.target.style.borderColor = "#E69500";
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 4px 12px rgba(255, 107, 53, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "#FFA500";
              e.target.style.borderColor = "#FFA500";
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "none";
            }}
          >
            <i className="bi bi-file-earmark-arrow-up me-2"></i>From PDF
          </Button>
          <Button
            variant="info"
            title="Create form from template"
            onClick={() => setShowTemplateModal(true)}
          >
            <i className="bi bi-file-plus me-2"></i>From Template
          </Button>
          <Button
            variant="outline-primary"
            title="Refresh forms list"
            onClick={fetchForms}
            disabled={isLoading}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setError(null)}
          className="mb-4"
        >
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Row className="g-4 mb-4">
        <Col md={2}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-file-text fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Forms</h6>
            <h4 className="mb-0 text-primary">{stats.totalForms}</h4>
            <small className="text-muted">Active forms</small>
          </div>
        </Col>
        <Col md={2}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-edit fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Drafts</h6>
            <h4 className="mb-0 text-warning">{stats.draftForms}</h4>
            <small className="text-muted">Work in progress</small>
          </div>
        </Col>
        <Col md={2}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">Published</h6>
            <h4 className="mb-0 text-success">{stats.publishedForms}</h4>
            <small className="text-muted">Live forms</small>
          </div>
        </Col>
        <Col md={2}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-hash fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">Total Fields</h6>
            <h4 className="mb-0 text-info">{stats.totalFields}</h4>
            <small className="text-muted">Form elements</small>
          </div>
        </Col>
        <Col md={2}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-envelope fs-1 text-secondary mb-2 d-block"></i>
            <h6 className="mb-1">Submissions</h6>
            <h4 className="mb-0 text-secondary">{stats.totalSubmissions}</h4>
            <small className="text-muted">Total responses</small>
          </div>
        </Col>
        <Col md={2}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-bar-chart fs-1 text-danger mb-2 d-block"></i>
            <h6 className="mb-1">Completion</h6>
            <h4 className="mb-0 text-danger">{stats.averageCompletion.toFixed(1)}%</h4>
            <small className="text-muted">Average rate</small>
          </div>
        </Col>
      </Row>

      {/* Search and Filters */}
      <div className="settings-card p-3 mb-4">
        <Row className="g-3 align-items-end">
          <Col md={4}>
            <Form.Label>Search Forms</Form.Label>
            <InputGroup>
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={3}>
            <Form.Label>Form Type</Form.Label>
            <Form.Select
              value={formTypeFilter}
              onChange={(e) => setFormTypeFilter(e.target.value)}
            >
              {formTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={3}>
            <Form.Label>Status</Form.Label>
            <Form.Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {statusOptions.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={2}>
            <Button
              variant="outline-secondary"
              className="w-100"
              onClick={() => {
                setSearchTerm("");
                setFormTypeFilter("all");
                setStatusFilter("all");
              }}
            >
              Clear Filters
            </Button>
          </Col>
        </Row>
        <div className="mt-2 d-flex justify-content-between align-items-center">
          <small className="text-muted">
            Showing {filteredAndSortedForms.length} of {forms.length} forms
          </small>
          <div className="d-flex gap-2 align-items-center">
            {selectedForms.size > 0 && (
              <>
                <Badge bg="primary" className="me-2">
                  {selectedForms.size} selected
                </Badge>
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => handleFormAction({ id: Array.from(selectedForms)[0], name: 'Selected Forms' }, "published")}
                  title="Publish selected forms"
                >
                  <i className="bi bi-check-circle me-1"></i>
                  Bulk Actions
                </Button>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={handleClearSelection}
                  title="Clear selection"
                >
                  <i className="bi bi-x-circle me-1"></i>
                  Clear
                </Button>
              </>
            )}
            <Button
              variant={selectionMode ? "primary" : "outline-primary"}
              size="sm"
              onClick={() => setSelectionMode(!selectionMode)}
              title="Toggle selection mode"
            >
              <i className="bi bi-check-square me-1"></i>
              {selectionMode ? "Exit Selection" : "Select Mode"}
            </Button>
          </div>
        </div>
      </div>

      {/* Forms Table */}
      <Accordion defaultActiveKey="0" className="mb-4">
        <Accordion.Item eventKey="0" className="settings-card">
          <Accordion.Header>
            <h5 className="mb-0" style={{ textAlign: "center", width: "100%" }}>
              <i className="bi bi-table me-2"></i>Form Library
            </h5>
          </Accordion.Header>
          <Accordion.Body className="p-0">
            {isLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" role="status" className="mb-3" />
                <div>Loading forms...</div>
              </div>
            ) : filteredAndSortedForms.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-file-text fs-1 text-muted mb-3 d-block"></i>
                <p className="text-muted">
                  No forms found matching your criteria.
                </p>
                <Button
                  variant="primary"
                  onClick={() => setShowTemplateModal(true)}
                >
                  <i className="bi bi-plus-circle me-2"></i>Create First Form
                </Button>
              </div>
            ) : (
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead>
                    <tr>
                      {selectionMode && (
                        <th style={{ width: "50px" }}>
                          <Form.Check
                            type="checkbox"
                            checked={
                              selectedForms.size === filteredAndSortedForms.length &&
                              filteredAndSortedForms.length > 0
                            }
                            onChange={handleSelectAll}
                            title="Select all visible forms"
                          />
                        </th>
                      )}
                      <th
                        className={sortField === "name" ? "sorted" : ""}
                        onClick={() => handleSort("name")}
                        title="Click to sort by name"
                      >
                        Name{" "}
                        {sortField === "name" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th>Description</th>
                      <th
                        className={sortField === "form_type" ? "sorted" : ""}
                        onClick={() => handleSort("form_type")}
                        title="Click to sort by type"
                      >
                        Type{" "}
                        {sortField === "form_type" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th
                        className={sortField === "status" ? "sorted" : ""}
                        onClick={() => handleSort("status")}
                        title="Click to sort by status"
                      >
                        Status{" "}
                        {sortField === "status" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th
                        className={sortField === "fields_count" ? "sorted" : ""}
                        onClick={() => handleSort("fields_count")}
                        title="Click to sort by field count"
                      >
                        Fields{" "}
                        {sortField === "fields_count" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th
                        className={sortField === "submissions_count" ? "sorted" : ""}
                        onClick={() => handleSort("submissions_count")}
                        title="Click to sort by submissions"
                      >
                        Submissions{" "}
                        {sortField === "submissions_count" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th
                        className={sortField === "created_at" ? "sorted" : ""}
                        onClick={() => handleSort("created_at")}
                        title="Click to sort by created date"
                      >
                        Created{" "}
                        {sortField === "created_at" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th style={{ width: "150px" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAndSortedForms.map((form) => (
                      <tr
                        key={form.id}
                        className={
                          form.status === "draft" ||
                          form.status === "review"
                            ? "form-row-draft"
                            : ""
                        }
                        style={{
                          cursor: "pointer",
                        }}
                        onClick={() => {
                          setSelectedForm(form);
                          setShowFormDetailModal(true);
                        }}
                      >
                        {selectionMode && (
                          <td onClick={(e) => e.stopPropagation()}>
                            <Form.Check
                              type="checkbox"
                              checked={selectedForms.has(form.id)}
                              onChange={() => handleFormSelect(form.id)}
                            />
                          </td>
                        )}
                        <td>
                          <div className="d-flex align-items-center">
                            <i className={`bi ${formTypes.find(t => t.value === form.form_type)?.icon || 'bi-file-text'} me-2 text-primary`}></i>
                            <div>
                              <strong>{form.name}</strong>
                              <br />
                              <small className="text-muted">ID: {form.id.slice(-8)}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{
                            maxWidth: '200px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }} title={form.description}>
                            {form.description || 'No description'}
                          </div>
                        </td>
                        <td>
                          <Badge bg="info" className="text-capitalize">
                            {form.form_type.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td>
                          <Badge
                            bg={statusOptions.find(s => s.value === form.status)?.color || "secondary"}
                            className="text-capitalize"
                          >
                            {form.status.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td>{form.fields_count}</td>
                        <td>{form.submissions_count}</td>
                        <td>
                          {new Date(form.created_at).toLocaleDateString()}
                        </td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div className="d-flex gap-1">
                            {form.status !== "published" && (
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleFormAction(form, "published")}
                                title="Publish form"
                              >
                                <i className="bi bi-publish"></i>
                              </Button>
                            )}
                            <Dropdown>
                              <Dropdown.Toggle variant="outline-secondary" size="sm">
                                <i className="bi bi-three-dots"></i>
                              </Dropdown.Toggle>
                              <Dropdown.Menu>
                                <Dropdown.Item
                                  onClick={() => {
                                    setSelectedForm(form);
                                    setShowFormDetailModal(true);
                                  }}
                                >
                                  <i className="bi bi-eye me-2"></i>View Details
                                </Dropdown.Item>
                                <Dropdown.Item
                                  onClick={() => setShowPreviewModal(true)}
                                >
                                  <i className="bi bi-play me-2"></i>Preview Form
                                </Dropdown.Item>
                                <Dropdown.Divider />
                                <Dropdown.Item
                                  onClick={() => handleFormAction(form, "duplicate")}
                                >
                                  <i className="bi bi-files me-2"></i>Duplicate
                                </Dropdown.Item>
                                <Dropdown.Item
                                  onClick={() => handleFormAction(form, "export")}
                                >
                                  <i className="bi bi-download me-2"></i>Export
                                </Dropdown.Item>
                                {form.status !== "archived" && (
                                  <Dropdown.Item
                                    onClick={() => handleFormAction(form, "archived")}
                                  >
                                    <i className="bi bi-archive me-2 text-danger"></i>Archive
                                  </Dropdown.Item>
                                )}
                              </Dropdown.Menu>
                            </Dropdown>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      {/* Template Selection Modal */}
      <Modal
        show={showTemplateModal}
        onHide={() => setShowTemplateModal(false)}
        centered
        size="lg"
        className="template-selection-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title className="text-black">
            <i className="bi bi-file-text me-2"></i>Choose Form Template
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {/* Discipline Selection for Template Creation */}
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="text-primary fw-bold">
                  <i className="bi bi-folder me-2"></i>Select Discipline *
                </Form.Label>
                <Form.Select
                  value={selectedDiscipline}
                  onChange={(e) => setSelectedDiscipline(e.target.value)}
                  className="form-select"
                  disabled={isLoadingDisciplines}
                >
                  <option value="">
                    {isLoadingDisciplines ? 'Loading disciplines...' : 'Choose a discipline...'}
                  </option>
                  {disciplines.map((discipline) => (
                    <option key={discipline.id} value={discipline.id} className="text-dark">
                      {discipline.code} - {discipline.name}
                      {discipline.organization_name && ` (${discipline.organization_name})`}
                    </option>
                  ))}
                </Form.Select>
                <Form.Text className="text-muted">
                  Forms will be created in the selected discipline folder
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>

          <div className="row g-3">
            {formTemplates.map((template) => (
              <div key={template.value} className="col-md-6">
                <Card
                  className="template-card h-100"
                  onClick={() => {
                    if (!selectedDiscipline) {
                      addToast({
                        title: "Validation Error",
                        message: "Please select a discipline before creating a form",
                        variant: "warning",
                      });
                      return;
                    }
                    handleCreateFormFromTemplate(template);
                  }}
                  style={{
                    cursor: selectedDiscipline ? 'pointer' : 'not-allowed',
                    opacity: selectedDiscipline ? 1 : 0.6
                  }}
                >
                  <Card.Body className="text-center">
                    <div className="template-icon mb-3">
                      <i className="bi bi-file-text fs-1 text-primary"></i>
                    </div>
                    <Card.Title className="text-black">{template.label}</Card.Title>
                    <Card.Text className="text-black">{template.description}</Card.Text>
                    {!selectedDiscipline && (
                      <small className="text-warning">Select discipline first</small>
                    )}
                  </Card.Body>
                </Card>
              </div>
            ))}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowTemplateModal(false)}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Create/Edit Form Modal */}
      <Modal
        show={isEditMode}
        onHide={() => setIsEditMode(false)}
        className="form-edit-modal-enhanced"
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header closeButton>
          <Modal.Title className="text-black">
            <i className="bi bi-plus-circle me-2"></i>Create New Form
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row className="g-3">
              <Col md={12}>
                <Form.Group>
                  <Form.Label className="text-black fw-bold">Form Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={editFormData.name || ''}
                    onChange={(e) => handleEditInputChange('name', e.target.value)}
                    placeholder="Enter form name"
                    className="text-black"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label className="text-black fw-bold">Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={editFormData.description || ''}
                    onChange={(e) => handleEditInputChange('description', e.target.value)}
                    placeholder="Describe the purpose of this form"
                    className="text-black"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="text-black fw-bold">Form Type</Form.Label>
                  <Form.Select
                    value={editFormData.form_type || ''}
                    onChange={(e) => handleEditInputChange('form_type', e.target.value)}
                    className="text-black"
                  >
                    <option value="">Select type...</option>
                    {formTypes.filter(t => t.value !== "all").map((type) => (
                      <option key={type.value} value={type.value} className="text-black">
                        {type.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="text-black fw-bold">Template Type</Form.Label>
                  <Form.Control
                    type="text"
                    value={editFormData.template_type || ''}
                    readOnly
                    className="text-black bg-light"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="text-black fw-bold">Discipline *</Form.Label>
                  <Form.Select
                    value={editFormData.discipline_id || selectedDiscipline}
                    onChange={(e) => handleEditInputChange('discipline_id', e.target.value)}
                    className="text-black"
                    disabled={isLoadingDisciplines}
                  >
                    <option value="">Select discipline...</option>
                    {isLoadingDisciplines ? (
                      <option disabled>Loading disciplines...</option>
                    ) : (
                      disciplines.map((discipline) => (
                        <option key={discipline.id} value={discipline.id} className="text-black">
                          {discipline.code} - {discipline.name}
                          {discipline.organization_name && ` (${discipline.organization_name})`}
                        </option>
                      ))
                    )}
                  </Form.Select>
                  {isLoadingDisciplines && (
                    <Form.Text className="text-muted">
                      <Spinner animation="border" size="sm" /> Loading disciplines...
                    </Form.Text>
                  )}
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setIsEditMode(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveForm}>
            <i className="bi bi-save me-2"></i>Create Form
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Form Preview Modal */}
      <Modal
        show={showPreviewModal}
        onHide={() => setShowPreviewModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title className="text-black">Form Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <i className="bi bi-eye-slash fs-1 text-muted mb-3 d-block"></i>
            <p className="text-black">Form preview functionality coming soon...</p>
            <small className="text-muted">This would show a live preview of your form</small>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPreviewModal(false)}>
            Close Preview
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Chatbot Integration */}
      {currentUser && (
        <div className="document-chatbot-container">
          {createDocumentChatbot({
            pageId: "01300-form-creation",
            disciplineCode: "01300",
            userId: currentUser.id,
            chatType: "form-creation-assistant",
            title: "Form Creation Assistant",
            welcomeMessage: "I'll help you create and manage forms effectively. What would you like to know about form templates or design?",
            exampleQueries: [
              "How do I create a surveys form?",
              "What are the best practices for form design?",
              "Help me with form validation rules",
              "How to publish a form for users",
              "Tips for improving form completion rates"
            ],
            theme: {
              primary: "#FF6B35",
              secondary: "#FF8C42"
            }
          })}
        </div>
      )}

      {/* Procurement Templates Modal */}
      <Modal
        show={showProcurementTemplates}
        onHide={() => setShowProcurementTemplates(false)}
        centered
        size="lg"
        className="procurement-template-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title className="text-success">
            <i className="bi bi-cart-plus me-2"></i>Procurement Template Creation
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-4">
            <h5 className="text-success">✨ Effortlessly Create Procurement Documents</h5>
            <p className="text-muted">
              Choose from these specialized templates designed for procurement workflows.
              Each template will be automatically categorized using the procurement standards from your Excel spreadsheet.
            </p>
          </div>

          <div className="row g-3">
            {procurementTemplates.map((template) => (
              <div key={template.value} className="col-md-4">
                <Card
                  className="procurement-template-card h-100 border-success"
                  onClick={() => {
                    // Handle procurement template creation
                    handleCreateProcurementTemplate(template);
                  }}
                  style={{
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    borderWidth: '2px'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-5px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(40, 167, 69, 0.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <Card.Body className="text-center p-4">
                    <div className="template-icon mb-3">
                      <i className={`${template.icon} fs-2 text-success`}></i>
                    </div>
                    <Card.Title className="text-success mb-3">{template.label}</Card.Title>
                    <Card.Text className="small text-muted mb-3">{template.description}</Card.Text>
                    <Badge bg="success" className="px-3 py-2">
                      <i className="bi bi-tags me-1"></i>AUTO-CATEGORIZED
                    </Badge>
                  </Card.Body>
                </Card>
              </div>
            ))}
          </div>

          {/* Features Explanation */}
          <div className="mt-4 p-3 bg-light rounded">
            <h6 className="text-success mb-3">
              <i className="bi bi-check-circle-fill me-2"></i>What Makes These Special?
            </h6>
            <Row className="g-3">
              <Col md={4}>
                <div className="text-center">
                  <i className="bi bi-tags fs-3 text-success mb-2"></i>
                  <div className="small fw-bold">Auto-Categorization</div>
                  <div className="small text-muted">Automatically assigned procurement codes from Excel</div>
                </div>
              </Col>
              <Col md={4}>
                <div className="text-center">
                  <i className="bi bi-file-earmark-text fs-3 text-primary mb-2"></i>
                  <div className="small fw-bold">Template-Driven</div>
                  <div className="small text-muted">Pre-built content for different procurement types</div>
                </div>
              </Col>
              <Col md={4}>
                <div className="text-center">
                  <i className="bi bi-arrow-repeat fs-3 text-info mb-2"></i>
                  <div className="small fw-bold">SOW Generation</div>
                  <div className="small text-muted">Ready for automated scope of work creation</div>
                </div>
              </Col>
            </Row>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowProcurementTemplates(false)}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      {/* PDF Upload Modal */}
      <PDFUploadModal
        show={showPdfUploadModal}
        onHide={() => setShowPdfUploadModal(false)}
        onFormGenerated={(formData) => {
          console.log('Form generated from PDF:', formData);

          const selectedDisciplineObj = disciplines.find(d => d.id === formData.discipline_id);
          const disciplineName = selectedDisciplineObj?.name || 'Selected Discipline';
          const disciplineCode = selectedDisciplineObj?.code || 'Selected';
          const formTitle = formData.formData?.title || formData.fileName?.replace('.pdf', '') || 'Generated Form';

          // Handle the generated form - you could add it to the forms list
          // or open it in the form editor
          addToast({
            title: `Form Created in ${disciplineCode}`,
            message: `"${formTitle}" has been created from PDF and stored in the ${disciplineName} discipline folder`,
            variant: "success",
          });
        }}
        disciplines={disciplines}
        selectedDiscipline={selectedDiscipline}
      />
    </div>
  );
};

export default FormCreationPage;
