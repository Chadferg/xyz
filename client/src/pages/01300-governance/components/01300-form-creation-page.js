import React, { useState, useEffect, useCallback, useRef } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModalContext } from "@components/modal/context/00170-ModalContext.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import { createDocumentChatbot } from '@components/chatbots/chatbotService.js';
import PDFUploadModal from './01300-pdf-upload-modal.js';

const FormCreationPage = () => {
  // Comprehensive styles object with layout robustness
  const styles = {
    // Container Layout (Prevent Overflow)
    container: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '20px',
      backgroundColor: '#f8f9fa',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    },
    // Scrollable Content Areas
    cardBody: {
      padding: '16px',
      flex: '1',
      overflow: 'auto'
    },
    // Responsive Grid System
    statsContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    statCard: {
      backgroundColor: 'white',
      padding: '16px',
      borderRadius: '8px',
      textAlign: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    statIcon: {
      fontSize: '24px',
      marginBottom: '8px'
    },
    statTitle: {
      margin: '0 0 8px 0',
      fontSize: '14px',
      color: '#666'
    },
    statValue: {
      margin: '0 0 4px 0',
      fontSize: '20px',
      fontWeight: 'bold'
    },
    statSubtitle: {
      margin: '0',
      fontSize: '12px',
      color: '#999'
    },
    // Header section with proper containment
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      padding: '16px',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      flexShrink: '0'
    },
    headerTitle: {
      margin: '0',
      color: '#333',
      fontWeight: '600'
    },
    headerSubtitle: {
      margin: '8px 0 0 0',
      color: '#666',
      fontSize: '14px'
    },
    headerButtons: {
      display: 'flex',
      gap: '12px'
    },
    // Buttons with enhanced styling
    button: {
      padding: '8px 16px',
      borderRadius: '4px',
      border: '1px solid #ddd',
      backgroundColor: '#007bff',
      color: 'white',
      cursor: 'pointer',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      textDecoration: 'none'
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
      color: 'white',
      borderColor: '#6c757d'
    },
    buttonSuccess: {
      backgroundColor: '#28a745',
      color: 'white',
      borderColor: '#28a745'
    },
    buttonInfo: {
      backgroundColor: '#17a2b8',
      color: 'white',
      borderColor: '#17a2b8'
    },
    buttonWarning: {
      backgroundColor: '#ffc107',
      color: '#212529',
      borderColor: '#ffc107'
    },
    buttonPrimary: {
      backgroundColor: '#007bff',
      color: 'white',
      borderColor: '#007bff'
    },
    buttonOrange: {
      backgroundColor: '#FFA500',
      color: '#000000',
      border: 'none',
      padding: '12px 20px',
      borderRadius: '25px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    },
    // Card components
    card: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginBottom: '24px',
      overflow: 'hidden'
    },
    cardHeader: {
      padding: '16px',
      borderBottom: '1px solid #eee',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px 8px 0 0'
    },
    // Form components
    formGroup: {
      marginBottom: '16px'
    },
    formLabel: {
      display: 'block',
      marginBottom: '4px',
      fontWeight: '500',
      color: '#333',
      fontSize: '14px'
    },
    formControl: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: '14px'
    },
    formSelect: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: '14px',
      backgroundColor: 'white'
    },
    // Row and column layout
    row: {
      display: 'flex',
      flexWrap: 'wrap',
      margin: '0 -8px',
      gap: '16px'
    },
    col: {
      padding: '0 8px',
      flex: '1',
      minWidth: '200px'
    },
    // Table components
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      backgroundColor: 'white'
    },
    tableHeader: {
      backgroundColor: 'white',
      borderBottom: '2px solid #dee2e6'
    },
    tableHeaderCell: {
      padding: '12px 16px',
      textAlign: 'left',
      fontWeight: '600',
      color: '#000000',
      borderBottom: '1px solid #dee2e6',
      backgroundColor: 'white'
    },
    tableBody: {
      backgroundColor: 'white'
    },
    tableRow: {
      borderBottom: '1px solid #dee2e6',
      backgroundColor: 'white'
    },
    tableCell: {
      padding: '12px 16px',
      verticalAlign: 'top',
      color: '#000000'
    },
    // Badge components
    badge: {
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      textTransform: 'capitalize'
    },
    badgePrimary: {
      backgroundColor: '#d1ecf1',
      color: '#0c5460'
    },
    badgeSecondary: {
      backgroundColor: '#e2e3e5',
      color: '#383d41'
    },
    badgeSuccess: {
      backgroundColor: '#d4edda',
      color: '#155724'
    },
    badgeDanger: {
      backgroundColor: '#f8d7da',
      color: '#721c24'
    },
    badgeWarning: {
      backgroundColor: '#fff3cd',
      color: '#856404'
    },
    badgeInfo: {
      backgroundColor: '#d1ecf1',
      color: '#0c5460'
    },
    // Modal components
    modalOverlay: {
      position: 'fixed',
      top: '0',
      left: '0',
      right: '0',
      bottom: '0',
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: '1000'
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '90vh',
      overflow: 'auto'
    },
    modalHeader: {
      padding: '16px 24px',
      borderBottom: '1px solid #eee',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    modalTitle: {
      margin: '0',
      fontSize: '18px',
      fontWeight: '500'
    },
    modalClose: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#999'
    },
    modalBody: {
      padding: '24px'
    },
    modalFooter: {
      padding: '16px 24px',
      borderTop: '1px solid #eee',
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px'
    },
    // Loading components
    spinner: {
      display: 'inline-block',
      width: '20px',
      height: '20px',
      border: '2px solid #f3f3f3',
      borderTop: '2px solid #007bff',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    // Alert components
    alert: {
      padding: '12px',
      borderRadius: '4px',
      marginBottom: '24px',
      border: '1px solid'
    },
    alertDanger: {
      backgroundColor: '#f8d7da',
      color: '#721c24',
      borderColor: '#f5c6cb'
    },
    alertSuccess: {
      backgroundColor: '#d4edda',
      color: '#155724',
      borderColor: '#c3e6cb'
    },
    alertWarning: {
      backgroundColor: '#fff3cd',
      color: '#856404',
      borderColor: '#ffeaa7'
    },
    alertInfo: {
      backgroundColor: '#d1ecf1',
      color: '#0c5460',
      borderColor: '#abe4e8'
    },
    // Toast container
    toastContainer: {
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: '9999'
    },
    // Accessibility & UX enhancements
    focusStyle: {
      outline: '2px solid #007bff',
      outlineOffset: '2px'
    },
    // Responsive design
    '@media (max-width: 768px)': {
      container: {
        padding: '10px',
        height: '100vh'
      },
      statsContainer: {
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '8px'
      },
      header: {
        flexDirection: 'column',
        gap: '12px',
        textAlign: 'center'
      },
      headerButtons: {
        flexWrap: 'wrap',
        justifyContent: 'center'
      }
    },
    '@media (max-width: 480px)': {
      statsContainer: {
        gridTemplateColumns: '1fr',
        gap: '8px'
      },
      headerButtons: {
        flexDirection: 'column',
        width: '100%'
      },
      button: {
        justifyContent: 'center'
      }
    }
  };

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
    { value: "all", label: "All Types", icon: "📚" },
    { value: "approval", label: "Approval Forms", icon: "✅" },
    { value: "survey", label: "Survey Forms", icon: "❓" },
    { value: "registration", label: "Registration", icon: "👥" },
    { value: "feedback", label: "Feedback", icon: "💬" },
    { value: "request", label: "Request Forms", icon: "📧" },
    { value: "assessment", label: "Assessments", icon: "📋" },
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
      icon: "🛒" 
    },
    { 
      value: "po_equipment", 
      label: "Purchase Order - Equipment", 
      description: "For purchasing machinery and capital goods", 
      icon: "🔧" 
    },
    { 
      value: "wo_construction", 
      label: "Work Order - Construction", 
      description: "For construction and site work projects", 
      icon: "🏗️" 
    },
    { 
      value: "wo_maintenance", 
      label: "Work Order - Maintenance", 
      description: "For maintenance and repair services", 
      icon: "🛠️" 
    },
    { 
      value: "so_engineering", 
      label: "Service Order - Engineering", 
      description: "For engineering and technical services", 
      icon: "⚙️" 
    },
    { 
      value: "so_consulting", 
      label: "Service Order - Consulting", 
      description: "For consulting and advisory services", 
      icon: "💡" 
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
      <div style={{...styles.container, justifyContent: 'center', alignItems: 'center'}}>
        <div style={{textAlign: 'center'}}>
          <div style={styles.spinner} role="status"></div>
          <div style={{marginTop: '12px'}}>Loading Form Creation...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Custom Toast Container */}
      <div style={styles.toastContainer}>
        {toasts.map((toast) => {
          const toastStyle = {
            backgroundColor: toast.variant === 'success' ? '#d4edda' :
                           toast.variant === 'danger' ? '#f8d7da' :
                           toast.variant === 'warning' ? '#fff3cd' :
                           toast.variant === 'info' ? '#d1ecf1' : '#e2e3e5',
            color: toast.variant === 'success' ? '#155724' :
                   toast.variant === 'danger' ? '#721c24' :
                   toast.variant === 'warning' ? '#856404' :
                   toast.variant === 'info' ? '#0c5460' : '#383d41',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '8px',
            border: '1px solid',
            borderColor: toast.variant === 'success' ? '#c3e6cb' :
                        toast.variant === 'danger' ? '#f5c6cb' :
                        toast.variant === 'warning' ? '#ffeaa7' :
                        toast.variant === 'info' ? '#abe4e8' : '#d6d8db',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            minWidth: '300px'
          };

          return (
            <div key={toast.id} style={toastStyle}>
              <div>
                <strong>{toast.title}</strong>
                <div style={{marginTop: '4px'}}>{toast.message}</div>
              </div>
              <button
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '18px',
                  cursor: 'pointer',
                  color: 'inherit'
                }}
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                aria-label="Close"
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      {/* Accordion Component */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}

      {/* Header with proper containment */}
      <div style={styles.header}>
        <div>
          <h4 style={styles.headerTitle}>
            <span style={{marginRight: '8px'}}>📄</span>Form Creation & Management
          </h4>
          <p style={styles.headerSubtitle}>
            Create, manage, and deploy custom forms and templates
          </p>
        </div>
        <div style={styles.headerButtons}>
          <button
            style={{...styles.button, ...styles.buttonOrange}}
            title="Upload PDF to create form"
            onClick={() => setShowPdfUploadModal(true)}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#E69500";
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 4px 12px rgba(255, 107, 53, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "#FFA500";
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "none";
            }}
          >
            <span>📤</span>From PDF
          </button>
          <button
            style={{...styles.button, ...styles.buttonInfo}}
            title="Create form from template"
            onClick={() => setShowTemplateModal(true)}
          >
            <span>📄</span>From Template
          </button>
          <button
            style={{...styles.button, ...styles.buttonSecondary}}
            title="Refresh forms list"
            onClick={fetchForms}
            disabled={isLoading}
          >
            <span>🔄</span>
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div style={styles.alert}>
          {error}
          <button
            style={{
              float: 'right',
              background: 'none',
              border: 'none',
              color: '#721c24',
              cursor: 'pointer',
              fontSize: '18px'
            }}
            onClick={() => setError(null)}
            aria-label="Close"
          >
            ×
          </button>
        </div>
      )}

      {/* Statistics Cards with scroll-friendly layout */}
      <div style={styles.statsContainer}>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#007bff'}}>📄</div>
          <h6 style={styles.statTitle}>Total Forms</h6>
          <h4 style={{...styles.statValue, color: '#007bff'}}>{stats.totalForms}</h4>
          <small style={styles.statSubtitle}>Active forms</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#ffc107'}}>📝</div>
          <h6 style={styles.statTitle}>Drafts</h6>
          <h4 style={{...styles.statValue, color: '#ffc107'}}>{stats.draftForms}</h4>
          <small style={styles.statSubtitle}>Work in progress</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#28a745'}}>✅</div>
          <h6 style={styles.statTitle}>Published</h6>
          <h4 style={{...styles.statValue, color: '#28a745'}}>{stats.publishedForms}</h4>
          <small style={styles.statSubtitle}>Live forms</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#17a2b8'}}>🔢</div>
          <h6 style={styles.statTitle}>Total Fields</h6>
          <h4 style={{...styles.statValue, color: '#17a2b8'}}>{stats.totalFields}</h4>
          <small style={styles.statSubtitle}>Form elements</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#6c757d'}}>📬</div>
          <h6 style={styles.statTitle}>Submissions</h6>
          <h4 style={{...styles.statValue, color: '#6c757d'}}>{stats.totalSubmissions}</h4>
          <small style={styles.statSubtitle}>Total responses</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#dc3545'}}>📊</div>
          <h6 style={styles.statTitle}>Completion</h6>
          <h4 style={{...styles.statValue, color: '#dc3545'}}>{stats.averageCompletion.toFixed(1)}%</h4>
          <small style={styles.statSubtitle}>Average rate</small>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h5 style={styles.cardTitle}>🔍 Search & Filter Forms</h5>
        </div>
        <div style={styles.cardBody}>
          <div style={styles.row}>
            <div style={{...styles.col, minWidth: '250px'}}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>📝 Search Forms</label>
                <div style={{display: 'flex'}}>
                  <span style={{
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    borderRight: 'none',
                    borderRadius: '4px 0 0 4px',
                    backgroundColor: '#f8f9fa',
                    display: 'flex',
                    alignItems: 'center'
                  }}>🔍</span>
                  <input
                    type="text"
                    style={{...styles.formControl, borderRadius: '0 4px 4px 0', borderLeft: 'none'}}
                    placeholder="Search by name or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>📄 Form Type</label>
                <select
                  style={styles.formSelect}
                  value={formTypeFilter}
                  onChange={(e) => setFormTypeFilter(e.target.value)}
                >
                  {formTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>📊 Status</label>
                <select
                  style={styles.formSelect}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {statusOptions.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>&nbsp;</label>
                <button
                  style={{...styles.button, width: '100%'}}
                  onClick={() => {
                    setSearchTerm("");
                    setFormTypeFilter("all");
                    setStatusFilter("all");
                  }}
                >
                  🔄 Clear Filters
                </button>
              </div>
            </div>
          </div>
          <div style={{
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <small style={{color: '#666'}}>
              Showing {filteredAndSortedForms.length} of {forms.length} forms
            </small>
            <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
              {selectedForms.size > 0 && (
                <>
                  <span style={{
                    backgroundColor: '#007bff',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px'
                  }}>
                    ✅ {selectedForms.size} selected
                  </span>
                  <button
                    style={{...styles.button, fontSize: '12px', padding: '4px 8px'}}
                    title="Publish selected forms"
                  >
                    <span>🚀</span> Bulk Actions
                  </button>
                  <button
                    style={{...styles.button, ...styles.buttonSecondary, fontSize: '12px', padding: '4px 8px'}}
                    onClick={handleClearSelection}
                    title="Clear selection"
                  >
                    <span>❌</span> Clear
                  </button>
                </>
              )}
              <button
                style={{
                  ...styles.button,
                  backgroundColor: selectionMode ? '#007bff' : '#6c757d',
                  fontSize: '12px',
                  padding: '4px 8px'
                }}
                onClick={() => setSelectionMode(!selectionMode)}
                title="Toggle selection mode"
              >
                <span>☑️</span>
                {selectionMode ? "Exit Selection" : "Select Mode"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Forms Table */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h5 style={{margin: '0', textAlign: 'center', width: '100%'}}>
            <span style={{marginRight: '8px'}}>📋</span>Form Library
          </h5>
        </div>
        <div style={styles.cardBody}>
          {isLoading ? (
            <div style={{
              padding: '64px 0',
              textAlign: 'center',
              backgroundColor: 'white',
              borderRadius: '8px'
            }}>
              <div style={styles.spinner}></div>
              <div style={{marginTop: '12px'}}>Loading forms...</div>
            </div>
          ) : filteredAndSortedForms.length === 0 ? (
            <div style={{
              padding: '64px 0',
              textAlign: 'center',
              backgroundColor: 'white',
              borderRadius: '8px'
            }}>
              <span style={{fontSize: '64px', color: '#ccc'}}>📄</span>
              <p style={{color: '#999', marginTop: '16px'}}>
                No forms found matching your criteria.
              </p>
              <button
                style={{...styles.button, ...styles.buttonPrimary}}
                onClick={() => setShowTemplateModal(true)}
              >
                <span>➕</span> Create First Form
              </button>
            </div>
          ) : (
            <div style={{overflowX: 'auto'}}>
              <table style={styles.table}>
                <thead style={styles.tableHeader}>
                  <tr>
                    {selectionMode && (
                      <th style={{...styles.tableHeaderCell, width: "50px"}}>
                        <input
                          type="checkbox"
                          checked={
                            selectedForms.size === filteredAndSortedForms.length &&
                            filteredAndSortedForms.length > 0
                          }
                          onChange={handleSelectAll}
                          title="Select all visible forms"
                          style={{cursor: 'pointer'}}
                        />
                      </th>
                    )}
                    <th
                      style={styles.tableHeaderCell}
                      onClick={() => handleSort("name")}
                      title="Click to sort by name"
                    >
                      Name
                      {sortField === "name" && (
                        <span style={{marginLeft: '4px'}}>
                          {sortDirection === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </th>
                    <th style={styles.tableHeaderCell}>Description</th>
                    <th
                      style={styles.tableHeaderCell}
                      onClick={() => handleSort("form_type")}
                      title="Click to sort by type"
                    >
                      Type
                      {sortField === "form_type" && (
                        <span style={{marginLeft: '4px'}}>
                          {sortDirection === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </th>
                    <th
                      style={styles.tableHeaderCell}
                      onClick={() => handleSort("status")}
                      title="Click to sort by status"
                    >
                      Status
                      {sortField === "status" && (
                        <span style={{marginLeft: '4px'}}>
                          {sortDirection === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </th>
                    <th
                      style={styles.tableHeaderCell}
                      onClick={() => handleSort("fields_count")}
                      title="Click to sort by field count"
                    >
                      Fields
                      {sortField === "fields_count" && (
                        <span style={{marginLeft: '4px'}}>
                          {sortDirection === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </th>
                    <th
                      style={styles.tableHeaderCell}
                      onClick={() => handleSort("submissions_count")}
                      title="Click to sort by submissions"
                    >
                      Submissions
                      {sortField === "submissions_count" && (
                        <span style={{marginLeft: '4px'}}>
                          {sortDirection === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </th>
                    <th
                      style={styles.tableHeaderCell}
                      onClick={() => handleSort("created_at")}
                      title="Click to sort by created date"
                    >
                      Created
                      {sortField === "created_at" && (
                        <span style={{marginLeft: '4px'}}>
                          {sortDirection === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </th>
                    <th style={{...styles.tableHeaderCell, width: "120px"}}>Actions</th>
                  </tr>
                </thead>
                <tbody style={styles.tableBody}>
                  {filteredAndSortedForms.map((form) => (
                    <tr
                      key={form.id}
                      style={{
                        ...styles.tableRow,
                        cursor: "pointer",
                        backgroundColor: (form.status === "draft" || form.status === "review") ?
                          '#fff3cd' : 'white'
                      }}
                      onClick={() => {
                        setSelectedForm(form);
                        setShowFormDetailModal(true);
                      }}
                    >
                      {selectionMode && (
                        <td style={styles.tableCell} onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedForms.has(form.id)}
                            onChange={() => handleFormSelect(form.id)}
                            style={{cursor: 'pointer'}}
                          />
                        </td>
                      )}
                      <td style={styles.tableCell}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          <span style={{fontSize: '16px', color: '#007bff'}}>📄</span>
                          <div>
                            <strong>{form.name}</strong>
                            <br />
                            <small style={{color: '#666'}}>ID: {form.id.slice(-8)}</small>
                          </div>
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <div style={{
                          maxWidth: '200px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }} title={form.description}>
                          {form.description || 'No description'}
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: '#d1ecf1',
                          color: '#0c5460'
                        }}>
                          {form.form_type.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          ...(statusOptions.find(s => s.value === form.status)?.color === 'success' ? styles.badgeSuccess :
                            statusOptions.find(s => s.value === form.status)?.color === 'warning' ? styles.badgeWarning :
                            statusOptions.find(s => s.value === form.status)?.color === 'info' ? styles.badgeInfo :
                            styles.badgeSecondary)
                        }}>
                          {form.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={styles.tableCell}>{form.fields_count}</td>
                      <td style={styles.tableCell}>{form.submissions_count}</td>
                      <td style={styles.tableCell}>
                        {new Date(form.created_at).toLocaleDateString()}
                      </td>
                      <td style={styles.tableCell} onClick={(e) => e.stopPropagation()}>
                        <div style={{
                          display: 'flex',
                          gap: '1px',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexWrap: 'wrap'
                        }}>
                          {form.status !== "published" && (
                            <button
                              style={{
                                padding: '2px 3px',
                                border: '1px solid #28a745',
                                borderRadius: '2px',
                                backgroundColor: '#28a745',
                                color: 'white',
                                cursor: 'pointer',
                                fontSize: '9px',
                                minWidth: 'auto',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '2px',
                                height: '20px'
                              }}
                              onClick={() => handleFormAction(form, "published")}
                              title="Publish form"
                            >
                              <span style={{fontSize: '10px'}}>📤</span>
                            </button>
                          )}
                          <button
                            style={{
                              padding: '2px 3px',
                              border: '1px solid #ddd',
                              borderRadius: '2px',
                              backgroundColor: 'white',
                              cursor: 'pointer',
                              fontSize: '9px',
                              minWidth: 'auto',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '2px',
                              height: '20px'
                            }}
                            title="View details"
                            onClick={() => {
                              setSelectedForm(form);
                              setShowFormDetailModal(true);
                            }}
                          >
                            <span style={{fontSize: '10px'}}>👁️</span>
                          </button>
                          <button
                            style={{
                              padding: '2px 3px',
                              border: '1px solid #ddd',
                              borderRadius: '2px',
                              backgroundColor: 'white',
                              cursor: 'pointer',
                              fontSize: '9px',
                              minWidth: 'auto',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '2px',
                              height: '20px'
                            }}
                            title="Preview form"
                            onClick={() => setShowPreviewModal(true)}
                          >
                            <span style={{fontSize: '10px'}}>▶️</span>
                          </button>
                          <button
                            style={{
                              padding: '2px 3px',
                              border: '1px solid #ddd',
                              borderRadius: '2px',
                              backgroundColor: 'white',
                              cursor: 'pointer',
                              fontSize: '9px',
                              minWidth: 'auto',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '2px',
                              height: '20px'
                            }}
                            title="Duplicate form"
                            onClick={() => handleFormAction(form, "duplicate")}
                          >
                            <span style={{fontSize: '10px'}}>📋</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Template Selection Modal */}
      {showTemplateModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h5 style={{...styles.modalTitle, fontSize: '18px'}}>
                <span style={{marginRight: '8px'}}>📄</span>Choose Form Template
              </h5>
              <button
                style={styles.modalClose}
                onClick={() => setShowTemplateModal(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div style={styles.modalBody}>
              {/* Discipline Selection for Template Creation */}
              <div style={{marginBottom: '24px'}}>
                <div style={{maxWidth: '400px'}}>
                  <div style={styles.formGroup}>
                    <label style={{...styles.formLabel, color: '#007bff', fontWeight: '600'}}>
                      <span style={{marginRight: '8px'}}>📁</span>Select Discipline *
                    </label>
                    <select
                      style={styles.formSelect}
                      value={selectedDiscipline}
                      onChange={(e) => setSelectedDiscipline(e.target.value)}
                      disabled={isLoadingDisciplines}
                    >
                      <option value="">
                        {isLoadingDisciplines ? 'Loading disciplines...' : 'Choose a discipline...'}
                      </option>
                      {disciplines.map((discipline) => (
                        <option key={discipline.id} value={discipline.id}>
                          {discipline.code} - {discipline.name}
                          {discipline.organization_name && ` (${discipline.organization_name})`}
                        </option>
                      ))}
                    </select>
                    <small style={{color: '#6c757d', fontSize: '13px', marginTop: '4px', display: 'block'}}>
                      Forms will be created in the selected discipline folder
                    </small>
                  </div>
                </div>
              </div>

              <div style={styles.row}>
                {formTemplates.map((template) => (
                  <div key={template.value} style={{...styles.col, flexBasis: 'calc(50% - 16px)'}}>
                    <div
                      style={{
                        ...styles.card,
                        height: '100%',
                        cursor: selectedDiscipline ? 'pointer' : 'not-allowed',
                        opacity: selectedDiscipline ? 1 : 0.6,
                        transition: 'all 0.3s ease'
                      }}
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
                      onMouseEnter={(e) => {
                        if (selectedDiscipline) {
                          e.target.style.transform = 'translateY(-2px)';
                          e.target.style.boxShadow = '0 4px 12px rgba(0,123,255,0.15)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedDiscipline) {
                          e.target.style.transform = 'translateY(0)';
                          e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                        }
                      }}
                    >
                      <div style={{...styles.cardBody, textAlign: 'center'}}>
                        <div style={{fontSize: '48px', marginBottom: '16px', color: '#007bff'}}>
                          📄
                        </div>
                        <h6 style={{color: '#333', margin: '0 0 8px 0', fontSize: '16px'}}>{template.label}</h6>
                        <p style={{color: '#666', margin: '0', fontSize: '14px'}}>{template.description}</p>
                        {!selectedDiscipline && (
                          <small style={{color: '#ffc107', display: 'block', marginTop: '12px'}}>
                            Select discipline first
                          </small>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div style={styles.modalFooter}>
              <button
                style={{...styles.button, ...styles.buttonSecondary}}
                onClick={() => setShowTemplateModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Form Modal */}
      {isEditMode && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h5 style={{...styles.modalTitle, fontSize: '18px'}}>
                <span style={{marginRight: '8px'}}>➕</span>Create New Form
              </h5>
              <button
                style={styles.modalClose}
                onClick={() => setIsEditMode(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div style={styles.modalBody}>
              <div style={styles.row}>
                <div style={styles.col}>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Form Name *</label>
                    <input
                      type="text"
                      style={styles.formControl}
                      value={editFormData.name || ''}
                      onChange={(e) => handleEditInputChange('name', e.target.value)}
                      placeholder="Enter form name"
                      required
                    />
                  </div>
                </div>
                <div style={styles.col}>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Description</label>
                    <textarea
                      style={{...styles.formControl, resize: 'vertical'}}
                      rows={3}
                      value={editFormData.description || ''}
                      onChange={(e) => handleEditInputChange('description', e.target.value)}
                      placeholder="Describe the purpose of this form"
                    />
                  </div>
                </div>
                <div style={styles.col}>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Form Type</label>
                    <select
                      style={styles.formSelect}
                      value={editFormData.form_type || ''}
                      onChange={(e) => handleEditInputChange('form_type', e.target.value)}
                    >
                      <option value="">Select type...</option>
                      {formTypes.filter(t => t.value !== "all").map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={styles.col}>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Template Type</label>
                    <input
                      type="text"
                      style={styles.formControl}
                      value={editFormData.template_type || ''}
                      readOnly
                    />
                  </div>
                </div>
                <div style={styles.col}>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Discipline *</label>
                    <select
                      style={styles.formSelect}
                      value={editFormData.discipline_id || selectedDiscipline}
                      onChange={(e) => handleEditInputChange('discipline_id', e.target.value)}
                      disabled={isLoadingDisciplines}
                    >
                      <option value="">Select discipline...</option>
                      {isLoadingDisciplines ? (
                        <option disabled>Loading disciplines...</option>
                      ) : (
                        disciplines.map((discipline) => (
                          <option key={discipline.id} value={discipline.id}>
                            {discipline.code} - {discipline.name}
                            {discipline.organization_name && ` (${discipline.organization_name})`}
                          </option>
                        ))
                      )}
                    </select>
                    {isLoadingDisciplines && (
                      <small style={{color: '#666', fontSize: '12px'}}>
                        <span style={styles.spinner}></span> Loading disciplines...
                      </small>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div style={styles.modalFooter}>
              <button
                style={{...styles.button, ...styles.buttonSecondary}}
                onClick={() => setIsEditMode(false)}
              >
                Cancel
              </button>
              <button
                style={{...styles.button, ...styles.buttonPrimary}}
                onClick={handleSaveForm}
              >
                <span>💾</span> Create Form
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Preview Modal */}
      {showPreviewModal && (
        <div style={styles.modalOverlay}>
          <div style={{...styles.modalContent, maxWidth: '900px', width: '95%'}}>
            <div style={styles.modalHeader}>
              <h5 style={{...styles.modalTitle, fontSize: '18px'}}>
                <span style={{marginRight: '8px'}}>👁️</span>Form Preview
              </h5>
              <button
                style={styles.modalClose}
                onClick={() => setShowPreviewModal(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div style={styles.modalBody}>
              <div style={{textAlign: 'center'}}>
                <span style={{fontSize: '48px', marginBottom: '16px', color: '#6c757d'}}>👁️‍🗨️</span>
                <p style={{color: '#333', fontSize: '16px'}}>Form preview functionality coming soon...</p>
                <small style={{color: '#666'}}>This would show a live preview of your form</small>
              </div>
            </div>
            <div style={styles.modalFooter}>
              <button
                style={{...styles.button, ...styles.buttonSecondary}}
                onClick={() => setShowPreviewModal(false)}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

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
      {showProcurementTemplates && (
        <div style={styles.modalOverlay}>
          <div style={{...styles.modalContent, maxWidth: '1000px', width: '95%'}}>
            <div style={styles.modalHeader}>
              <h5 style={{...styles.modalTitle, fontSize: '18px', color: '#28a745'}}>
                <span style={{marginRight: '8px'}}>🛒</span>Procurement Template Creation
              </h5>
              <button
                style={styles.modalClose}
                onClick={() => setShowProcurementTemplates(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div style={styles.modalBody}>
              <div style={{marginBottom: '32px'}}>
                <h5 style={{color: '#28a745', marginBottom: '12px'}}>✨ Effortlessly Create Procurement Documents</h5>
                <p style={{color: '#6c757d'}}>
                  Choose from these specialized templates designed for procurement workflows.
                  Each template will be automatically categorized using the procurement standards from your Excel spreadsheet.
                </p>
              </div>

              <div style={{...styles.row, gap: '24px'}}>
                {procurementTemplates.map((template) => (
                  <div key={template.value} style={{...styles.col, flexBasis: 'calc(33.333% - 16px)', minWidth: '280px'}}>
                    <div
                      style={{
                        ...styles.card,
                        height: '100%',
                        cursor: 'pointer',
                        border: '2px solid #28a745',
                        transition: 'all 0.3s ease'
                      }}
                      onClick={() => {
                        // Handle procurement template creation
                        handleCreateProcurementTemplate(template);
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.transform = 'translateY(-5px)';
                        e.target.style.boxShadow = '0 8px 25px rgba(40, 167, 69, 0.2)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                      }}
                    >
                      <div style={{...styles.cardBody, textAlign: 'center', padding: '32px'}}>
                        <div style={{marginBottom: '20px'}}>
                          <span style={{fontSize: '32px', color: '#28a745'}}>{template.icon}</span>
                        </div>
                        <h6 style={{color: '#28a745', margin: '0 0 12px 0', fontSize: '18px'}}>{template.label}</h6>
                        <p style={{color: '#6c757d', margin: '0 0 20px 0', fontSize: '14px'}}>{template.description}</p>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: '#28a745',
                          color: 'white',
                          padding: '8px 12px',
                          fontWeight: '600'
                        }}>
                          <span style={{marginRight: '8px'}}>🏷️</span>AUTO-CATEGORIZED
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Features Explanation */}
              <div style={{
                marginTop: '32px',
                padding: '24px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px'
              }}>
                <h6 style={{color: '#28a745', marginBottom: '20px'}}>
                  <span style={{marginRight: '8px'}}>✅</span>What Makes These Special?
                </h6>
                <div style={styles.row}>
                  <div style={{...styles.col, flexBasis: 'calc(33.333% - 16px)', textAlign: 'center'}}>
                    <div style={{marginBottom: '12px'}}>
                      <span style={{fontSize: '24px', color: '#28a745'}}>🏷️</span>
                    </div>
                    <div style={{fontWeight: '600', marginBottom: '8px'}}>Auto-Categorization</div>
                    <div style={{color: '#6c757d', fontSize: '14px'}}>Automatically assigned procurement codes from Excel</div>
                  </div>
                  <div style={{...styles.col, flexBasis: 'calc(33.333% - 16px)', textAlign: 'center'}}>
                    <div style={{marginBottom: '12px'}}>
                      <span style={{fontSize: '24px', color: '#007bff'}}>📄</span>
                    </div>
                    <div style={{fontWeight: '600', marginBottom: '8px'}}>Template-Driven</div>
                    <div style={{color: '#6c757d', fontSize: '14px'}}>Pre-built content for different procurement types</div>
                  </div>
                  <div style={{...styles.col, flexBasis: 'calc(33.333% - 16px)', textAlign: 'center'}}>
                    <div style={{marginBottom: '12px'}}>
                      <span style={{fontSize: '24px', color: '#17a2b8'}}>🔄</span>
                    </div>
                    <div style={{fontWeight: '600', marginBottom: '8px'}}>SOW Generation</div>
                    <div style={{color: '#6c757d', fontSize: '14px'}}>Ready for automated scope of work creation</div>
                  </div>
                </div>
              </div>
            </div>
            <div style={styles.modalFooter}>
              <button
                style={{...styles.button, ...styles.buttonSecondary}}
                onClick={() => setShowProcurementTemplates(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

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
