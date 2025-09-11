// 🎯 SOW Creations Wizard - Step-by-Step AI-Powered Scope of Work Generation
// Features: Template selection, AI generation, draft management

import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Container, Row, Col, Alert, Spinner, Card, Badge, ProgressBar, InputGroup, Tabs, Tab, Accordion } from 'react-bootstrap';
import { Wand2, FileText, Target, Calendar, User, Building, Tag, Search, Globe, Zap, Save, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';

// Import custom CSS for Bootstrap overrides
import './01900-ScopeOfWorkModal.css';

// Import procurement category service (replaces hardcoded categories)
import procurementCategoryService from '../../../../services/procurementCategoryService.js';

// Import AI generation service for SOW content
import scopeOfWorkGenerationService from '../../../../services/scopeOfWorkGenerationService.js';

// Import procurement template service for auto-population
import ProcurementTemplateService from '../../../../services/procurementTemplateService.js';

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

const ScopeOfWorkModal = ({ show, onHide, initialData = null }) => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  // Wizard Step Management
  const [activeStep, setActiveStep] = useState('categories');
  const [stepProgress, setStepProgress] = useState(20);

  // Category & Template Selection
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [categoriesHierarchy, setCategoriesHierarchy] = useState({});
  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('en');

  // Effect to auto-progress to next step when both category and subcategory are selected
  useEffect(() => {
    if (selectedCategory && selectedSubCategory && activeStep === 'categories') {
      // Small delay for smoother UX
      setTimeout(() => {
        const nextStep = 'templates';
        setActiveStep(nextStep);
        setStepProgress(wizardSteps[nextStep].progress);
        console.log('🚀 Auto-progressing to templates step after category/subcategory selection');
      }, 800);
    }
  }, [selectedCategory, selectedSubCategory, activeStep]);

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
    draft_saved: false
  });

  // AI Generation Features
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSections, setGeneratedSections] = useState([]);
  const [enhancementMode, setEnhancementMode] = useState(false);

  // System State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // References
  const [scopes, setScopes] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  // ============================================================================
  // STEP PROGRESS CONFIGURATION
  // ============================================================================

  const wizardSteps = {
    categories: { progress: 25, title: 'Category Selection', icon: <Target size={20} />, color: 'primary' },
    templates: { progress: 40, title: 'Template Selection', icon: <FileText size={20} />, color: 'info' },
    draft: { progress: 55, title: 'Draft Creation', icon: <User size={20} />, color: 'secondary' },
    content: { progress: 75, title: 'AI Enhancement', icon: <Wand2 size={20} />, color: 'warning' },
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

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error loading projects:', error?.message || error?.details || 'Unknown error');

      // Provide more specific error message based on error type
      let errorMessage = 'Failed to load projects';
      if (error?.message) {
        errorMessage = `Error loading projects: ${error.message}`;
      } else if (error?.details) {
        errorMessage = `Database error: ${error.details}`;
      } else if (error?.code) {
        errorMessage = `Error (${error.code}): Please check your connection and try again`;
      }

      setError(errorMessage);
    }
  };

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('personnel_records')
        .select('user_id as id, full_name, email')
        .order('full_name');

      if (error) {
        // Fallback to user_management table
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('user_management')
          .select('user_id as id, email')
          .order('email');

        if (!fallbackError) {
          const usersWithNames = fallbackData.map(user => ({
            ...user,
            full_name: user.email.split('@')[0] || 'Unknown User'
          }));
          setUsers(usersWithNames || []);
          return;
        }
      }

      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  useEffect(() => {
    if (show) {
      loadProjects();
      loadUsers();
      loadScopes();
      loadCategories();
    }
  }, [show]);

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
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Sanitize form data to convert empty strings to null for UUID and date fields
      const scopeData = {
        ...formData,
        project_id: formData.project_id || null,
        assigned_to: formData.assigned_to || null,
        target_completion_date: formData.target_completion_date || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        // Add procurement category information
        category: selectedSubCategory || selectedCategory,
        status: 'pending_approval' // Set status to indicate it needs approval
      };

      let sowResult;
      const { data, error } = await supabase
        .from('scope_of_work')
        .insert([scopeData])
        .select()
        .single();

      if (error) throw error;
      sowResult = data;
      setSuccess("Scope of work created successfully - submitted for approval");

      // Create project templates if this is a new SOW with a project
      if (scopeData.project_id && procurementTemplateService) {
        console.log('[ScopeOfWorkModal] Creating project templates for new SOW');
        await procurementTemplateService.createProjectTemplates(scopeData.project_id);
      }

      await loadScopes();
      resetForm();
    } catch (error) {
      console.error('Error saving scope:', error?.message || error?.details || 'Unknown error');

      // Provide more specific error message based on error type
      let errorMessage = 'Failed to save scope of work';
      if (error?.message) {
        errorMessage = `Error saving scope: ${error.message}`;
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
              Step {Object.keys(wizardSteps).indexOf(activeStep) + 1}/5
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
          {error && <Alert variant="danger" className="mb-3">{error}</Alert>}
          {success && <Alert variant="success" className="mb-3">{success}</Alert>}

          {/* Step Content */}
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

                  // Prepare enhanced generation parameters with detailed context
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
                    existingContent: formData.content?.startsWith('**') ? null : formData.content
                  };

                  console.log('🚀 [AI Generation] Calling service with params:', generationParams);

                  // Call the AI generation service
                  const generatedSOW = await scopeOfWorkGenerationService.generateScopeOfWork(generationParams);

                  if (generatedSOW?.success && generatedSOW?.content?.sections) {
                    const generatedSections = generatedSOW.content.sections;

                    // Format the content immediately for display
                    const formattedContent = generatedSections
                      .map(section => `## ${section.title}\n\n${section.content}`)
                      .join('\n\n');

                    // Update form data with the new content - this triggers immediate re-render
                    const updatedFormData = {
                      ...formData,
                      content: formattedContent,
                      generatedSections: generatedSections,
                      lastGenerated: new Date().toISOString()
                    };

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
                    throw new Error('Invalid AI generation response format');
                  }

                } catch (error) {
                  console.error('❌ [AI Generation] Failed:', error);

                  // Show the error directly in the content area for immediate feedback
                  setFormData(prev => ({
                    ...prev,
                    content: '**Generation Failed**\n\n❌ An error occurred while generating content:\n\n' +
                             `${error.message}\n\nPlease check your inputs and try again.`
                  }));

                  // Also show the error in the alert system
                  const errorMessage = error.message.includes('timeout')
                    ? 'Generation timed out - your request was too complex. Try simplifying the description.'
                    : error.message.includes('API')
                    ? 'AI service temporarily unavailable. Please try again in a moment.'
                    : `Generation failed: ${error.message}`;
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
                  // Handle final SOW creation
                  console.log('Creating SOW with data:', { formData, selectedCategory, selectedTemplate });
                  setSuccess('Scope of Work created successfully!');

                  // Actually create the SOW
                  await handleSubmit({ preventDefault: () => {} });

                  // Close modal after success
                  setTimeout(() => onHide(), 1500);
                } catch (error) {
                  console.error('SOW creation failed:', error);
                  setError('Failed to create Scope of Work. Please try again.');
                }
                return;
              }

              // Special handling for categories step - require both selections
              if (activeStep === 'categories') {
                if (!selectedCategory || !selectedSubCategory) {
                  setError('Please select both a main category and sub-category before proceeding.');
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
            disabled={activeStep === 'categories' && (!selectedCategory || !selectedSubCategory)}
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
 * Step 1: Category Selection - Browse hierarchical Excel categories from database
 */
const CategorySelectionStep = ({
  selectedCategory,
  selectedSubCategory,
  onCategorySelect,
  onSubCategorySelect,
  searchTerm,
  onSearchChange,
  categoriesHierarchy = {},
  isLoading = false
}) => {
  const [filteredCategories, setFilteredCategories] = useState([]);

  // Update filtered categories when search term or categories change
  useEffect(() => {
    const filterCategories = async () => {
      let categoriesToShow = Object.values(categoriesHierarchy);

      // Sort categories alphabetically by code
      categoriesToShow.sort((a, b) => a.code.localeCompare(b.code));

      // Fix subcategory counts
      categoriesToShow = categoriesToShow.map(category => ({
        ...category,
        count: category.count || 0
      }));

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

  const selectedCategoryData = selectedCategory ? categoriesHierarchy[selectedCategory] : null;
  const selectedSubCategoryList = selectedCategoryData?.subcategories || {};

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
          {selectedCategory ? 'Select Sub-Category' : 'Select Procurement Category'}
        </h4>
        <p className="text-muted">
          {selectedCategory ?
            `Select a sub-category within ${selectedCategoryData.name} for more specific template options.` :
            'Choose a main category from our hierarchical procurement system (imported from Excel).'
          }
        </p>
        {selectedCategory && (
          <Badge bg="secondary" className="mb-3">
            <ArrowLeft size={12} className="me-1" style={{ cursor: 'pointer' }}
              onClick={() => {
                onCategorySelect(null);
                onSubCategorySelect(null);
              }} />
            Back to Main Categories: {selectedCategory} - {selectedCategoryData.name}
          </Badge>
        )}
      </div>

      {!selectedCategory && (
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
      )}

      {/* Categories Grid */}
      {!selectedCategory && (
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
                      {Object.keys(category.subcategories).length} sub-categories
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
      )}

      {selectedCategory && (
        <div>
          <h5 className="mb-3">Sub-Categories for {selectedCategoryData.name}</h5>
          <Row className="g-3">
            {Object.entries(selectedSubCategoryList).map(([code, subcategory]) => (
              <Col md={4} key={code} className="mb-3">
                <Card
                  className={`category-card h-100 ${selectedSubCategory === code ? 'border-info shadow' : 'hover-border'}`}
                  onClick={() => onSubCategorySelect(code)}
                  style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                >
                  <Card.Body className="text-center p-4">
                    <Tag size={28} className="text-dark mb-3" />
                    <Card.Title className="mb-2 h6">{code}</Card.Title>
                    <Card.Text className="small mb-3">{subcategory.name}</Card.Text>
                    <Badge bg="secondary">
                      {subcategory.count} templates
                    </Badge>
                  </Card.Body>
                  {selectedSubCategory === code && (
                    <div className="position-absolute top-0 end-0 p-2">
                      <CheckCircle size={18} className="text-info" />
                    </div>
                  )}
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {selectedCategory && selectedSubCategory && (
        <Alert variant="success" className="mt-4">
          <strong>✅ Selection Complete:</strong><br />
          Main Category: <strong>{selectedCategory}</strong> - {selectedCategoryData.name}<br />
          Sub-Category: <strong>{selectedSubCategory}</strong> - {selectedSubCategoryList[selectedSubCategory].name}<br />
          <small className="text-muted">Ready to proceed to template selection.</small>
        </Alert>
      )}

      {selectedCategory && !selectedSubCategory && (
        <Alert variant="info" className="mt-4">
          <strong>📋 Main Category Selected:</strong> {selectedCategory} - {selectedCategoryData.name}<br />
          <small className="text-muted">Now select a sub-category to continue.</small>
        </Alert>
      )}
    </div>
  );
};

/**
 * Step 2: Template Selection - Choose template within selected category
 */
const TemplateSelectionStep = ({ availableTemplates, selectedTemplate, onTemplateSelect, selectedCategory }) => {
  const mockTemplates = [
    { id: '1', name: 'Standard Purchase Order', description: 'Generic purchase order template with standard clauses', usage: 'High', lastUpdated: '2025-01-15' },
    { id: '2', name: 'Equipment Procurement', description: 'Specialized template for equipment and machinery procurement', usage: 'Medium', lastUpdated: '2025-01-12' },
    { id: '3', name: 'Service Agreement', description: 'Template for professional and consulting services', usage: 'High', lastUpdated: '2025-01-18' },
    { id: '4', name: 'Construction Materials', description: 'Template for bulk construction materials and supplies', usage: 'Low', lastUpdated: '2025-01-10' }
  ];

  const getUsageBadge = (usage) => {
    const variants = { High: 'success', Medium: 'warning', Low: 'secondary' };
    return <Badge bg={variants[usage]}>{usage}</Badge>;
  };

  return (
    <div>
      <div className="mb-4">
        <h4 className="mb-3">
          <FileText size={24} className="text-info me-2" />
          Select Template ({selectedCategory} Category)
        </h4>
        <p className="text-muted">
          Choose from available templates specifically curated for the {selectedCategory} category.
          Templates include pre-built clauses and sections.
        </p>
      </div>

      <Row className="g-3">
        {mockTemplates.map((template) => (
          <Col md={6} key={template.id}>
            <Card
              className={`template-card h-100 ${selectedTemplate?.id === template.id ? 'border-info shadow-lg' : 'hover-border'}`}
              onClick={() => onTemplateSelect(template)}
              style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
            >
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <h6 className="mb-0">{template.name}</h6>
                  {getUsageBadge(template.usage)}
                </div>
                <p className="text-muted small mb-3">{template.description}</p>

                <div className="d-flex align-items-center text-muted small">
                  <Calendar size={14} className="me-1" />
                  Updated {new Date(template.lastUpdated).toLocaleDateString()}
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {selectedTemplate && (
        <Alert variant="success" className="mt-4">
          <strong>✓ Template Selected:</strong> "{selectedTemplate.name}" - {selectedTemplate.description}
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
function ContentGenerationStep({ formData, onFormDataChange, selectedTemplate, isGenerating, onGenerate }) {
  const [activeSection, setActiveSection] = useState('details');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onFormDataChange(prev => ({ ...prev, [name]: value }));
  };

  const sections = [
    { id: 'details', label: 'Basic Details', icon: <User size={16} /> },
    { id: 'requirements', label: 'Requirements', icon: <Building size={16} /> },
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
            <div className="text-end mt-3">
              <small className="text-muted">
                Click "Next Step" to proceed to final review, or regenerate content as needed.
              </small>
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

export default ScopeOfWorkModal;
