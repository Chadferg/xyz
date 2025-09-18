 // 🎯 SOW Creations Wizard - Step-by-Step AI-Powered Scope of Work Generation
// Features: Template selection, AI generation, draft management

import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Container, Row, Col, Alert, Spinner, Card, Badge, ProgressBar, InputGroup, Tabs, Tab, Accordion } from 'react-bootstrap';
import { Wand2, FileText, Target, Calendar, User, Building, Tag, Search, Globe, Zap, Save, ArrowRight, ArrowLeft, CheckCircle, Copy, Download } from 'lucide-react';

// Import custom CSS for Bootstrap overrides
import './01900-ScopeOfWorkModal.css';

// Import procurement category service (replaces hardcoded categories)
import procurementCategoryService from '../../../../services/procurementCategoryService.js';

// Import AI generation service for SOW content
import scopeOfWorkGenerationService from '../../../../services/scopeOfWorkGenerationService.js';

// Import procurement template service for auto-population
import ProcurementTemplateService from '../../../../services/procurementTemplateService.js';

// Import template management service for centralized template handling
import procurementService from '../../../../services/procurementService.js';

// Import document uploader component for AI context enhancement
// Temporarily disabled due to import issues
// import DocumentUploader from '../../../../components/DocumentUploader/DocumentUploader.jsx';

// Import Category Intelligence Panel
import CategoryIntelligencePanel from './CategoryIntelligencePanel.jsx';

// Use shared Supabase client instance
import supabase from '../../../../lib/supabaseClient.js';

const ENHANCEMENT_TEMPLATES = {
  equipment: `## Equipment Specifications
- Model: [Insert from Section 2.1 of manual]
- Capacity: [Load capacity from Section 3.2]
- Power Requirements: [Electrical specs from Section 4.5]
- Safety Ratings: [OSHA compliance from Section 9.3]`,

  safety: `## Safety Protocols
- Operator certification requirements
- Emergency shutdown procedures
- PPE requirements
- Hazardous material handling`,

  compliance: `## Compliance Requirements
- Local construction regulations
- Environmental protections
- Noise ordinance adherence`
};

// Enhanced Scope of Work Creation Modal with AI Assistance
// Features template selection, AI generation, and draft capabilities

/**
 * 🎯 SCOPE OF WORK CREATION WIZARD
 *
 * Step-by-step wizard with:
 * 1. Category Selection (from hierarchical Excel categories)
 * 2. Template Selection (from available templates in category)
 * 3. Content Generation (AI-powered with magic wand)
 * 4. Final Review & Save
 */

const ScopeOfWorkModal = ({ show, onHide, initialData = null, projects = [], users = [] }) => {
  // ============================================================================
  // VERBOSE LOGGING SETUP
  // ============================================================================
  console.log('🎯 [ScopeOfWorkModal] Component initialized with props:', { show, onHide, initialData, isEditMode: !!initialData });

  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  // Edit mode detection
  const isEditMode = Boolean(initialData);

  // Wizard Step Management
  const [activeStep, setActiveStep] = useState(isEditMode ? 'edit' : 'country');
  const [stepProgress, setStepProgress] = useState(isEditMode ? 100 : 15);

  // Country & Category & Template Selection
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [categoriesHierarchy, setCategoriesHierarchy] = useState({});
  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [sowTemplates, setSOWTemplates] = useState([]);
  const [templatesLoaded, setTemplatesLoaded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('en');

  // Template Management Integration
  const [newTemplateData, setNewTemplateData] = useState({
    name: '',
    description: '',
    content: '',
    category: '',
    features: []
  });
  const [isCreatingTemplate, setIsCreatingTemplate] = useState(false);

  // Effect to auto-progress to next step when country is selected
  useEffect(() => {
    if (selectedCountry && activeStep === 'country') {
      // Small delay for smoother UX
      setTimeout(() => {
        const nextStep = 'categories';
        setActiveStep(nextStep);
        setStepProgress(wizardSteps[nextStep].progress);
        console.log('🚀 Auto-progressing to categories step after country selection');
      }, 800);
    }
  }, [selectedCountry, activeStep]);

  // Effect to auto-progress to next step when category is selected
  useEffect(() => {
    if (selectedCategory && activeStep === 'categories') {
      // Small delay for smoother UX
      setTimeout(() => {
        const nextStep = 'templates';
        setActiveStep(nextStep);
        setStepProgress(wizardSteps[nextStep].progress);
        console.log('🚀 Auto-progressing to templates step after category selection');
      }, 800);
    }
  }, [selectedCategory, activeStep]);

  // Effect to auto-progress to draft creation after template selection
  useEffect(() => {
    if (selectedTemplate && activeStep === 'templates') {
      // Small delay for smoother UX
      setTimeout(() => {
        const nextStep = 'draft';
        setActiveStep(nextStep);
        setStepProgress(wizardSteps[nextStep].progress);
        console.log('🚀 Auto-progressing to draft creation step after template selection');
      }, 800);
    }
  }, [selectedTemplate, activeStep]);

  // Content Generation
  const [formData, setFormData] = useState({
    title: "",
    project_id: "",
    description: "",
    target_completion_date: "",
    assigned_to: "",
    scope_type: "purchase_order",
    content: "",
    draft_saved: false,
    // Line items section
    line_items: "",
    line_items_format: "markdown", // "markdown", "excel", "manual"
    line_items_data: [], // parsed line items
    // Additional context fields for AI generation
    reference_documents: [],
    reference_urls: [],
    additional_context: "",
    project_specifications: "",
    compliance_requirements: ""
  });

  // AI Generation Features
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSections, setGeneratedSections] = useState([]);
  const [enhancementMode, setEnhancementMode] = useState(false);

  // System State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [copySuccess, setCopySuccess] = useState(null);

  // References
  const [scopes, setScopes] = useState([]);
  // Projects comes from props
  // const [projects, setProjects] = useState([]);
  // const [users, setUsers] = useState([]);
  // Users comes from props

  // ============================================================================
  // STEP PROGRESS CONFIGURATION
  // ============================================================================

  const wizardSteps = {
    edit: { progress: 100, title: 'Edit SOW', icon: <FileText size={20} />, color: 'primary' },
    country: { progress: 15, title: 'Country Selection', icon: <Globe size={20} />, color: 'info' },
    categories: { progress: 30, title: 'Category Selection', icon: <Target size={20} />, color: 'primary' },
    templates: { progress: 50, title: 'Template Selection', icon: <FileText size={20} />, color: 'info' },
    draft: { progress: 65, title: 'Draft Creation', icon: <User size={20} />, color: 'secondary' },
    content: { progress: 80, title: 'AI Enhancement', icon: <Wand2 size={20} />, color: 'warning' },
    review: { progress: 100, title: 'Review & Save', icon: <CheckCircle size={20} />, color: 'success' }
  };

  const loadScopes = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('scope_of_work')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setScopes(data || []);
    } catch (error) {
      console.error('Error loading scopes:', error?.message || error?.details || 'Unknown error');

      // Provide more specific error message based on error type
      let errorMessage = 'Failed to load scopes of work';
      if (error?.message) {
        errorMessage = `Error loading scopes: ${error.message}`;
      } else if (error?.details) {
        errorMessage = `Database error: ${error.details}`;
      } else if (error?.code) {
        errorMessage = `Error (${error.code}): Please check your connection and try again`;
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };





  useEffect(() => {
    if (show) {
      loadScopes();
      loadCategories();

      // Initialize form data for edit mode
      if (isEditMode && initialData) {
        console.log('🔧 [ScopeOfWorkModal] Initializing edit mode with data:', initialData);
        setFormData({
          id: initialData.id,
          title: initialData.title || "",
          project_id: initialData.project_id || "",
          description: initialData.description || "",
          target_completion_date: initialData.target_completion_date || "",
          assigned_to: initialData.assigned_to || "",
          scope_type: initialData.scope_type || "purchase_order",
          content: initialData.content || "",
          status: initialData.status || "draft",
          priority: initialData.priority || "medium",
          category: initialData.category || "",
          draft_saved: false,
          reference_documents: [],
          reference_urls: [],
          additional_context: "",
          project_specifications: "",
          compliance_requirements: ""
        });
      } else {
        // Reset form for new SOW creation
        resetForm();
      }
    }
  }, [show, isEditMode, initialData, projects]);

  // Load categories on component mount
  const loadCategories = async () => {
    try {
      const categories = await procurementCategoryService.loadCategories(currentLanguage);
      setCategoriesHierarchy(categories);
      setCategoriesLoaded(true);
    } catch (error) {
      console.error('Failed to load categories:', error);
      setError('Failed to load procurement categories');
      setCategoriesLoaded(true); // Still mark as loaded to show fallback UI
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      project_id: "",
      status: "draft",
      priority: "medium",
      target_completion_date: "",
      assigned_to: "",
      scope_type: "purchase_order"
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Copy functionality
  const handleCopyToClipboard = async (content, successMessage) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopySuccess(successMessage);
      setTimeout(() => setCopySuccess(null), 3000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      setError('Failed to copy to clipboard. Please select and copy manually.');
      setTimeout(() => setError(null), 3000);
    }
  };

  // Download functionality
  const handleDownloadContent = (content, filename) => {
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setCopySuccess('Content downloaded successfully!');
      setTimeout(() => setCopySuccess(null), 3000);
    } catch (error) {
      console.error('Failed to download content:', error);
      setError('Failed to download content.');
      setTimeout(() => setError(null), 3000);
    }
  };

  // Initialize procurement template service
  const [procurementTemplateService, setProcurementTemplateService] = useState(null);

  useEffect(() => {
    const initTemplateService = async () => {
      try {
        const templateService = new ProcurementTemplateService();
        await templateService.initialize();
        setProcurementTemplateService(templateService);
        console.log('[ScopeOfWorkModal] Procurement template service initialized');
      } catch (error) {
        console.error('[ScopeOfWorkModal] Failed to initialize procurement template service:', error);
      }
    };

    if (show) {
      initTemplateService();
    }
  }, [show]);

  const handleSubmit = async (e) => {
    console.log('🔥 [SOW CREATE] handleSubmit function triggered', {
      timestamp: new Date().toISOString(),
      hasEvent: !!e,
      eventDefaultPrevented: e?.defaultPrevented,
      isLoadingState: isLoading,
      hasFormData: !!formData,
      formDataKeys: Object.keys(formData || {}),
      selectedCategory: selectedCategory,
      selectedSubCategory: selectedSubCategory,
      selectedTemplate: selectedTemplate?.name || 'No template',
      userAgent: navigator?.userAgent?.substring(0, 100)
    });

    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    console.log('🔥 [SOW CREATE] Step 1: Validation check start', {
      formDataTitle: formData.title,
      formDataDescription: formData.description?.substring(0, 100),
      selectedCategory: selectedCategory,
      selectedSubCategory: selectedSubCategory,
      selectedTemplate: selectedTemplate?.name
    });

    // Validate required fields before attempting database operation
    if (!formData.title || !formData.description) {
      console.error('💥 [SOW CREATE] Validation failed: Missing required fields', {
        hasTitle: !!formData.title,
        hasDescription: !!formData.description,
        validationTimestamp: new Date().toISOString()
      });
      setIsLoading(false);
      return;
    }

    console.log('✅ [SOW CREATE] Validation passed, proceeding with data preparation');

    try {
      console.log('🔥 [SOW CREATE] Step 2: Data preparation for database insertion', {
        rawFormDataKeys: Object.keys(formData).length,
        preparingScopeData: true,
        timestamp: new Date().toISOString()
      });

      // Separate database fields from AI context fields
      // AI context fields (used by magic wand) but not stored in database
      const {
        reference_documents,
        reference_urls,
        project_specifications,
        compliance_requirements,
        additional_context,
        // Database fields
        title,
        description,
        content,
        // Line items data - store in content field
        line_items,
        scope_type,
        priority,
        project_id,
        assigned_to,
        target_completion_date,
        category
      } = formData;

      // If line_items exists and isn't empty, append it to the content
      const enhancedContent = line_items ? `${content || ''}\n\n## Line Items\n\n${line_items}` : content;

      // Only database-compatible fields for insertion
      const scopeData = {
        title,
        description,
        content: enhancedContent,
        scope_type,
        priority,
        project_id: project_id || null,
        assigned_to: assigned_to || null,
        target_completion_date: target_completion_date || null,
        category: selectedSubCategory || selectedCategory,
        status: 'pending_approval', // Set status to indicate it needs approval
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // AI Context data (for debugging/troubleshooting)
      const aiContextData = {
        reference_documents,
        reference_urls,
        project_specifications,
        compliance_requirements,
        additional_context,
        line_items
      };

      console.log('📋 [SOW CREATE] AI Context data captured:', {
        hasReferenceDocs: !!reference_documents?.length,
        hasReferenceUrls: !!reference_urls,
        hasProjectSpecs: !!project_specifications,
        hasComplianceReqs: !!compliance_requirements,
        hasAdditionalContext: !!additional_context,
        hasLineItems: !!line_items,
        contextSizeBytes: JSON.stringify(aiContextData).length
      });

      console.log('🔥 [SOW CREATE] Filtered form data keys:', {
        originalFormDataKeys: Object.keys(formData).sort(),
        filteredFormDataKeys: Object.keys(scopeData).sort(),
        removedFields: ['generatedSections', 'lastGenerated', 'line_items'].filter(field => formData[field])
      });

      console.log('🔥 [SOW CREATE] Step 3: Prepared scope data for insertion', {
        scopeDataTitle: scopeData.title,
        scopeDataDescriptionLength: scopeData.description?.length || 0,
        scopeDataCategory: scopeData.category,
        scopeDataStatus: scopeData.status,
        scopeDataHasProject: !!scopeData.project_id,
        scopeDataHasAssignee: !!scopeData.assigned_to,
        scopeDataTargetDate: scopeData.target_completion_date,
        scopeDataCreatedAt: scopeData.created_at,
        scopeDataContentLength: scopeData.content?.length || 0,
        scopeDataTotalFields: Object.keys(scopeData).length,
        preparadoinTimestamp: new Date().toISOString()
      });

      console.log('🔥 [SOW CREATE] Step 4: Preparing database insertion', {
        tableName: 'scope_of_work',
        operationType: 'INSERT',
        insertionTimestamp: new Date().toISOString(),
        supabaseClientAvailable: !!supabase,
        supabaseUrl: supabase?.supabaseUrl ? 'configured' : 'missing',
        userAgent: navigator?.userAgent?.substring(0, 50)
      });

      let sowResult;
      console.log('🔥 [SOW CREATE] Step 5: Executing database insertion', {
        insertionStartTime: new Date().toISOString(),
        attemptingTable: 'scope_of_work',
        dataPayloadSize: JSON.stringify([scopeData]).length,
        dataFieldsCount: Object.keys(scopeData).length
      });

      console.log('🔥 [SOW CREATE] Step 5: Attempting database insertion with payload:', {
        payloadSize: JSON.stringify([scopeData]).length,
        scopeDataTitle: scopeData.title,
        scopeDataKeys: Object.keys(scopeData).sort(),
        hasRequiredFields: !!scopeData.title && !!scopeData.description
      });

      const { data, error } = await supabase
        .from('scope_of_work')
        .insert([scopeData])
        .select()
        .single();

      console.log('🔥 [SOW CREATE] Step 6: Raw database response received', {
        operationEndTime: new Date().toISOString(),
        hasData: !!data,
        hasError: !!error,
        dataKeys: data ? Object.keys(data) : null,
        errorKeys: error ? Object.keys(error) : null,
        supabaseResponseStatus: data?.id ? 'SUCCESS' : error ? `ERROR:${error.code}` : 'UNKNOWN'
      });

      // CRITICAL: Check if we actually got an error, even if it's not thrown
      if (error) {
        console.error('💥 [SOW CREATE] Step 7a: Explicit database error detected', {
          errorCode: error.code,
          errorMessage: error.message,
          errorDetails: error.details,
          errorHint: error.hint,
          supabaseError: error,
          timestamp: new Date().toISOString(),
          formDataState: {
            title: formData.title,
            hasDescription: !!formData.description,
            descriptionLength: formData.description?.length || 0
          },
          preparedDataState: {
            scopeDataTitle: scopeData.title,
            scopeDataKeysCount: Object.keys(scopeData).length,
            scopeDataProjectId: scopeData.project_id,
            scopeDataCategory: scopeData.category
          }
        });

        // Explicitly set error and prevent modal close
        setError(`Database Error: ${error.message || 'Unable to save SOW'}`);
        setIsLoading(false);
        return; // CRITICAL: Exit immediately, don't proceed to success logic
      }

      // Also check if data is null or has error inside
      if (!data || (data && !data.id)) {
        console.error('💥 [SOW CREATE] Step 7b: Database returned null/empty data or error code', {
          dataIsNull: !data,
          dataIdMissing: data ? !data.id : true,
          dataKeys: data ? Object.keys(data) : 'No data',
          timestamp: new Date().toISOString()
        });

        setError('Database Error: Unable to save SOW - no data returned');
        setIsLoading(false);
        return; // CRITICAL: Exit immediately, don't proceed to success logic
      }

      console.log('✅ [SOW CREATE] Step 7: Database insertion successful', {
        insertedRecordId: data?.id,
        insertedRecordTitle: data?.title,
        insertedRecordStatus: data?.status,
        createdAtTimestamp: data?.created_at,
        updatedAtTimestamp: data?.updated_at,
        successTimestamp: new Date().toISOString()
      });

      sowResult = data;
      setSuccess("Scope of work created successfully - submitted for approval");

      // Create project templates if this is a new SOW with a project
      console.log('🔥 [SOW CREATE] Step 8: Checking for project template creation', {
        hasProjectId: !!scopeData.project_id,
        hasProcurementTemplateService: !!procurementTemplateService,
        projectIdValue: scopeData.project_id,
        sowResultId: sowResult?.id
      });

      if (scopeData.project_id && procurementTemplateService) {
        console.log('🌟 [SOW CREATE] Creating project templates for new SOW', {
          sowId: sowResult?.id,
          projectId: scopeData.project_id,
          templateCreationStartTime: new Date().toISOString()
        });
        await procurementTemplateService.createProjectTemplates(scopeData.project_id);
        console.log('✅ [SOW CREATE] Project templates created successfully');
      }

      console.log('🔥 [SOW CREATE] Step 9: Refreshing scopes list and resetting form', {
        refreshScopesStartTime: new Date().toISOString(),
        willResetForm: true
      });

      await loadScopes();
      resetForm();

      console.log('🎉 [SOW CREATE] COMPLETE SUCCESS!', {
        finalTimestamp: new Date().toISOString(),
        totalProcessDuration: 'completed',
        sowCreatedWithId: sowResult?.id,
        sowTitle: sowResult?.title,
        modalWillClose: 'auto-close in 1.5 seconds'
      });
    } catch (error) {
      console.error('💥 [SOW CREATE] CRITICAL: handleSubmit error caught by outer catch block:', {
        error: error.message,
        errorCode: error.code,
        errorDetails: error.details,
        errorHint: error.hint,
        timestamp: new Date().toISOString(),
        stackTrace: error.stack?.substring(0, 500)
      });

      // Provide more specific error message based on error type
      let errorMessage = 'Failed to save scope of work';
      if (error?.message) {
        errorMessage = `Database error: ${error.message}`;
        console.log('🔍 [SOW CREATE] Using error.message:', error.message);
      } else if (error?.details) {
        errorMessage = `Database error: ${error.details}`;
        console.log('🔍 [SOW CREATE] Using error.details:', error.details);
      } else if (error?.code) {
        errorMessage = `Error (${error.code}): Please check your connection and try again`;
        console.log('🔍 [SOW CREATE] Using error.code:', error.code);
      }

      console.log('🚨 [SOW CREATE] About to set error:', errorMessage);
      setError(errorMessage);

      // CRITICAL: Clear any success state that might have been set
      setSuccess(null);
      console.log('🧹 [SOW CREATE] Cleared success state, error should now be visible');

      // Set loading to false
      setIsLoading(false);
      console.log('🔚 [SOW CREATE] Error handling complete, modal should stay open with error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (scope) => {
    setFormData({
      title: scope.title || "",
      project_id: scope.project_id || "",
      status: scope.status || "draft",
      priority: scope.priority || "medium",
      target_completion_date: scope.target_completion_date || "",
      assigned_to: scope.assigned_to || "",
      scope_type: scope.scope_type || "purchase_order"
    });
    setEditId(scope.id);
    setError(null);
    setSuccess(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this scope of work?")) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase
        .from('scope_of_work')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setSuccess("Scope of work deleted successfully");
      await loadScopes();
    } catch (error) {
      console.error('Error deleting scope:', error);
      setError('Failed to delete scope of work');
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = (scope) => {
    alert(`Viewing scope: ${scope.title}\n\nTitle: ${scope.title}\nProject: ${projects.find(p => p.id === scope.project_id)?.name || 'Unassigned'}\nStatus: ${scope.status}\nPriority: ${scope.priority}\nAssigned To: ${users.find(u => u.id === scope.assigned_to)?.full_name || 'Unassigned'}\nScope Type: ${scope.scope_type}`);
  };

  // ============================================================================
  // RENDER INTERFACE
  // ============================================================================

  const currentStep = wizardSteps[activeStep];

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      backdrop="static"
      keyboard={false}
      className="sow-wizard-modal"
    >
      {/* Clean Header - No Colors */}
      <Modal.Header closeButton className="text-black">
        <div className="w-100">
          <Modal.Title className="d-flex align-items-center justify-content-between mb-3" style={{ color: 'white' }}>
            <div className="d-flex align-items-center">
              {currentStep.icon}
              <span className="ms-2">SOW Creation Wizard</span>
            </div>
            <Badge bg="white" text={currentStep.color} style={{ color: currentStep.color }}>
              Step {Object.keys(wizardSteps).indexOf(activeStep) + 1}/6
            </Badge>
          </Modal.Title>

          {/* Progress Bar */}
          <ProgressBar
            now={currentStep.progress}
            variant={currentStep.color}
            className="mb-2 wizard-progress"
            style={{ height: '8px' }}
          />

          <div className="text-white-50 small d-flex justify-content-between">
            <span>{currentStep.title}</span>
            <span>{currentStep.progress}% Complete</span>
          </div>
        </div>
      </Modal.Header>

      <Modal.Body className="p-0">
        {/* Step Navigation */}
        <div className="step-navigation bg-light px-4 py-3 border-bottom">
          <Row className="g-2">
            {Object.entries(wizardSteps).map(([stepKey, step], index) => (
              <Col key={stepKey} className="text-center">
                <div className={`step-indicator ${activeStep === stepKey ? 'active' : ''} ${activeStep !== stepKey && Object.keys(wizardSteps).indexOf(activeStep) > index ? 'completed' : ''}`}>
                  <div className="step-icon">
                    {step.icon}
                  </div>
                  <div className="step-label small mt-1">
                    <strong>{step.title}</strong>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </div>

        <Container className="p-4">
          {copySuccess && <Alert variant="info" className="mb-3">{copySuccess}</Alert>}
          {error && <Alert variant="danger" className="mb-3">{error}</Alert>}
          {success && <Alert variant="success" className="mb-3">{success}</Alert>}

          {/* Step Content */}
          {activeStep === 'country' && (
            <CountrySelectionStep
              selectedCountry={selectedCountry}
              onCountrySelect={setSelectedCountry}
            />
          )}

          {/* Step Content */}
          {activeStep === 'edit' && (
            <EditSOWStep
              formData={formData}
              onFormDataChange={setFormData}
              projects={projects}
              users={users}
              onSubmit={async () => {
                setIsLoading(true);
                setError(null);
                setSuccess(null);

                try {
                  const { data, error } = await supabase
                    .from('scope_of_work')
                    .update({
                      title: formData.title,
                      description: formData.description,
                      content: formData.content,
                      scope_type: formData.scope_type,
                      status: formData.status,
                      priority: formData.priority,
                      target_completion_date: formData.target_completion_date || null,
                      project_id: formData.project_id || null,
                      assigned_to: formData.assigned_to || null,
                      updated_at: new Date().toISOString()
                    })
                    .eq('id', formData.id)
                    .select()
                    .single();

                  if (error) throw error;

                  setSuccess("Scope of work updated successfully!");
                  setTimeout(() => onHide(), 1500);
                } catch (error) {
                  console.error('Error updating SOW:', error);
                  setError(`Failed to update: ${error.message}`);
                } finally {
                  setIsLoading(false);
                }
              }}
              isLoading={isLoading}
            />
          )}

          {activeStep === 'categories' && (
            <CategorySelectionStep
              selectedCategory={selectedCategory}
              selectedSubCategory={selectedSubCategory}
              onCategorySelect={setSelectedCategory}
              onSubCategorySelect={setSelectedSubCategory}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              categoriesHierarchy={categoriesHierarchy}
              isLoading={!categoriesLoaded}
              currentLanguage={currentLanguage}
            />
          )}

          {activeStep === 'templates' && (
            <TemplateSelectionStep
              availableTemplates={availableTemplates}
              selectedTemplate={selectedTemplate}
              onTemplateSelect={setSelectedTemplate}
              selectedCategory={selectedCategory}
            />
          )}

          {activeStep === 'draft' && (
            <DraftCreationStep
              formData={formData}
              onFormDataChange={setFormData}
              selectedTemplate={selectedTemplate}
              selectedCategory={selectedCategory}
            />
          )}

          {activeStep === 'content' && (
            <ContentGenerationStep
              formData={formData}
              onFormDataChange={setFormData}
              selectedTemplate={selectedTemplate}
              isGenerating={isGenerating}
              error={error}
              success={success}
              onGenerate={async () => {
                setIsGenerating(true);
                setError(null);
                setSuccess(null);

                console.log('⚡ [AI Generation] Starting generation with draft content...');
                console.log('📝 Draft Data:', {
                  title: formData.title,
                  description: formData.description,
                  scope_type: formData.scope_type
                });

                try {
                  // Immediate feedback while generating
                  setFormData(prev => ({ ...prev, content: '**Generating content with AI...\n\n_This may take a few moments..._**' }));

      // Prepare enhanced generation parameters with detailed context - include line items
      const generationParams = {
        title: formData.title,
        description: formData.description,
        category: selectedCategory,
        categoryName: selectedCategory,
        subcategory: selectedSubCategory,
        scopeType: formData.scope_type || 'purchase_order',
        targetCompletionDate: formData.target_completion_date,
        template: selectedTemplate?.name || 'Standard Template',
        language: currentLanguage || 'en',
        // Add additional context for better AI results
        priority: formData.priority || 'medium',
        // Include any existing draft content as context
        existingContent: formData.content?.startsWith('**') ? null : formData.content,
        // Enhanced contextual information including line items data
        lineItems: formData.line_items || '',
        referenceUrls: formData.reference_urls || [],
        referenceDocuments: formData.reference_documents || [],
        projectSpecifications: formData.project_specifications || '',
        complianceRequirements: formData.compliance_requirements || '',
        additionalContext: formData.additional_context || ''
      };

      // Debug line items data to ensure it's being passed
      console.log('🔧 [AI Generation] Line items data being passed:', {
        lineItemsLength: (formData.line_items || '').length,
        lineItemsPreview: (formData.line_items || '').substring(0, 200),
        lineItemsIsEmpty: !(formData.line_items || '').trim()
      });

                  console.log('🚀 [AI Generation] Calling service with params:', generationParams);

                  // Call the AI generation service
                  console.log('🚀 [AI Generation] Calling scopeOfWorkGenerationService.generateScopeOfWork with params:', generationParams);

                  const generatedSOW = await scopeOfWorkGenerationService.generateScopeOfWork(generationParams);

                  console.log('📥 [AI Generation] Received response from AI service:', {
                    success: generatedSOW?.success,
                    hasContent: !!generatedSOW?.content,
                    hasSections: !!generatedSOW?.content?.sections,
                    sectionsCount: generatedSOW?.content?.sections?.length || 0,
                    metadata: generatedSOW?.metadata,
                    error: generatedSOW?.error
                  });

                  if (generatedSOW?.success && generatedSOW?.content?.sections) {
                    const generatedSections = generatedSOW.content.sections;

                    console.log('🔧 [AI Generation] Processing sections for display:', {
                      sections: generatedSections.map(s => ({ title: s.title, contentLength: s.content?.length || 0 }))
                    });

                    // Format the content immediately for display
                    const formattedContent = generatedSections
                      .map(section => `## ${section.title}\n\n${section.content}`)
                      .join('\n\n');

                    console.log('📝 [AI Generation] Formatted content:', {
                      formattedContentLength: formattedContent.length,
                      sectionsFormatted: generatedSections.length
                    });

                    // Ensure markdown table from editor is included with generated content
                    let finalContent = formattedContent;

                    // If there's a markdown table in the description, append it separately for parsing
                    if (formData.description && formData.description.includes('| Product Name')) {
                      // Append the original description to ensure markdown table is parsed
                      finalContent += '\n\n--- MARKDOWN TABLE DATA ---\n\n' + formData.description;
                    } else {
                      // Otherwise append the description normally
                      finalContent += '\n\n---\n\n' + (formData.description || '');
                    }

                    // Update form data with the new content - this triggers immediate re-render
                    const updatedFormData = {
                      ...formData,
                      content: finalContent,
                      generatedSections: generatedSections,
                      lastGenerated: new Date().toISOString()
                    };

                    console.log('💾 [AI Generation] Updating form data with generated content');
                    setFormData(updatedFormData);

                    // Update state for review step access
                    setGeneratedSections(generatedSections);

                    // Show success with content preview
                    const contentPreview = generatedSections[0]?.title || 'Content';
                    setSuccess(`✨ AI-enhanced content generated! Added ${generatedSections.length} sections including "${contentPreview}"`);

                    console.log('✅ [AI Generation] Success! Content updated and displayed:', {
                      sectionsCount: generatedSections.length,
                      wordCount: generatedSOW.metadata?.wordCount || 0,
                      contentLength: formattedContent.length
                    });

                  } else {
                    console.error('❌ [AI Generation] Invalid response format:', {
                      response: generatedSOW,
                      success: generatedSOW?.success,
                      content: generatedSOW?.content,
                      sections: generatedSOW?.content?.sections
                    });
                    throw new Error('Invalid AI generation response format');
                  }

                } catch (generationError) {
                  console.error('❌ [AI Generation] Failed:', generationError);

                  // Show the error directly in the content area for immediate feedback
                  setFormData(prev => ({
                    ...prev,
                    content: '**Generation Failed**\n\n❌ An error occurred while generating content:\n\n' +
                             `${generationError.message}\n\nPlease check your inputs and try again.`
                  }));

                  // Also show the error in the alert system
                  const errorMessage = generationError.message.includes('timeout')
                    ? 'Generation timed out - your request was too complex. Try simplifying the description.'
                    : generationError.message.includes('API')
                    ? 'AI service temporarily unavailable. Please try again in a moment.'
                    : `Generation failed: ${generationError.message}`;
                  setError(errorMessage);
                } finally {
                  setIsGenerating(false);
                  console.log('🔚 [AI Generation] Process complete');
                }
              }}
            />
          )}

          {activeStep === 'review' && (
            <ReviewStep
              formData={formData}
              selectedCategory={selectedCategory}
              selectedTemplate={selectedTemplate}
              projects={projects}
              users={users}
            />
          )}
        </Container>
      </Modal.Body>

      {/* Enhanced Footer Navigation */}
      <Modal.Footer className="justify-content-between bg-light">
        <div className="d-flex gap-2 align-items-center">
          {formData.draft_saved && (
            <Badge bg="info">
              <Save size={12} className="me-1" />
              Draft Saved
            </Badge>
          )}

          <Button
            variant={activeStep !== 'review' ? 'primary' : 'outline-primary'}
            size="sm"
            onClick={() => {
              // Save as draft logic
              setFormData(prev => ({ ...prev, draft_saved: true }));
              setSuccess('Progress saved as draft!');
            }}
          >
            <Save size={14} className="me-1" />
            Save Draft
          </Button>
        </div>

        <div className="d-flex gap-2">
          {/* Previous Button */}
          <Button
            variant="outline-secondary"
            onClick={() => {
              const steps = Object.keys(wizardSteps);
              const currentIndex = steps.indexOf(activeStep);
              console.log('Previous button clicked:', { activeStep, currentIndex, steps });
              if (currentIndex > 0) {
                const prevStep = steps[currentIndex - 1];
                console.log('Going to previous step:', prevStep);
                setActiveStep(prevStep);
                setStepProgress(wizardSteps[prevStep].progress);
              } else {
                console.log('Cannot go back: at first step');
              }
            }}
            disabled={false}
          >
            <ArrowLeft size={14} className="me-1" />
            Previous
          </Button>

          {/* Next/Complete Button */}
          <Button
            variant={activeStep === 'review' ? 'success' : 'primary'}
            onClick={async () => {
              if (activeStep === 'review') {
                try {
                  console.log('🔥 [SOW CREATE] Final Create SOW button clicked! Ready to submit', {
                    timestamp: new Date().toISOString(),
                    userAgent: navigator?.userAgent?.substring(0, 100),
                    url: window.location.href,
                    formHasTitle: !!formData.title,
                    formHasDescription: !!formData.description,
                    selectedCategory: selectedCategory,
                    selectedSubCategory: selectedSubCategory,
                    selectedTemplate: selectedTemplate?.name,
                    contentLength: formData.content?.length || 0,
                    hasReferenceDocuments: !!formData.reference_documents?.length,
                    hasProjectSpecs: !!formData.project_specifications,
                    hasComplianceReqs: !!formData.compliance_requirements,
                    hasAdditionalContext: !!formData.additional_context,
                    scope_type: formData.scope_type,
                    target_completion_date: formData.target_completion_date,
                    priority: formData.priority
                  });

                  // Actually create the SOW - pass proper event object
                  await handleSubmit({
                    preventDefault: () => {},
                    target: {
                      form: { checkValidity: () => true }
                    }
                  });

                  // Only reach here if handleSubmit succeeded
                  console.log('✅ [SOW CREATE] SOW submission completed successfully, closing modal');
                  setSuccess('Scope of Work created successfully!');
                  setTimeout(() => onHide(), 1500);
                } catch (handleError) {
                  console.error('💥 [SOW CREATE] SOW creation failed during final button click:', {
                    error: handleError.message,
                    errorStack: handleError.stack,
                    timestamp: new Date().toISOString(),
                    stepState: {
                      activeStep,
                      currentStep,
                      selectedCategory,
                      selectedSubCategory,
                      selectedTemplate: selectedTemplate?.name
                    },
                    formState: {
                      title: formData.title,
                      descriptionLength: formData.description?.length || 0,
                      scope_type: formData.scope_type
                    }
                  });

                  // Show the actual error from handleSubmit
                  if (handleError.message && !handleError.message.includes('Validation failed')) {
                    setError(`Failed to create SOW: ${handleError.message}`);
                  } else {
                    setError('Database error occurred. Please check the details above and try again.');
                  }
                }
                return;
              }

              // Special handling for country step - require country selection
              if (activeStep === 'country') {
                if (!selectedCountry) {
                  setError('Please select a country context before proceeding.');
                  return;
                }
                setError(null); // Clear any previous errors
              }

              // Special handling for categories step - require category selection
              if (activeStep === 'categories') {
                if (!selectedCategory) {
                  setError('Please select a category before proceeding.');
                  return;
                }
                setError(null); // Clear any previous errors
              }

              // Proceed to next step
              const steps = Object.keys(wizardSteps);
              const currentIndex = steps.indexOf(activeStep);
              if (currentIndex < steps.length - 1) {
                const nextStep = steps[currentIndex + 1];
                setActiveStep(nextStep);
                setStepProgress(wizardSteps[nextStep].progress);
              }
            }}
            disabled={(activeStep === 'country' && !selectedCountry) || (activeStep === 'categories' && !selectedCategory)}
          >
            {activeStep === 'review' ? (
              <>
                <CheckCircle size={14} className="me-1" />
                Create SOW
              </>
            ) : (
              <>
                Next Step
                <ArrowRight size={14} className="ms-1" />
              </>
            )}
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

// ============================================================================
// STEP COMPONENTS
// ============================================================================

/**
 * Step 1: Category Selection - Simple category selection from database
 */
const CategorySelectionStep = ({
  selectedCategory,
  searchTerm,
  onSearchChange,
  categoriesHierarchy = {},
  isLoading = false,
  onCategorySelect,
  currentLanguage = 'en'
}) => {
  const [filteredCategories, setFilteredCategories] = useState([]);

  // Update filtered categories when search term or categories change
  useEffect(() => {
    const filterCategories = async () => {
      let categoriesToShow = Object.values(categoriesHierarchy);

      // Sort categories alphabetically by code
      categoriesToShow.sort((a, b) => a.code.localeCompare(b.code));

      if (!searchTerm) {
        setFilteredCategories(categoriesToShow);
        return;
      }

      if (procurementCategoryService.searchCategories) {
        try {
          const searchResults = await procurementCategoryService.searchCategories(searchTerm);
          searchResults.sort((a, b) => a.code.localeCompare(b.code));
          setFilteredCategories(searchResults);
        } catch (error) {
          console.error('Search failed, showing filtered results:', error);
          setFilteredCategories(categoriesToShow);
        }
      } else {
        const filtered = categoriesToShow.filter(cat =>
          cat.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (cat.name && cat.name.toLowerCase().includes(searchTerm.toLowerCase()))
        );
        setFilteredCategories(filtered);
      }
    };

    filterCategories();
  }, [searchTerm, categoriesHierarchy]);

  // Loading state
  if (isLoading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" className="mb-3" />
        <div>Loading categories from database...</div>
      </div>
    );
  }

  // Empty state
  if (!Object.keys(categoriesHierarchy).length) {
    return (
      <Alert variant="warning" className="text-center">
        <Globe size={32} className="mb-2 d-block" />
        <strong>No categories available</strong>
        <p className="mb-0">Unable to load procurement categories. Please check your connection.</p>
      </Alert>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-4">
        <h4 className="mb-3">
          <Target size={24} className="text-dark me-2" />
          Select Procurement Category
        </h4>
        <p className="text-muted">
          Choose a procurement category to continue. This will determine available templates and AI assistance.
        </p>

        <InputGroup className="mb-4" style={{ maxWidth: '400px' }}>
          <InputGroup.Text>
            <Search size={16} />
          </InputGroup.Text>
          <Form.Control
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </InputGroup>
      </div>

      {/* Categories Grid */}
      <div>
        <h5 className="mb-3">Main Categories</h5>
        <Row className="g-3">
          {filteredCategories.map((category) => (
            <Col md={4} key={category.code} className="mb-3">
              <Card
                className={`category-card main-category-card h-100 ${selectedCategory === category.code ? 'border-primary shadow' : 'hover-border'}`}
                onClick={() => onCategorySelect(category.code)}
                style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
              >
                <Card.Body className="text-center p-4">
                  <Tag size={32} className="text-primary mb-3" />
                  <Card.Title className="mb-2">{category.code}</Card.Title>
                  <Card.Text className="small mb-2">{category.name}</Card.Text>
                  <Badge bg="secondary">
                    {Object.keys(category.subcategories || {}).length} sub-categories available
                  </Badge>
                </Card.Body>
                {selectedCategory === category.code && (
                  <div className="position-absolute top-0 end-0 p-2">
                    <CheckCircle size={20} className="text-secondary" />
                  </div>
                )}
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      {selectedCategory && (
        <Alert variant="success" className="mt-4">
          <strong>✅ Category Selected:</strong> <strong>{selectedCategory}</strong>
          <br />
          <small className="text-muted">Automatically proceeding to template selection in a moment...</small>
        </Alert>
      )}
    </div>
  );
};

/**
 * Step 2: Template Selection - Choose template within selected category
 */
const TemplateSelectionStep = ({ availableTemplates, selectedTemplate, onTemplateSelect, selectedCategory }) => {
  const [sowTemplates, setSOWTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [templatesError, setTemplatesError] = useState(null);

  // Load SOW templates from procurement service
  useEffect(() => {
    const loadSOWTemplates = async () => {
      try {
        setTemplatesLoading(true);
        setTemplatesError(null);

        console.log('📋 [TemplateSelectionStep] Loading SOW templates from procurement service...');

        // Initialize procurement service
        if (!procurementService.isInitialized()) {
          await procurementService.initialize();
        }

        // Load approved SOW templates
        const result = await procurementService.loadApprovedSOWTemplates();

        if (result.success) {
          setSOWTemplates(result.data);
          console.log('✅ [TemplateSelectionStep] Loaded', result.data.length, 'SOW templates');
        } else {
          console.warn('⚠️ [TemplateSelectionStep] Failed to load templates:', result.error);
          // Use fallback templates
          setSOWTemplates(procurementService.getFallbackTemplates());
          setTemplatesError(result.error);
        }
      } catch (error) {
        console.error('❌ [TemplateSelectionStep] Error loading templates:', error);
        // Use fallback templates
        setSOWTemplates(procurementService.getFallbackTemplates());
        setTemplatesError(error.message);
      } finally {
        setTemplatesLoading(false);
      }
    };

    loadSOWTemplates();
  }, []); // Only load once when component mounts

  const getUsageBadge = (usage) => {
    const variants = { High: 'success', Medium: 'warning', Low: 'secondary' };
    return <Badge bg={variants[usage]}>{usage} Usage</Badge>;
  };

  return (
    <div>
      <div className="mb-4">
        <h4 className="mb-3">
          <FileText size={24} className="text-info me-2" />
          Select Scope of Work Template {selectedCategory}
        </h4>
        <p className="text-muted">
          Choose from specialized Scope of Work templates optimized for professional services procurement.
          Each template includes industry-specific requirements and compliance standards.
        </p>
      </div>

      <Row className="g-3">
        {sowTemplates.map((template) => (
          <Col md={4} key={template.id} className="mb-3">
            <Card
              className={`template-card main-category-card h-100 ${selectedTemplate?.id === template.id ? 'border-info shadow-lg' : 'hover-border'}`}
              onClick={() => onTemplateSelect(template)}
              style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
            >
              <Card.Body className="text-center p-4">
                <FileText size={32} className="text-info mb-3" />
                <Card.Title className="mb-2">{template.name}</Card.Title>
                <Card.Text className="small mb-3">{template.description}</Card.Text>

                <div className="mb-3">
                  <div className="d-flex flex-wrap gap-1 justify-content-center mb-3">
                    {template.features.map((feature, index) => (
                      <Badge key={index} bg="light" text="dark" style={{ fontSize: '0.7rem' }}>
                        {feature}
                      </Badge>
                    ))}
                  </div>
                  {getUsageBadge(template.usage)}
                </div>

        <div className="d-flex align-items-center justify-content-center text-muted small">
          <Calendar size={12} className="me-1" />
          Updated {template.lastUpdated && !isNaN(new Date(template.lastUpdated)) ? new Date(template.lastUpdated).toLocaleDateString() : 'Unknown date'}
        </div>
              </Card.Body>
              {selectedTemplate?.id === template.id && (
                <div className="position-absolute top-0 end-0 p-2">
                  <CheckCircle size={20} className="text-info" />
                </div>
              )}
            </Card>
          </Col>
        ))}
      </Row>

      {selectedTemplate && (
        <Alert variant="success" className="mt-4">
          <strong>✓ Template Selected:</strong> "{selectedTemplate.name}"
          <br />
          <small className="text-muted">
            This template includes: {selectedTemplate.features.join(', ')}
          </small>
        </Alert>
      )}
    </div>
  );
};

/**
 * Step 3: Draft Creation - Create basic SOW details before AI enhancement
 */
const DraftCreationStep = ({ formData, onFormDataChange, selectedTemplate, selectedCategory }) => {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onFormDataChange(prev => ({ ...prev, [name]: value }));
  };

  const isFormValid = formData.title && formData.description;

  return (
    <div>
      <div className="mb-4">
        <h4 className="mb-3">
          <User size={24} className="text-secondary me-2" />
          Create Draft Content
        </h4>
        <p className="text-muted">
          Before using AI enhancement, let's create a basic draft SOW first. This gives the AI proper context to work with instead of generating content from scratch.
          Using template "{selectedTemplate?.name}" from {selectedCategory} category.
        </p>
      </div>

      <Card className="border-secondary">
        <Card.Header>
          <h6 className="mb-0 text-secondary">
            <FileText size={16} className="me-2" />
            Basic Draft Information
          </h6>
        </Card.Header>
        <Card.Body className="p-4">
          <Row className="g-3">
            <Col md={8}>
              <Form.Group>
                <Form.Label>SOW Title *</Form.Label>
                <Form.Control
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Equipment Procurement for Production Line Expansion"
                  isInvalid={!formData.title}
                  className="form-control-lg"
                />
                <Form.Control.Feedback type="invalid">
                  Title is required to proceed
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>SOW Type</Form.Label>
                <Form.Select
                  name="scope_type"
                  value={formData.scope_type}
                  onChange={handleInputChange}
                  size="lg"
                >
                  <option value="purchase_order">Purchase Order</option>
                  <option value="work_order">Work Order</option>
                  <option value="service_order">Service Order</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Target Completion Date</Form.Label>
                <Form.Control
                  type="date"
                  name="target_completion_date"
                  value={formData.target_completion_date}
                  onChange={handleInputChange}
                  size="lg"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Priority Level</Form.Label>
                <Form.Select
                  name="priority"
                  value={formData.priority || "medium"}
                  onChange={handleInputChange}
                  size="lg"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={12}>
              <Form.Group>
                <Form.Label>Description & Requirements *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={6}
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Please describe what you need to accomplish. Include:

• What deliverables or outcomes are expected
• What services or materials are needed
• Any specific requirements or constraints
• Key objectives of this procurement

This description will provide context for AI enhancement in the next step."
                  isInvalid={!formData.description}
                  className="form-control-lg"
                />
                <Form.Control.Feedback type="invalid">
                  Description is required to proceed - this helps AI understand what you need
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Draft Preview */}
      {(formData.title || formData.description) && (
        <Card className="mt-4 border-info">
          <Card.Header>
            <h6 className="mb-0 text-info">
              <FileText size={16} className="me-2" />
              Draft Preview
            </h6>
          </Card.Header>
          <Card.Body>
            <Row className="g-3">
              <Col md={6}>
                <span className="text-muted">Title:</span><br />
                <strong>{formData.title || 'Not provided'}</strong>
              </Col>
              <Col md={6}>
                <span className="text-muted">Type:</span><br />
                <Badge bg="primary">{(formData.scope_type || 'purchase_order').replace('_', ' ')}</Badge>
              </Col>
              <Col md={12}>
                <span className="text-muted">Description:</span><br />
                <p className="mt-1">{formData.description || 'No description provided'}</p>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {!isFormValid && (
        <Alert variant="warning" className="mt-4">
          <User size={16} className="me-2" />
          <strong>Complete the draft first:</strong> Please fill in the SOW title and description.
          This base information is crucial for the AI enhancement in the next step.
        </Alert>
      )}

      {isFormValid && (
        <Alert variant="success" className="mt-4">
          <CheckCircle size={16} className="me-2" />
          <strong>Draft complete!</strong> You have enough information to proceed to AI enhancement.
          The AI will use this draft as context to generate comprehensive content.
        </Alert>
      )}
    </div>
  );
};

/**
 * Step 4: Content Generation - AI-powered content creation with magic wand
 */
/**
 * Step 4: Content Generation - AI-powered content creation with magic wand
 */
function ContentGenerationStep({ formData, onFormDataChange, selectedTemplate, isGenerating, error, success, onGenerate }) {
  // ============================================================================
  // VERBOSE LOGGING FOR COMPONENT INITIALIZATION
  // ============================================================================
  console.log('🔧 [ContentGenerationStep] Component initialized with props:', {
    selectedTemplate: selectedTemplate ? selectedTemplate.name : 'No template',
    isGenerating,
    formDataTitle: formData.title || 'No title',
    formDataDescriptionLength: formData.description ? formData.description.length : 0
  });

  const [activeSection, setActiveSection] = useState('details');
  const [copySuccess, setCopySuccess] = useState(null);

  const handleInputChange = (e) => {
    console.log('📝 [ContentGenerationStep] Input change detected:', {
      field: e.target.name,
      valueLength: e.target.value.length
    });
    const { name, value } = e.target;
    onFormDataChange(prev => ({ ...prev, [name]: value }));
  };

  // Copy functionality
  const handleCopyToClipboard = async (content, successMessage) => {
    try {
      console.log('📋 [Copy] Attempting to copy content to clipboard...');
      await navigator.clipboard.writeText(content);
      setCopySuccess(successMessage);
      setTimeout(() => setCopySuccess(null), 3000);
      console.log('✅ [Copy] Content successfully copied to clipboard');
    } catch (error) {
      console.error('❌ [Copy] Failed to copy to clipboard:', error);
      // Fallback method for older browsers
      try {
        const textArea = document.createElement('textarea');
        textArea.value = content;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopySuccess(successMessage);
        setTimeout(() => setCopySuccess(null), 3000);
        console.log('✅ [Copy] Content successfully copied using fallback method');
      } catch (fallbackError) {
        console.error('❌ [Copy] Fallback copy method also failed:', fallbackError);
        setCopySuccess('Failed to copy to clipboard. Please select and copy manually.');
        setTimeout(() => setCopySuccess(null), 5000);
      }
    }
  };

  // Download functionality
  const handleDownloadContent = (content, filename) => {
    try {
      console.log('📥 [Download] Attempting to download content...');
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.display = 'none'; // Hide the link
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setCopySuccess('Content downloaded successfully!');
      setTimeout(() => setCopySuccess(null), 3000);
      console.log('✅ [Download] Content successfully downloaded');
    } catch (error) {
      console.error('❌ [Download] Failed to download content:', error);
      setCopySuccess('Failed to download content.');
      setTimeout(() => setCopySuccess(null), 3000);
    }
  };

  const sections = [
    { id: 'details', label: 'Basic Details', icon: <User size={16} /> },
    { id: 'requirements', label: 'Requirements', icon: <Building size={16} /> },
    { id: 'line_items', label: 'Line Items', icon: <Tag size={16} /> },
    { id: 'context', label: 'Context & References', icon: <FileText size={16} /> },
    { id: 'schedule', label: 'Schedule & Timeline', icon: <Calendar size={16} /> }
  ];

  return (
    <div>
      <div className="mb-4">
        <h4 className="mb-3">
          <Wand2 size={24} className="text-warning me-2" />
          Generate Content with AI
        </h4>
        <p className="text-muted">
          Using template "{selectedTemplate?.name}", we'll help generate comprehensive SOW content with AI assistance.
          Fill in the key details below and let AI do the rest!
        </p>
      </div>

      {/* Display Error and Success Messages */}
      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" className="mb-3">
          {success}
        </Alert>
      )}
      {copySuccess && (
        <Alert variant="info" className="mb-3">
          {copySuccess}
        </Alert>
      )}

      {/* Section Tabs */}
      <Tabs activeKey={activeSection} onSelect={setActiveSection} className="mb-4">
        {sections.map((section) => (
          <Tabs.Tab
            key={section.id}
            eventKey={section.id}
            title={<>{section.icon} <span className="ms-2">{section.label}</span></>}
          >
            <Card className="border-0 shadow-sm">
              <Card.Body className="p-4">
                {section.id === 'details' && (
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>SOW Title *</Form.Label>
                        <Form.Control
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          placeholder="e.g., Equipment Procurement for Production Line"
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Type</Form.Label>
                        <Form.Select
                          name="scope_type"
                          value={formData.scope_type}
                          onChange={handleInputChange}
                        >
                          <option value="purchase_order">Purchase Order</option>
                          <option value="work_order">Work Order</option>
                          <option value="service_order">Service Order</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Target Completion Date</Form.Label>
                        <Form.Control
                          type="date"
                          name="target_completion_date"
                          value={formData.target_completion_date}
                          onChange={handleInputChange}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Project</Form.Label>
                        <Form.Control
                          type="text"
                          name="project_name"
                          placeholder="Optional: Associated project"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                )}

                {section.id === 'requirements' && (
                  <Form.Group>
                    <Form.Label>Key Requirements</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={4}
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe the main requirements, deliverables, and outcomes..."
                    />
                  </Form.Group>
                )}

                {section.id === 'line_items' && (
                  <Card>
                    <Card.Header>
                      <h6 className="mb-0">
                        <Tag size={16} className="me-2" />
                        Line Items & Structured Data
                      </h6>
                    </Card.Header>
                    <Card.Body>
                      <Alert variant="info" className="mb-4">
                        <Tag size={16} className="me-2" />
                        <strong>Paste your pricing table or line items here</strong>
                        <p className="mb-0 mt-2 small">
                          This data will be included with the AI-generated content. You can paste Excel data, markdown tables, or other structured lists of products, lubricants, equipment, or services with their quantities, prices, and specifications.
                        </p>
                      </Alert>

                      <Form.Group>
                        <Form.Label>Line Items & Pricing Data</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={12}
                          name="line_items"
                          value={formData.line_items}
                          onChange={handleInputChange}
                          placeholder="Paste your line items data here. Examples:

## Lubricants Required (Bi-weekly)
| Product Name | Type | Viscosity Grade | Quantity | Unit Price | Total | Schedule |
|-------------|------|----------------|----------|------------|-------|----------|
| Shell Rotella T5 15W-40 | Engine Oil | SAE 15W-40 | 200 L | $12.50 | $2,500 | Week 1 & 3 |
| Mobil Delvac 1300 15W-40 | Engine Oil | SAE 15W-40 | 150 L | $13.75 | $2,062.50 | Week 2 & 4 |
| Castrol GTX 5W-30 | Engine Oil | SAE 5W-30 | 100 L | $9.80 | $980 | As required |
| Chevron Havoline Pro DS 5W-30 | Engine Oil | SAE 5W-30 | 125 L | $11.20 | $1,400 | Monthly Order |
| Penrite MC-E 5W-40 | Engine Oil | SAE 5W-40 | 75 L | $14.30 | $1,072.50 | $11,014.50 |

Or simple list format:
• Shell Rotella T5 15W-40 - Engine Oil - 200L - $12.50/L - $2,500
• Mobil Delvac 1300 15W-40 - Engine Oil - 150L - $13.75/L - $2,062.50
• Castrol GTX 5W-30 - Engine Oil - 100L - $9.80/L - $980
• Chevron Havoline Pro DS 5W-30 - Engine Oil - 125L - $11.20/L - $1,400

This information will be incorporated into the Scope of Work content automatically."
                          className="font-monospace"
                        />
                        <Form.Text className="text-muted">
                          <strong>Tips:</strong>
                          • Copy-paste directly from Excel or Google Sheets
                          • Include product names, quantities, prices, and specifications
                          • Markdown tables are supported and will be rendered properly
                          • This data will be appended to your AI-generated content
                        </Form.Text>
                      </Form.Group>

                      {/* Preview of current line items */}
                      {formData.line_items && (
                        <div className="mt-4">
                          <h6 className="text-muted mb-3">📋 Preview:</h6>
                          <div className="bg-light p-3 rounded border" style={{ fontSize: '12px', whiteSpace: 'pre-wrap' }}>
                            {formData.line_items.length > 200
                              ? formData.line_items.substring(0, 200) + '...'
                              : formData.line_items}
                          </div>
                          <small className="text-muted">
                            {formData.line_items.length > 200 && 'Showing preview of first 200 characters.'}
                          </small>
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                )}

                {section.id === 'context' && (
                  <>
                    <Alert variant="info" className="mb-4">
                      <FileText size={16} className="me-2" />
                      <strong>Enhanced Context for AI Generation</strong>
                      <p className="mb-0 mt-2 small">
                        Upload reference documents from local drive, SharePoint, OneDrive, or Google Drive, and provide additional context to help the AI generate more accurate and comprehensive SOW content.
                        This information will be used to enhance the AI's understanding of your specific requirements.
                      </p>
                    </Alert>

                    {/* Document Uploader - Temporarily disabled */}
                    <div className="alert alert-warning mb-4">
                      <strong>Document Upload Temporarily Disabled</strong>
                      <p className="mb-0 mt-2 small">
                        Document upload functionality will be restored in a future update. You can still add manual specifications in the text fields below.
                      </p>
                    </div>

                    <Row className="g-3">
                      <Col md={12}>
                        <Form.Group>
                          <Form.Label>Reference URLs</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={3}
                            name="reference_urls"
                            value={Array.isArray(formData.reference_urls) ? formData.reference_urls.join('\n') : formData.reference_urls}
                            onChange={(e) => {
                              const urls = e.target.value.split('\n').filter(url => url.trim());
                              handleInputChange({ target: { name: 'reference_urls', value: urls } });
                            }}
                            placeholder="Enter reference URLs (one per line):&#10;https://example.com/product-specs&#10;https://vendor.com/technical-documentation&#10;https://compliance-guide.com/regulations"
                          />
                          <Form.Text className="text-muted">
                            Add URLs to product specifications, technical documentation, compliance guides, or vendor information that should inform the SOW generation.
                          </Form.Text>
                        </Form.Group>
                      </Col>

                      <Col md={12}>
                        <Form.Group>
                          <Form.Label>Project Specifications</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={4}
                            name="project_specifications"
                            value={formData.project_specifications}
                            onChange={handleInputChange}
                            placeholder="Enter specific technical requirements, standards, or project-specific details:&#10;&#10;• Equipment must meet ISO 9001 standards&#10;• Compatible with existing infrastructure&#10;• Energy efficiency requirements&#10;• Capacity and performance specifications&#10;• Installation and commissioning requirements"
                          />
                          <Form.Text className="text-muted">
                            Detailed technical specifications, standards, and project-specific requirements that should be included in the SOW.
                          </Form.Text>
                        </Form.Group>
                      </Col>

                      <Col md={12}>
                        <Form.Group>
                          <Form.Label>Compliance Requirements</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={3}
                            name="compliance_requirements"
                            value={formData.compliance_requirements}
                            onChange={handleInputChange}
                            placeholder="Enter compliance, regulatory, or safety requirements:&#10;&#10;• OSHA safety compliance&#10;• Local building codes and permits&#10;• Environmental regulations&#10;• Industry-specific certifications&#10;• Quality assurance standards"
                          />
                          <Form.Text className="text-muted">
                            Regulatory, safety, environmental, and compliance requirements that must be addressed in the SOW.
                          </Form.Text>
                        </Form.Group>
                      </Col>

                      <Col md={12}>
                        <Form.Group>
                          <Form.Label>Additional Context</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={4}
                            name="additional_context"
                            value={formData.additional_context}
                            onChange={handleInputChange}
                            placeholder="Provide any additional context, constraints, or important information:&#10;&#10;• Budget constraints or cost considerations&#10;• Timeline constraints or critical deadlines&#10;• Stakeholder requirements&#10;• Risk factors or mitigation needs&#10;• Integration with existing systems&#10;• Training and support requirements"
                          />
                          <Form.Text className="text-muted">
                            Any additional context, constraints, background information, or special considerations that should inform the SOW generation.
                          </Form.Text>
                        </Form.Group>
                      </Col>
                    </Row>

                    {/* Enhanced Context Summary */}
                    {((formData.reference_documents && formData.reference_documents.length > 0) || 
                      formData.reference_urls?.length > 0 || 
                      formData.project_specifications || 
                      formData.compliance_requirements || 
                      formData.additional_context) && (
                      <Card className="mt-4 border-success">
                        <Card.Header>
                          <h6 className="mb-0 text-success">
                            <CheckCircle size={16} className="me-2" />
                            Enhanced Context Summary
                          </h6>
                        </Card.Header>
                        <Card.Body>
                          <Row className="g-2">
                            {formData.reference_documents && formData.reference_documents.length > 0 && (
                              <Col md={6}>
                                <Badge bg="success" className="me-2">
                                  {formData.reference_documents.length} Document{formData.reference_documents.length !== 1 ? 's' : ''} Uploaded
                                </Badge>
                              </Col>
                            )}
                            {formData.reference_urls && formData.reference_urls.length > 0 && (
                              <Col md={6}>
                                <Badge bg="info" className="me-2">
                                  {formData.reference_urls.length} Reference URL{formData.reference_urls.length !== 1 ? 's' : ''}
                                </Badge>
                              </Col>
                            )}
                            {formData.project_specifications && (
                              <Col md={6}>
                                <Badge bg="primary" className="me-2">
                                  Project Specifications Added
                                </Badge>
                              </Col>
                            )}
                            {formData.compliance_requirements && (
                              <Col md={6}>
                                <Badge bg="warning" className="me-2">
                                  Compliance Requirements Added
                                </Badge>
                              </Col>
                            )}
                            {formData.additional_context && (
                              <Col md={6}>
                                <Badge bg="secondary" className="me-2">
                                  Additional Context Added
                                </Badge>
                              </Col>
                            )}
                          </Row>
                          <div className="mt-3 text-muted small">
                            This enhanced contextual information (including uploaded documents) will be used to generate more accurate, comprehensive SOW content tailored to your specific requirements.
                          </div>
                        </Card.Body>
                      </Card>
                    )}
                  </>
                )}

                {section.id === 'schedule' && (
                  <Alert variant="info">
                    <Globe size={16} className="me-2" />
                    Schedule information will be generated automatically based on the requirements and completion date.
                  </Alert>
                )}
              </Card.Body>
            </Card>
          </Tabs.Tab>
        ))}
      </Tabs>

      {/* AI Generation Button */}
      <div className="text-center">
        <Button
          size="lg"
          variant="warning"
          onClick={onGenerate}
          disabled={isGenerating || !formData.title}
          className="px-5 py-3"
        >
          {isGenerating ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Generating Content with AI...
            </>
          ) : (
            <>
              <Wand2 size={20} className="me-2" />
              Generate Content with Magic Wand
            </>
          )}
        </Button>
        {!formData.title && (
          <div className="text-muted small mt-2">
            Please fill in the SOW title first
          </div>
        )}
      </div>

      {/* Generation Preview */}
      {(formData.title || formData.description) && (
        <Card className="mt-4 border-warning">
          <Card.Header>
            <h6 className="mb-0 text-warning">
              <Zap size={16} className="me-2" />
              AI Generation Preview
            </h6>
          </Card.Header>
          <Card.Body>
            <Row className="g-3">
              {formData.title && (
                <Col md={6}>
                  <span className="text-muted">Title:</span><br />
                  <strong>{formData.title}</strong>
                </Col>
              )}
              {formData.scope_type && (
                <Col md={6}>
                  <span className="text-muted">Type:</span><br />
                  <Badge bg="primary">{formData.scope_type.replace('_', ' ')}</Badge>
                </Col>
              )}
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* AI Generated Content Display */}
      {formData.content && (
        <Card className="mt-4 border-success">
          <Card.Header>
            <h6 className="mb-0 text-success">
              <Zap size={16} className="me-2" />
              AI Generated Scope of Work Content
            </h6>
          </Card.Header>
          <Card.Body>
            <Alert variant="success" className="mb-3">
              <CheckCircle size={14} className="me-2" />
              Content successfully generated! Review it below or proceed to the final review step.
            </Alert>
            <div className="bg-light p-4 rounded" style={{ maxHeight: '300px', overflow: 'auto', whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '14px', lineHeight: '1.5' }}>
              {formData.content.split('\n').map((line, i) => (
                <div key={i} className={line.startsWith('##') ? 'fw-bold text-primary mb-2 mt-3' : line.trim() === '' ? 'mb-1' : 'text-dark'}>
                  {line}
                </div>
              ))}
            </div>
            <div className="text-start mt-3 border-top pt-3">
              <div className="d-flex align-items-center justify-content-between">
                <small className="text-muted">
                  Click "Next Step" to proceed to final review, or regenerate content as needed.
                </small>
                <div className="d-flex gap-2">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => handleCopyToClipboard(formData.content, "Content copied to clipboard successfully!")}
                    disabled={!formData.content}
                  >
                    <Copy size={14} className="me-1" />
                    Copy Content
                  </Button>
                  <Button
                    variant="outline-success"
                    size="sm"
                    onClick={() => {
                      const filename = `${formData.title || 'Scope-of-Work'}.txt`;
                      handleDownloadContent(formData.content, filename);
                    }}
                    disabled={!formData.content}
                  >
                    <Download size={14} className="me-1" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  );
};

/**
 * Step 4: Review & Save - Final review before creation
 */
const ReviewStep = ({ formData, selectedCategory, selectedTemplate, projects, users }) => {
  return (
    <div>
      <div className="mb-4">
        <h4 className="mb-3">
          <CheckCircle size={24} className="text-success me-2" />
          Review & Create Scope of Work
        </h4>
        <p className="text-muted">
          Review all details before creating your Scope of Work. You can still go back to make changes.
        </p>
      </div>

      {/* Summary Cards */}
      <Row className="g-3 mb-4">
        <Col md={4}>
          <Card className="text-center border-primary">
            <Card.Body>
              <Tag size={32} className="text-primary mb-2" />
              <h6>Category</h6>
              <strong>{selectedCategory}</strong>
              <p className="small text-muted mb-0">Hierarchical classification</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center border-info">
            <Card.Body>
              <FileText size={32} className="text-info mb-2" />
              <h6>Template</h6>
              <strong>{selectedTemplate?.name}</strong>
              <p className="small text-muted mb-0">Pre-built template</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center border-success">
            <Card.Body>
              <Globe size={32} className="text-success mb-2" />
              <h6>Status</h6>
              <Badge bg="success">Ready to Create</Badge>
              <p className="small text-muted mb-0">Ready for generation</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Details Review */}
      <Card className="border-success">
        <Card.Header>
          <h6 className="mb-0">
            <Building size={16} className="me-2" />
            Scope Details & Generated Content
          </h6>
        </Card.Header>
        <Card.Body>
          <Row className="g-3">
            <Col md={6}>
              <strong>Title:</strong><br />
              {formData.title || 'No title provided'}
            </Col>
            <Col md={6}>
              <strong>Type:</strong><br />
              {formData.scope_type.replace('_', ' ') || 'Not specified'}
            </Col>
            <Col md={6}>
              <strong>Target Date:</strong><br />
              {formData.target_completion_date ? new Date(formData.target_completion_date).toLocaleDateString() : 'No date set'}
            </Col>
            <Col md={6}>
              <strong>Project:</strong><br />
              {formData.project_id ? 'Project Assigned' : 'No project'}
            </Col>
          </Row>

                    {formData.description && (
            <>
              <hr />
              <strong>Description:</strong>
              <p className="mt-2">{formData.description}</p>
            </>
          )}

          {formData.line_items && (
            <>
              <hr />
              <strong>Line Items:</strong>
              <p className="mt-2">{formData.line_items}</p>
            </>
          )}

          {formData.content && (
            <>
              <hr />
              <strong>Generated Content:</strong>
              <div className="mt-2 bg-light p-3 rounded" style={{ maxHeight: '200px', overflow: 'auto' }}>
                {formData.content.split('\n').map((line, i) => (
                  <div key={i}>{line || ' '}</div>
                ))}
              </div>
            </>
          )}
        </Card.Body>
      </Card>

      {/* Success Message */}
      <Alert variant="success" className="mt-4">
        <CheckCircle size={16} className="me-2" />
        <strong>All set!</strong> Your Scope of Work is ready to create. Click "Create SOW" to complete the process.
      </Alert>
    </div>
  );
};

/**
 * Step 1: Country Selection - Set regional compliance context
 */
const CountrySelectionStep = ({ selectedCountry, onCountrySelect }) => {
  const countries = [
    {
      code: 'ZA',
      name: 'South Africa',
      flag: '🇿🇦',
      description: 'Primary market - requires full compliance with ZAR regulations, OHSA compliance controls',
      compliance: 'Strict OHSA compliance required',
      maturity: 'High'
    },
    {
      code: 'GN',
      name: 'Guinea',
      flag: '🇬🇳',
      description: 'West African economy - requires compliance with regional African standards and regulations',
      compliance: 'Regional African compliance standards',
      maturity: 'Medium'
    },
    {
      code: 'SA',
      name: 'Saudi Arabia',
      flag: '🇸🇦',
      description: 'Middle Eastern technology hub - requires Sharia compliance and GCC regulatory standards',
      compliance: 'Sharia and GCC compliance required',
      maturity: 'High'
    }
  ];

  const getMaturityBadge = (maturity) => {
    const variants = { High: 'success', Medium: 'warning', Low: 'secondary' };
    return <Badge bg={variants[maturity]}>{maturity} Maturity</Badge>;
  };

  return (
    <div>
      <div className="mb-4">
        <h4 className="mb-3">
          <Globe size={24} className="text-info me-2" />
          Select Country Context
        </h4>
        <p className="text-muted">
          Choose the target country/region to ensure compliance requirements, templates, and regulatory references are correctly applied.
          This selection will determine the compliance framework used throughout the procurement process.
        </p>
      </div>

      {/* Country Cards */}
      <Row className="g-3">
        {countries.map((country) => (
          <Col md={4} key={country.code} className="mb-3">
            <Card
              className={`country-card h-100 ${selectedCountry === country.code ? 'border-info shadow-lg' : 'hover-border'}`}
              onClick={() => onCountrySelect(country.code)}
              style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
            >
              <Card.Body className="text-center p-4">
                <div className="mb-3" style={{ fontSize: '48px' }}>
                  {country.flag}
                </div>
                <Card.Title className="mb-2">{country.code}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">{country.name}</Card.Subtitle>
                <Card.Text className="small mb-3">{country.description}</Card.Text>

                <div className="d-flex flex-column gap-2">
                  <Badge bg="outline-primary" className="text-primary">
                    {country.compliance}
                  </Badge>
                  {getMaturityBadge(country.maturity)}
                </div>
              </Card.Body>
              {selectedCountry === country.code && (
                <div className="position-absolute top-0 end-0 p-2">
                  <CheckCircle size={20} className="text-info" />
                </div>
              )}
            </Card>
          </Col>
        ))}
      </Row>

      {/* Compliance Summary */}
      {selectedCountry && (() => {
        const selectedCountryData = countries.find(c => c.code === selectedCountry);
        return (
          <div className="mt-4">
            <Alert variant="info" className="text-center">
              <Globe size={16} className="me-2" />
              <strong>Selected: {selectedCountryData.name} ({selectedCountry})</strong>
              <br />
              <small className="mt-2 d-block">
                ⚠️ This will apply {selectedCountryData.compliance} requirements throughout the procurement process.
                Templates and AI assistance will be tailored for this region.
              </small>
            </Alert>

            <Card className="border-info mt-3">
              <Card.Header>
                <h6 className="mb-0 text-info">
                  <Building size={16} className="me-2" />
                  Regional Compliance Features
                </h6>
              </Card.Header>
              <Card.Body>
                <Row className="g-3">
                  <Col md={6}>
                    <Card className="bg-light">
                      <Card.Body className="py-2">
                        <strong className="small">Templates:</strong>
                        <p className="mb-0 small">Pre-configured for regional requirements</p>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={6}>
                    <Card className="bg-light">
                      <Card.Body className="py-2">
                        <strong className="small">AI Compliance:</strong>
                        <p className="mb-0 small">Automatic requirement integration</p>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={6}>
                    <Card className="bg-light">
                      <Card.Body className="py-2">
                        <strong className="small">Validation Rules:</strong>
                        <p className="mb-0 small">Country-specific approval workflows</p>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={6}>
                    <Card className="bg-light">
                      <Card.Body className="py-2">
                        <strong className="small">Legal References:</strong>
                        <p className="mb-0 small">Regional law and regulation citations</p>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            <Alert variant="success" className="mt-3">
              <CheckCircle size={16} className="me-2" />
              <strong>Ready to proceed!</strong> Your selection will ensure all procurement documents comply with {selectedCountryData.name} regulations.
              Automatically progressing to category selection in a moment...
            </Alert>
          </div>
        );
      })()}

      {!selectedCountry && (
        <Alert variant="info" className="mt-4">
          <Globe size={16} className="me-2" />
          <strong>Select a country context</strong> to continue. This is required for proper compliance and regulatory compliance assurance.
        </Alert>
      )}
    </div>
  );
};

/**
 * Edit SOW Step - Simple form for editing existing SOW
 */
const EditSOWStep = ({ formData, onFormDataChange, projects, users, onSubmit, isLoading }) => {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onFormDataChange(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div>
      <div className="mb-4">
        <h4 className="mb-3">
          <FileText size={24} className="text-primary me-2" />
          Edit Scope of Work
        </h4>
        <p className="text-muted">
          Edit the purchase order text and details. Changes will be saved directly to the database.
        </p>
      </div>

      <Card className="border-primary">
        <Card.Header>
          <h6 className="mb-0 text-primary">
            <FileText size={16} className="me-2" />
            SOW Details
          </h6>
        </Card.Header>
        <Card.Body className="p-4">
          <Row className="g-3">
            <Col md={8}>
              <Form.Group>
                <Form.Label>Title *</Form.Label>
                <Form.Control
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter SOW title"
                  size="lg"
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Type</Form.Label>
                <Form.Select
                  name="scope_type"
                  value={formData.scope_type}
                  onChange={handleInputChange}
                  size="lg"
                >
                  <option value="purchase_order">Purchase Order</option>
                  <option value="work_order">Work Order</option>
                  <option value="service_order">Service Order</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  size="lg"
                >
                  <option value="draft">Draft</option>
                  <option value="pending_approval">Pending Approval</option>
                  <option value="approved">Approved</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Priority</Form.Label>
                <Form.Select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  size="lg"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Target Completion Date</Form.Label>
                <Form.Control
                  type="date"
                  name="target_completion_date"
                  value={formData.target_completion_date}
                  onChange={handleInputChange}
                  size="lg"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Project</Form.Label>
                <Form.Select
                  name="project_id"
                  value={formData.project_id || ""}
                  onChange={handleInputChange}
                  size="lg"
                >
                  <option value="">No Project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Assigned To</Form.Label>
                <Form.Select
                  name="assigned_to"
                  value={formData.assigned_to || ""}
                  onChange={handleInputChange}
                  size="lg"
                >
                  <option value="">Unassigned</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.full_name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={12}>
              <Form.Group>
                <Form.Label>Description *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter SOW description and requirements"
                  className="form-control-lg"
                />
              </Form.Group>
            </Col>
            <Col md={12}>
              <Form.Group>
                <Form.Label>Purchase Order Text / Content</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={12}
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  placeholder="Enter the detailed purchase order content, terms, conditions, and specifications..."
                  className="form-control-lg"
                  style={{ fontFamily: 'monospace', fontSize: '14px' }}
                />
                <Form.Text className="text-muted">
                  Edit the purchase order text directly. This is the main content that will be included in the SOW.
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Action Buttons */}
      <div className="d-flex justify-content-between mt-4">
        <div>
          <Badge bg="info" className="me-2">
            <Calendar size={12} className="me-1" />
            Last Updated: {formData.updated_at ? new Date(formData.updated_at).toLocaleDateString() : 'Never'}
          </Badge>
          <Badge bg="secondary">
            <Tag size={12} className="me-1" />
            Category: {formData.category || 'None'}
          </Badge>
        </div>
        <Button
          variant="success"
          size="lg"
          onClick={onSubmit}
          disabled={isLoading || !formData.title || !formData.description}
          className="px-4"
        >
          {isLoading ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Updating...
            </>
          ) : (
            <>
              <Save size={16} className="me-2" />
              Update SOW
            </>
          )}
        </Button>
      </div>

      {/* Validation Alert */}
      {(!formData.title || !formData.description) && (
        <Alert variant="warning" className="mt-3">
          <strong>Required Fields:</strong> Please fill in both the title and description before saving.
        </Alert>
      )}
    </div>
  );
};

export default ScopeOfWorkModal;
