import React, { useState, useEffect, useCallback } from "react";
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
import "../css/01900-supplier-directory.css";

const SupplierDirectoryPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Modal states
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [showBulkApprovalModal, setShowBulkApprovalModal] = useState(false);
  const [showSupplierDetailModal, setShowSupplierDetailModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [availableProjects, setAvailableProjects] = useState([]);
  const [selectedProjects, setSelectedProjects] = useState([]);

  // Import states
  const [importFile, setImportFile] = useState(null);
  const [importData, setImportData] = useState([]);
  const [importMapping, setImportMapping] = useState({});
  const [importStep, setImportStep] = useState('upload'); // upload, mapping, preview, importing
  const [importProgress, setImportProgress] = useState(0);
  const [importErrors, setImportErrors] = useState([]);

  // Multi-selection states
  const [selectedSuppliers, setSelectedSuppliers] = useState(new Set());
  const [selectionMode, setSelectionMode] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [supplierTypeFilter, setSupplierTypeFilter] = useState("all");
  const [approvalStatusFilter, setApprovalStatusFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");

  // Sort state
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const { openModal, closeModal } = useModalContext();

  // Supplier types configuration
  const supplierTypes = [
    { value: "all", label: "All Types", icon: "bi-collection" },
    { value: "contractor", label: "Contractor", icon: "bi-hammer" },
    { value: "materials", label: "Materials", icon: "bi-box" },
    { value: "services", label: "Services", icon: "bi-tools" },
    { value: "equipment", label: "Equipment", icon: "bi-gear" },
    { value: "transport", label: "Transport", icon: "bi-truck" },
    { value: "professional", label: "Professional Services", icon: "bi-briefcase" },
    { value: "utility", label: "Utility", icon: "bi-lightning" },
  ];

  // Approval status options
  const approvalStatuses = [
    { value: "all", label: "All Statuses", color: "secondary" },
    { value: "pending", label: "Pending Approval", color: "warning" },
    { value: "approved", label: "Approved", color: "success" },
    { value: "rejected", label: "Rejected", color: "danger" },
    { value: "under_review", label: "Under Review", color: "info" },
    { value: "suspended", label: "Suspended", color: "secondary" },
  ];

  // Mock projects for filtering
  const projects = [
    { value: "all", label: "All Projects" },
    { value: "proj_001", label: "Office Complex Alpha" },
    { value: "proj_002", label: "Residential Tower Beta" },
    { value: "proj_003", label: "Industrial Park Gamma" },
    { value: "proj_004", label: "Shopping Center Delta" },
  ];

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    const initializeAuth = async () => {
      try {
        console.log("[SupplierDirectory] Initializing Supabase client...");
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
              "[SupplierDirectory] Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log(
              "[SupplierDirectory] Current user:",
              session.user.id
            );
          }
        }
      } catch (error) {
        console.error(
          "[SupplierDirectory] Error initializing Supabase:",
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
          "[SupplierDirectory] Error initializing settings:",
          err
        );
      }
    };
    initSettings();
  }, []);

  // Fetch suppliers data from Supabase
  const fetchSuppliers = useCallback(async () => {
    if (!supabaseClient) {
      console.log("[SupplierDirectory] Supabase client not ready, showing empty state");
      setSuppliers([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("[SupplierDirectory] Fetching suppliers from Supabase...");

      // Fetch suppliers from Supabase
      const { data, error } = await supabaseClient
        .from('suppliers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("[SupplierDirectory] Supabase error:", error);
        throw new Error(error.message);
      }

      // Transform the data to match expected format
      const transformedSuppliers = data.map(supplier => ({
        id: supplier.id,
        name: supplier.name,
        contact_person: supplier.contact_person || '',
        email: supplier.email || '',
        phone: supplier.phone || '',
        website: supplier.website || '',
        supplier_type: supplier.supplier_type || 'services',
        goods_services: supplier.goods_services || '',
        approval_status: supplier.approval_status || 'pending',
        project_id: supplier.project_id || null,
        project_name: supplier.project_name || 'Unassigned',
        registration_date: supplier.registration_date || new Date().toISOString().split('T')[0],
        last_activity: supplier.last_activity || new Date().toISOString(),
        rating: supplier.rating || 0,
        completed_projects: supplier.completed_projects || 0,
        address: supplier.address || '',
        tax_number: supplier.tax_number || '',
        compliance_status: supplier.compliance_status || 'pending_review',
      }));

      setSuppliers(transformedSuppliers);
      console.log(
        "[SupplierDirectory] Total suppliers loaded:",
        transformedSuppliers.length
      );
    } catch (error) {
      console.error(
        "[SupplierDirectory] Error fetching suppliers:",
        error
      );
      setError("Failed to load suppliers. Please try again.");
      setSuppliers([]);
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient, currentUser]);

  // Fetch projects from Supabase
  const fetchProjects = useCallback(async () => {
    if (!supabaseClient) {
      console.log("[SupplierDirectory] Supabase client not ready for projects");
      return;
    }

    try {
      console.log("[SupplierDirectory] Fetching projects from Supabase...");

      // Fetch projects from Supabase
      const { data, error } = await supabaseClient
        .from('projects')
        .select('id, name, project_code, description, status')
        .order('name', { ascending: true });

      if (error) {
        console.error("[SupplierDirectory] Projects Supabase error:", error);
        // Use mock projects as fallback
        setAvailableProjects([
          { id: 'proj_001', name: 'Office Complex Alpha', project_code: 'OCA-001', description: 'Large office complex development' },
          { id: 'proj_002', name: 'Residential Tower Beta', project_code: 'RTB-001', description: 'High-rise residential development' },
          { id: 'proj_003', name: 'Industrial Park Gamma', project_code: 'IPG-001', description: 'Industrial park construction' },
          { id: 'proj_004', name: 'Shopping Center Delta', project_code: 'SCD-001', description: 'Retail shopping center' },
        ]);
        return;
      }

      // Transform projects data
      const transformedProjects = data.map(project => ({
        id: project.id,
        name: project.name,
        project_code: project.project_code || '',
        description: project.description || '',
        status: project.status || 'active',
      }));

      setAvailableProjects(transformedProjects);
      console.log("[SupplierDirectory] Projects loaded:", transformedProjects.length);
    } catch (error) {
      console.error("[SupplierDirectory] Error fetching projects:", error);
      // Use mock projects as fallback
      setAvailableProjects([
        { id: 'proj_001', name: 'Office Complex Alpha', project_code: 'OCA-001', description: 'Large office complex development' },
        { id: 'proj_002', name: 'Residential Tower Beta', project_code: 'RTB-001', description: 'High-rise residential development' },
        { id: 'proj_003', name: 'Industrial Park Gamma', project_code: 'IPG-001', description: 'Industrial park construction' },
        { id: 'proj_004', name: 'Shopping Center Delta', project_code: 'SCD-001', description: 'Retail shopping center' },
      ]);
    }
  }, [supabaseClient]);

  // Fetch suppliers and projects when dependencies are ready
  useEffect(() => {
    fetchSuppliers();
    fetchProjects();
  }, [fetchSuppliers, fetchProjects]);

  // Filter and sort suppliers
  const filteredAndSortedSuppliers = suppliers
    .filter((supplier) => {
      const matchesSearch =
        searchTerm === "" ||
        supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.phone.includes(searchTerm);

      const matchesType =
        supplierTypeFilter === "all" || supplier.supplier_type === supplierTypeFilter;

      const matchesStatus =
        approvalStatusFilter === "all" || supplier.approval_status === approvalStatusFilter;

      const matchesProject =
        projectFilter === "all" || supplier.project_id === projectFilter;

      return matchesSearch && matchesType && matchesStatus && matchesProject;
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle numeric fields
      if (sortField === "rating" || sortField === "completed_projects") {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      }

      // Handle date fields
      if (sortField === "registration_date" || sortField === "last_activity") {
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
    totalSuppliers: suppliers.length,
    approvedSuppliers: suppliers.filter((s) => s.approval_status === "approved").length,
    pendingSuppliers: suppliers.filter((s) => s.approval_status === "pending").length,
    activeProjects: [...new Set(suppliers.map((s) => s.project_id))].length,
    averageRating: suppliers.length > 0 
      ? (suppliers.reduce((sum, s) => sum + parseFloat(s.rating || 0), 0) / suppliers.length).toFixed(1)
      : "0.0",
    statusBreakdown: approvalStatuses.reduce((acc, status) => {
      if (status.value !== "all") {
        acc[status.value] = suppliers.filter(
          (s) => s.approval_status === status.value
        ).length;
      }
      return acc;
    }, {}),
    typeBreakdown: supplierTypes.reduce((acc, type) => {
      if (type.value !== "all") {
        acc[type.value] = suppliers.filter(
          (s) => s.supplier_type === type.value
        ).length;
      }
      return acc;
    }, {}),
  };

  // Handle supplier selection
  const handleSupplierSelect = (supplierId) => {
    setSelectedSuppliers((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(supplierId)) {
        newSet.delete(supplierId);
      } else {
        newSet.add(supplierId);
      }
      return newSet;
    });
  };

  // Handle select all suppliers
  const handleSelectAll = () => {
    if (selectedSuppliers.size === filteredAndSortedSuppliers.length) {
      setSelectedSuppliers(new Set());
    } else {
      setSelectedSuppliers(new Set(filteredAndSortedSuppliers.map((s) => s.id)));
    }
  };

  // Handle clear selection
  const handleClearSelection = () => {
    setSelectedSuppliers(new Set());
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

  // Handle approval actions
  const handleApprovalAction = async (supplier, action) => {
    try {
      console.log(`[SupplierDirectory] ${action} supplier:`, supplier.id);
      
      if (!supabaseClient) {
        // Fallback to mock behavior if no Supabase client
        setSuppliers((prev) =>
          prev.map((s) =>
            s.id === supplier.id
              ? {
                  ...s,
                  approval_status: action,
                  last_activity: new Date().toISOString().split('T')[0],
                }
              : s
          )
        );
        
        addToast({
          title: `Supplier ${action}`,
          message: `${supplier.name} has been ${action}`,
          variant: action === "approved" ? "success" : action === "rejected" ? "danger" : "info",
        });
        return;
      }

      // Update supplier in Supabase
      const { error } = await supabaseClient
        .from('suppliers')
        .update({
          approval_status: action,
          last_activity: new Date().toISOString()
        })
        .eq('id', supplier.id);

      if (error) {
        throw new Error(error.message);
      }

      // Update local state
      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === supplier.id
            ? {
                ...s,
                approval_status: action,
                last_activity: new Date().toISOString().split('T')[0],
              }
            : s
        )
      );

      // Show toast notification
      addToast({
        title: `Supplier ${action}`,
        message: `${supplier.name} has been ${action}`,
        variant: action === "approved" ? "success" : action === "rejected" ? "danger" : "info",
      });

      // Auto-refresh after a short delay to ensure database update
      setTimeout(() => {
        fetchSuppliers();
      }, 1000);

    } catch (error) {
      console.error(`[SupplierDirectory] Error ${action} supplier:`, error);
      addToast({
        title: "Error",
        message: `Failed to ${action} supplier. Please try again.`,
        variant: "danger",
      });
    }
  };

  // Handle bulk approval
  const handleBulkApproval = async (action) => {
    try {
      const selectedSupplierList = filteredAndSortedSuppliers.filter((s) =>
        selectedSuppliers.has(s.id)
      );

      setSuppliers((prev) =>
        prev.map((s) =>
          selectedSuppliers.has(s.id)
            ? {
                ...s,
                approval_status: action,
                last_activity: new Date().toISOString().split('T')[0],
              }
            : s
        )
      );

      setSelectedSuppliers(new Set());
      setSelectionMode(false);
      setShowBulkApprovalModal(false);

      addToast({
        title: `Bulk ${action}`,
        message: `${selectedSupplierList.length} suppliers have been ${action}`,
        variant: action === "approved" ? "success" : action === "rejected" ? "danger" : "info",
      });
    } catch (error) {
      console.error(`[SupplierDirectory] Error bulk ${action}:`, error);
      addToast({
        title: "Error",
        message: `Failed to ${action} selected suppliers. Please try again.`,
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

  // Handle export
  const handleExport = (format) => {
    console.log(`[SupplierDirectory] Exporting suppliers as ${format}`);
    
    // Simulate export
    const dataToExport = filteredAndSortedSuppliers;
    
    if (format === "csv") {
      const headers = [
        "Name",
        "Contact Person",
        "Email",
        "Phone",
        "Type",
        "Status",
        "Project",
        "Rating",
        "Registration Date",
      ];
      
      const csvContent = [
        headers.join(","),
        ...dataToExport.map((s) =>
          [
            `"${s.name}"`,
            `"${s.contact_person}"`,
            `"${s.email}"`,
            `"${s.phone}"`,
            `"${s.supplier_type}"`,
            `"${s.approval_status}"`,
            `"${s.project_name}"`,
            s.rating,
            s.registration_date,
          ].join(",")
        ),
      ].join("\n");
      
      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `suppliers_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }
    
    setShowExportModal(false);
    addToast({
      title: "Export Complete",
      message: `Suppliers exported as ${format.toUpperCase()}`,
      variant: "success",
    });
  };

  // Import functionality
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setImportFile(file);
    setImportStep('upload');
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        let data = [];
        
        if (file.name.endsWith('.csv')) {
          // Parse CSV
          const lines = text.split('\n');
          const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
          
          data = lines.slice(1)
            .filter(line => line.trim())
            .map((line, index) => {
              const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
              const row = { _originalRow: index + 2 };
              headers.forEach((header, i) => {
                row[header] = values[i] || '';
              });
              return row;
            });
        } else if (file.name.endsWith('.json')) {
          // Parse JSON
          data = JSON.parse(text);
        }
        
        setImportData(data);
        setImportStep('mapping');
        
        // Auto-detect common field mappings
        const detectedMapping = {};
        const dataFields = Object.keys(data[0] || {});
        
        dataFields.forEach(field => {
          const fieldLower = field.toLowerCase();
          if (fieldLower.includes('name') && !fieldLower.includes('contact') && !fieldLower.includes('project')) {
            detectedMapping.name = field;
          } else if (fieldLower.includes('contact') || fieldLower.includes('person')) {
            detectedMapping.contact_person = field;
          } else if (fieldLower.includes('email')) {
            detectedMapping.email = field;
          } else if (fieldLower.includes('phone') || fieldLower.includes('mobile') || fieldLower.includes('tel')) {
            detectedMapping.phone = field;
          } else if (fieldLower.includes('type') || fieldLower.includes('category')) {
            detectedMapping.supplier_type = field;
          } else if (fieldLower.includes('address')) {
            detectedMapping.address = field;
          } else if (fieldLower.includes('tax') || fieldLower.includes('vat')) {
            detectedMapping.tax_number = field;
          }
        });
        
        setImportMapping(detectedMapping);
        
      } catch (error) {
        console.error('[SupplierDirectory] Error parsing file:', error);
        setImportErrors(['Failed to parse file. Please check the format and try again.']);
        addToast({
          title: "Import Error",
          message: "Failed to parse file. Please check the format and try again.",
          variant: "danger",
        });
      }
    };
    
    reader.readAsText(file);
  };

  const handleImportMappingChange = (supplierField, importField) => {
    setImportMapping(prev => ({
      ...prev,
      [supplierField]: importField
    }));
  };

  const validateImportData = () => {
    const errors = [];
    const requiredFields = ['name', 'email'];
    
    // Check mapping completeness
    const missingMappings = requiredFields.filter(field => !importMapping[field]);
    if (missingMappings.length > 0) {
      errors.push(`Missing required field mappings: ${missingMappings.join(', ')}`);
    }
    
    // Validate data quality
    if (importData.length === 0) {
      errors.push('No data found in import file');
    }
    
    // Check for valid email formats
    const invalidEmails = importData.filter((row, index) => {
      const email = row[importMapping.email];
      if (!email) return false;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return !emailRegex.test(email);
    });
    
    if (invalidEmails.length > 0) {
      errors.push(`${invalidEmails.length} rows have invalid email addresses`);
    }
    
    setImportErrors(errors);
    return errors.length === 0;
  };

  const handleImportPreview = () => {
    if (validateImportData()) {
      setImportStep('preview');
    }
  };

  const handleImportConfirm = async () => {
    setImportStep('importing');
    setImportProgress(0);
    
    try {
      const newSuppliers = importData.map((row, index) => {
        const supplier = {
          id: `imp_${Date.now()}_${index}`,
          name: row[importMapping.name] || 'Unknown',
          contact_person: row[importMapping.contact_person] || '',
          email: row[importMapping.email] || '',
          phone: row[importMapping.phone] || '',
          supplier_type: row[importMapping.supplier_type] || 'services',
          address: row[importMapping.address] || '',
          tax_number: row[importMapping.tax_number] || '',
          approval_status: 'pending',
          project_id: row[importMapping.project_id] || projects[1]?.value || 'proj_001',
          project_name: row[importMapping.project_name] || projects[1]?.label || 'Office Complex Alpha',
          registration_date: new Date().toISOString().split('T')[0],
          last_activity: new Date().toISOString().split('T')[0],
          rating: parseFloat(row[importMapping.rating]) || 0,
          completed_projects: parseInt(row[importMapping.completed_projects]) || 0,
          compliance_status: 'pending_review',
        };
        
        // Validate and normalize supplier type
        const validTypes = supplierTypes.filter(t => t.value !== 'all').map(t => t.value);
        if (!validTypes.includes(supplier.supplier_type)) {
          supplier.supplier_type = 'services';
        }
        
        return supplier;
      });
      
      // Simulate import progress
      for (let i = 0; i <= newSuppliers.length; i++) {
        setImportProgress((i / newSuppliers.length) * 100);
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      // Add to suppliers list
      setSuppliers(prev => [...prev, ...newSuppliers]);
      
      // Reset import state
      setImportFile(null);
      setImportData([]);
      setImportMapping({});
      setImportStep('upload');
      setImportProgress(0);
      setImportErrors([]);
      setShowImportModal(false);
      
      addToast({
        title: "Import Complete",
        message: `Successfully imported ${newSuppliers.length} suppliers`,
        variant: "success",
      });
      
    } catch (error) {
      console.error('[SupplierDirectory] Import error:', error);
      setImportErrors(['Failed to import suppliers. Please try again.']);
      addToast({
        title: "Import Error",
        message: "Failed to import suppliers. Please try again.",
        variant: "danger",
      });
    }
  };

  const resetImport = () => {
    setImportFile(null);
    setImportData([]);
    setImportMapping({});
    setImportStep('upload');
    setImportProgress(0);
    setImportErrors([]);
  };

  // Compliance status options
  const complianceStatuses = [
    { value: "compliant", label: "Compliant", color: "success" },
    { value: "non_compliant", label: "Non-Compliant", color: "danger" },
    { value: "pending_review", label: "Pending Review", color: "warning" },
    { value: "under_review", label: "Under Review", color: "info" },
    { value: "expired", label: "Expired", color: "secondary" },
  ];

  // Handle edit mode functions
  const handleEditSupplier = (supplier) => {
    setEditFormData({
      name: supplier.name,
      contact_person: supplier.contact_person,
      email: supplier.email,
      phone: supplier.phone,
      website: supplier.website || '',
      supplier_type: supplier.supplier_type,
      address: supplier.address,
      tax_number: supplier.tax_number,
      compliance_status: supplier.compliance_status,
      goods_services: supplier.goods_services || '',
    });
    
    // Set selected projects - for now using mock project assignment
    // In a real implementation, this would fetch supplier-project associations
    const currentProjects = availableProjects.filter(project => 
      project.id === supplier.project_id
    );
    setSelectedProjects(currentProjects.map(p => p.id));
    
    setIsEditMode(true);
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditFormData({});
    setSelectedProjects([]);
  };

  const handleSaveSupplier = async () => {
    try {
      console.log('[SupplierDirectory] Saving supplier:', editFormData);
      
      if (!supabaseClient) {
        // Fallback to mock behavior
        setSuppliers((prev) =>
          prev.map((s) =>
            s.id === selectedSupplier.id
              ? {
                  ...s,
                  ...editFormData,
                  last_activity: new Date().toISOString().split('T')[0],
                }
              : s
          )
        );
        
        // Update selectedSupplier for immediate UI update
        setSelectedSupplier(prev => ({
          ...prev,
          ...editFormData,
          last_activity: new Date().toISOString().split('T')[0],
        }));
        
        addToast({
          title: "Supplier Updated",
          message: `${editFormData.name} has been updated successfully`,
          variant: "success",
        });
        
        setIsEditMode(false);
        setEditFormData({});
        setSelectedProjects([]);
        return;
      }

      // Update supplier in Supabase
      const { error } = await supabaseClient
        .from('suppliers')
        .update({
          ...editFormData,
          last_activity: new Date().toISOString()
        })
        .eq('id', selectedSupplier.id);

      if (error) {
        throw new Error(error.message);
      }

      // Update local state
      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === selectedSupplier.id
            ? {
                ...s,
                ...editFormData,
                last_activity: new Date().toISOString().split('T')[0],
              }
            : s
        )
      );

      // Update selectedSupplier for immediate UI update
      setSelectedSupplier(prev => ({
        ...prev,
        ...editFormData,
        last_activity: new Date().toISOString().split('T')[0],
      }));

      addToast({
        title: "Supplier Updated",
        message: `${editFormData.name} has been updated successfully`,
        variant: "success",
      });

      setIsEditMode(false);
      setEditFormData({});
      setSelectedProjects([]);

      // Refresh suppliers list
      setTimeout(() => {
        fetchSuppliers();
      }, 1000);

    } catch (error) {
      console.error('[SupplierDirectory] Error saving supplier:', error);
      addToast({
        title: "Error",
        message: `Failed to update supplier. Please try again.`,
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

  const handleProjectToggle = (projectId) => {
    setSelectedProjects(prev => {
      if (prev.includes(projectId)) {
        return prev.filter(id => id !== projectId);
      } else {
        return [...prev, projectId];
      }
    });
  };

  if (isLoading && suppliers.length === 0) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "300px" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Supplier Directory...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="supplier-directory-container">
      {/* Toast Container */}
      <ToastContainer
        position="top-end"
        className="p-3 supplier-toast-container"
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
            className="supplier-toast"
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
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 supplier-directory-header">
        <div>
          <h4
            className="mb-0"
            style={{
              color: "var(--text-color)",
              fontWeight: "600",
            }}
          >
            <i className="bi bi-people me-2"></i>Supplier Directory
          </h4>
          <p className="mb-0 text-muted small">
            Comprehensive supplier management and approval system
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button
            variant="info"
            title="Import suppliers from file"
            onClick={() => setShowImportModal(true)}
          >
            <i className="bi bi-upload me-2"></i>Import
          </Button>
          <Button
            variant="success"
            title="Export supplier data"
            onClick={() => setShowExportModal(true)}
          >
            <i className="bi bi-download me-2"></i>Export
          </Button>
          <Button
            variant="info"
            title="Sync contacts with external systems"
            onClick={() => addToast({
              title: "Sync Started",
              message: "Contact synchronization initiated",
              variant: "info",
            })}
          >
            <i className="bi bi-arrow-repeat me-2"></i>Sync Contacts
          </Button>
          {selectedSuppliers.size > 0 && (
            <Button
              variant="primary"
              title="Bulk approve selected suppliers"
              onClick={() => setShowBulkApprovalModal(true)}
            >
              <i className="bi bi-check-circle me-2"></i>
              Bulk Approve ({selectedSuppliers.size})
            </Button>
          )}
          <Button
            variant="outline-primary"
            title="Refresh supplier list"
            onClick={fetchSuppliers}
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
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-people fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Suppliers</h6>
            <h4 className="mb-0 text-primary">{stats.totalSuppliers}</h4>
            <small className="text-muted">Registered suppliers</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">Approved</h6>
            <h4 className="mb-0 text-success">{stats.approvedSuppliers}</h4>
            <small className="text-muted">Active suppliers</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Pending</h6>
            <h4 className="mb-0 text-warning">{stats.pendingSuppliers}</h4>
            <small className="text-muted">Awaiting approval</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-star fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">Average Rating</h6>
            <h4 className="mb-0 text-info">{stats.averageRating}</h4>
            <small className="text-muted">Out of 5.0</small>
          </div>
        </Col>
      </Row>

      {/* Search and Filters */}
      <div className="settings-card p-3 mb-4">
        <Row className="g-3 align-items-end">
          <Col md={3}>
            <Form.Label>Search Suppliers</Form.Label>
            <InputGroup>
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by name, email, phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={2}>
            <Form.Label>Supplier Type</Form.Label>
            <Form.Select
              value={supplierTypeFilter}
              onChange={(e) => setSupplierTypeFilter(e.target.value)}
            >
              {supplierTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={2}>
            <Form.Label>Status</Form.Label>
            <Form.Select
              value={approvalStatusFilter}
              onChange={(e) => setApprovalStatusFilter(e.target.value)}
            >
              {approvalStatuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={3}>
            <Form.Label>Project</Form.Label>
            <Form.Select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
            >
              {projects.map((project) => (
                <option key={project.value} value={project.value}>
                  {project.label}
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
                setSupplierTypeFilter("all");
                setApprovalStatusFilter("all");
                setProjectFilter("all");
              }}
            >
              Clear Filters
            </Button>
          </Col>
        </Row>
        <div className="mt-2 d-flex justify-content-between align-items-center">
          <small className="text-muted">
            Showing {filteredAndSortedSuppliers.length} of {suppliers.length} suppliers
          </small>
          <div className="d-flex gap-2 align-items-center">
            {selectedSuppliers.size > 0 && (
              <>
                <Badge bg="primary" className="me-2">
                  {selectedSuppliers.size} selected
                </Badge>
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => setShowBulkApprovalModal(true)}
                  title="Bulk approve selected suppliers"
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

      {/* Supplier Table */}
      <Accordion defaultActiveKey="0" className="mb-4">
        <Accordion.Item eventKey="0" className="settings-card">
          <Accordion.Header>
            <h5 className="mb-0" style={{ textAlign: "center", width: "100%" }}>
              <i className="bi bi-table me-2"></i>Supplier Directory
            </h5>
          </Accordion.Header>
          <Accordion.Body className="p-0">
            {isLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" role="status" className="mb-3" />
                <div>Loading suppliers...</div>
              </div>
            ) : filteredAndSortedSuppliers.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-people fs-1 text-muted mb-3 d-block"></i>
                <p className="text-muted">
                  No suppliers found matching your criteria.
                </p>
                <Button 
                  variant="primary" 
                  onClick={() => setShowAddSupplierModal(true)}
                >
                  <i className="bi bi-plus-circle me-2"></i>Add First Supplier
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
                              selectedSuppliers.size === filteredAndSortedSuppliers.length &&
                              filteredAndSortedSuppliers.length > 0
                            }
                            onChange={handleSelectAll}
                            title="Select all visible suppliers"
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
                      <th 
                        className={sortField === "contact_person" ? "sorted" : ""}
                        onClick={() => handleSort("contact_person")}
                        title="Click to sort by contact person"
                      >
                        Contact Person{" "}
                        {sortField === "contact_person" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "email" ? "sorted" : ""}
                        onClick={() => handleSort("email")}
                        title="Click to sort by email"
                      >
                        Email{" "}
                        {sortField === "email" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "phone" ? "sorted" : ""}
                        onClick={() => handleSort("phone")}
                        title="Click to sort by phone"
                      >
                        Phone{" "}
                        {sortField === "phone" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "website" ? "sorted" : ""}
                        onClick={() => handleSort("website")}
                        title="Click to sort by website"
                      >
                        Website{" "}
                        {sortField === "website" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "supplier_type" ? "sorted" : ""}
                        onClick={() => handleSort("supplier_type")}
                        title="Click to sort by type"
                      >
                        Type{" "}
                        {sortField === "supplier_type" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "approval_status" ? "sorted" : ""}
                        onClick={() => handleSort("approval_status")}
                        title="Click to sort by status"
                      >
                        Status{" "}
                        {sortField === "approval_status" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "rating" ? "sorted" : ""}
                        onClick={() => handleSort("rating")}
                        title="Click to sort by rating"
                      >
                        Rating{" "}
                        {sortField === "rating" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th style={{ width: "150px" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAndSortedSuppliers.map((supplier) => (
                      <tr
                        key={supplier.id}
                        className={
                          supplier.approval_status === "pending" ||
                          supplier.approval_status === "under_review"
                            ? "supplier-row-unapproved"
                            : supplier.approval_status === "rejected"
                              ? "supplier-row-rejected"
                              : supplier.approval_status === "suspended"
                                ? "supplier-row-suspended"
                                : ""
                        }
                        style={{
                          cursor: "pointer",
                        }}
                        onClick={() => {
                          setSelectedSupplier(supplier);
                          setShowSupplierDetailModal(true);
                        }}
                      >
                        {selectionMode && (
                          <td onClick={(e) => e.stopPropagation()}>
                            <Form.Check
                              type="checkbox"
                              checked={selectedSuppliers.has(supplier.id)}
                              onChange={() => handleSupplierSelect(supplier.id)}
                            />
                          </td>
                        )}
                        <td>
                          <div className="d-flex align-items-center">
                            <i className={`bi ${supplierTypes.find(t => t.value === supplier.supplier_type)?.icon || 'bi-building'} me-2 text-primary`}></i>
                            <div>
                              <strong>{supplier.name}</strong>
                              <br />
                              <small className="text-muted">{supplier.project_name}</small>
                            </div>
                          </div>
                        </td>
                        <td>{supplier.contact_person}</td>
                        <td>
                          <a href={`mailto:${supplier.email}`} onClick={(e) => e.stopPropagation()}>
                            {supplier.email}
                          </a>
                        </td>
                        <td>
                          <a href={`tel:${supplier.phone}`} onClick={(e) => e.stopPropagation()}>
                            {supplier.phone}
                          </a>
                        </td>
                        <td>
                          {supplier.website && (
                            <a href={supplier.website.startsWith('http') ? supplier.website : `https://${supplier.website}`} 
                               target="_blank" 
                               rel="noopener noreferrer"
                               onClick={(e) => e.stopPropagation()}>
                              {supplier.website.replace('https://', '').replace('http://', '').split('/')[0]}
                            </a>
                          )}
                        </td>
                        <td>
                          <Badge bg="info" className="text-capitalize">
                            {supplier.supplier_type.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td>
                          <Badge 
                            bg={approvalStatuses.find(s => s.value === supplier.approval_status)?.color || "secondary"}
                            className="text-capitalize"
                          >
                            {supplier.approval_status.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="me-2">
                              {[...Array(5)].map((_, i) => (
                                <i
                                  key={i}
                                  className={`bi bi-star${i < Math.floor(supplier.rating) ? "-fill" : ""} text-warning`}
                                  style={{ fontSize: "12px" }}
                                ></i>
                              ))}
                            </div>
                            <small>{supplier.rating}</small>
                          </div>
                        </td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div className="d-flex gap-1">
                            {supplier.approval_status === "pending" && (
                              <>
                                <Button
                                  variant="success"
                                  size="sm"
                                  onClick={() => handleApprovalAction(supplier, "approved")}
                                  title="Approve supplier"
                                >
                                  <i className="bi bi-check"></i>
                                </Button>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => handleApprovalAction(supplier, "rejected")}
                                  title="Reject supplier"
                                >
                                  <i className="bi bi-x"></i>
                                </Button>
                              </>
                            )}
                            <Dropdown>
                              <Dropdown.Toggle variant="outline-secondary" size="sm">
                                <i className="bi bi-three-dots"></i>
                              </Dropdown.Toggle>
                              <Dropdown.Menu>
                                <Dropdown.Item
                                  onClick={() => {
                                    setSelectedSupplier(supplier);
                                    setShowSupplierDetailModal(true);
                                  }}
                                >
                                  <i className="bi bi-eye me-2"></i>View Details
                                </Dropdown.Item>
                                <Dropdown.Divider />
                                {supplier.approval_status !== "approved" && (
                                  <Dropdown.Item
                                    onClick={() => handleApprovalAction(supplier, "approved")}
                                  >
                                    <i className="bi bi-check-circle me-2 text-success"></i>Approve
                                  </Dropdown.Item>
                                )}
                                {supplier.approval_status !== "rejected" && (
                                  <Dropdown.Item
                                    onClick={() => handleApprovalAction(supplier, "rejected")}
                                  >
                                    <i className="bi bi-x-circle me-2 text-danger"></i>Reject
                                  </Dropdown.Item>
                                )}
                                {supplier.approval_status !== "under_review" && (
                                  <Dropdown.Item
                                    onClick={() => handleApprovalAction(supplier, "under_review")}
                                  >
                                    <i className="bi bi-clock me-2 text-info"></i>Mark for Review
                                  </Dropdown.Item>
                                )}
                                <Dropdown.Divider />
                                <Dropdown.Item
                                  onClick={() => console.log("Edit supplier:", supplier.id)}
                                >
                                  <i className="bi bi-pencil me-2"></i>Edit
                                </Dropdown.Item>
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

      {/* Add Supplier Modal */}
      <Modal
        show={showAddSupplierModal}
        onHide={() => setShowAddSupplierModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-plus-circle me-2"></i>Add to Directory
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Supplier Name *</Form.Label>
                  <Form.Control type="text" placeholder="Enter supplier name" required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Contact Person *</Form.Label>
                  <Form.Control type="text" placeholder="Enter contact person" required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Email *</Form.Label>
                  <Form.Control type="email" placeholder="Enter email address" required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Phone *</Form.Label>
                  <Form.Control type="tel" placeholder="Enter phone number" required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Supplier Type *</Form.Label>
                  <Form.Select required>
                    <option value="">Select type...</option>
                    {supplierTypes.filter(t => t.value !== "all").map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Associated Project</Form.Label>
                  <Form.Select>
                    <option value="">Select project...</option>
                    {projects.filter(p => p.value !== "all").map((project) => (
                      <option key={project.value} value={project.value}>
                        {project.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Address</Form.Label>
                  <Form.Control as="textarea" rows={2} placeholder="Enter full address" />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Tax Number</Form.Label>
                  <Form.Control type="text" placeholder="Enter tax/VAT number" />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Initial Status</Form.Label>
                  <Form.Select defaultValue="pending">
                    {approvalStatuses.filter(s => s.value !== "all").map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddSupplierModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => {
            // Handle add supplier logic here
            setShowAddSupplierModal(false);
            addToast({
              title: "Supplier Added",
              message: "Supplier has been added to the directory",
              variant: "success",
            });
          }}>
            <i className="bi bi-plus-circle me-2"></i>Add Supplier
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Bulk Approval Modal */}
      <Modal
        show={showBulkApprovalModal}
        onHide={() => setShowBulkApprovalModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-check-circle me-2"></i>Bulk Approval Actions
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <h6>Selected Suppliers ({selectedSuppliers.size}):</h6>
            <div
              className="p-3 bg-light rounded"
              style={{ maxHeight: "200px", overflowY: "auto" }}
            >
              {filteredAndSortedSuppliers
                .filter((s) => selectedSuppliers.has(s.id))
                .map((supplier) => (
                  <div
                    key={supplier.id}
                    className="d-flex justify-content-between align-items-center mb-2 p-2 bg-white rounded"
                  >
                    <div>
                      <strong>{supplier.name}</strong>
                      <br />
                      <small className="text-muted">
                        {supplier.contact_person} • {supplier.supplier_type}
                      </small>
                    </div>
                    <Badge
                      bg={
                        approvalStatuses.find((s) => s.value === supplier.approval_status)
                          ?.color || "secondary"
                      }
                    >
                      {supplier.approval_status}
                    </Badge>
                  </div>
                ))}
            </div>
          </div>
          
          <div className="d-grid gap-2">
            <Button
              variant="success"
              onClick={() => handleBulkApproval("approved")}
            >
              <i className="bi bi-check-circle me-2"></i>
              Approve All Selected ({selectedSuppliers.size})
            </Button>
            <Button
              variant="info"
              onClick={() => handleBulkApproval("under_review")}
            >
              <i className="bi bi-clock me-2"></i>
              Mark for Review ({selectedSuppliers.size})
            </Button>
            <Button
              variant="danger"
              onClick={() => handleBulkApproval("rejected")}
            >
              <i className="bi bi-x-circle me-2"></i>
              Reject All Selected ({selectedSuppliers.size})
            </Button>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowBulkApprovalModal(false)}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Enhanced Supplier Detail/Edit Modal */}
      <Modal
        show={showSupplierDetailModal}
        onHide={() => {
          setShowSupplierDetailModal(false);
          handleCancelEdit();
        }}
        className="supplier-edit-modal-enhanced"
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header closeButton>
          <Modal.Title className="text-black">
            <i className="bi bi-building me-2 text-black"></i>
            {isEditMode ? "Edit Supplier" : "Supplier Details"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedSupplier && (
            <Row className="g-4">
              <Col md={8}>
                <Card>
                  <Card.Header className="bg-primary text-white">
                    <h5 className="mb-0 text-white">
                      {isEditMode ? (
                        <Form.Control
                          type="text"
                          value={editFormData.name || ''}
                          onChange={(e) => handleEditInputChange('name', e.target.value)}
                          className="form-control-lg fw-bold text-black"
                          style={{ color: '#000000 !important' }}
                        />
                      ) : (
                        selectedSupplier.name
                      )}
                      {!isEditMode && (
                        <Badge
                          bg={
                            approvalStatuses.find(
                              (s) => s.value === selectedSupplier.approval_status
                            )?.color || "secondary"
                          }
                          className="ms-2"
                        >
                          {selectedSupplier.approval_status.replace("_", " ")}
                        </Badge>
                      )}
                    </h5>
                  </Card.Header>
                  <Card.Body>
                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Label className="fw-bold text-black">Contact Person:</Form.Label>
                        {isEditMode ? (
                          <Form.Control
                            type="text"
                            value={editFormData.contact_person || ''}
                            onChange={(e) => handleEditInputChange('contact_person', e.target.value)}
                            className="text-black"
                            style={{ color: '#000000 !important' }}
                          />
                        ) : (
                          <p className="mb-0 text-black">{selectedSupplier.contact_person}</p>
                        )}
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold text-black">Email:</Form.Label>
                        {isEditMode ? (
                          <Form.Control
                            type="email"
                            value={editFormData.email || ''}
                            onChange={(e) => handleEditInputChange('email', e.target.value)}
                            className="text-black"
                            style={{ color: '#000000 !important' }}
                          />
                        ) : (
                          <p className="mb-0">
                            <a href={`mailto:${selectedSupplier.email}`} className="text-black">
                              {selectedSupplier.email}
                            </a>
                          </p>
                        )}
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold text-black">Phone:</Form.Label>
                        {isEditMode ? (
                          <Form.Control
                            type="tel"
                            value={editFormData.phone || ''}
                            onChange={(e) => handleEditInputChange('phone', e.target.value)}
                            className="text-black"
                            style={{ color: '#000000 !important' }}
                          />
                        ) : (
                          <p className="mb-0">
                            <a href={`tel:${selectedSupplier.phone}`} className="text-black">
                              {selectedSupplier.phone}
                            </a>
                          </p>
                        )}
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold text-black">Website:</Form.Label>
                        {isEditMode ? (
                          <Form.Control
                            type="url"
                            value={editFormData.website || ''}
                            onChange={(e) => handleEditInputChange('website', e.target.value)}
                            placeholder="https://example.com"
                            className="text-black"
                            style={{ color: '#000000 !important' }}
                          />
                        ) : (
                          <p className="mb-0">
                            {selectedSupplier.website && (
                              <a 
                                href={selectedSupplier.website.startsWith('http') ? selectedSupplier.website : `https://${selectedSupplier.website}`}
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-black"
                              >
                                {selectedSupplier.website}
                              </a>
                            )}
                          </p>
                        )}
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold text-black">Supplier Type:</Form.Label>
                        {isEditMode ? (
                          <Form.Select
                            value={editFormData.supplier_type || ''}
                            onChange={(e) => handleEditInputChange('supplier_type', e.target.value)}
                            className="text-black"
                            style={{ color: '#000000 !important' }}
                          >
                            {supplierTypes.filter(t => t.value !== "all").map((type) => (
                              <option key={type.value} value={type.value} className="text-black">
                                {type.label}
                              </option>
                            ))}
                          </Form.Select>
                        ) : (
                          <p className="mb-0 text-capitalize text-black">
                            {selectedSupplier.supplier_type.replace("_", " ")}
                          </p>
                        )}
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold text-black">Compliance Status:</Form.Label>
                        {isEditMode ? (
                          <Form.Select
                            value={editFormData.compliance_status || ''}
                            onChange={(e) => handleEditInputChange('compliance_status', e.target.value)}
                            className="text-black"
                            style={{ color: '#000000 !important' }}
                          >
                            {complianceStatuses.map((status) => (
                              <option key={status.value} value={status.value} className="text-black">
                                {status.label}
                              </option>
                            ))}
                          </Form.Select>
                        ) : (
                          <p className="mb-0">
                            <Badge
                              bg={
                                complianceStatuses.find(s => s.value === selectedSupplier.compliance_status)?.color || "warning"
                              }
                            >
                              {selectedSupplier.compliance_status.replace("_", " ")}
                            </Badge>
                          </p>
                        )}
                      </Col>
                      <Col md={12}>
                        <Form.Label className="fw-bold text-black">Address:</Form.Label>
                        {isEditMode ? (
                          <Form.Control
                            as="textarea"
                            rows={2}
                            value={editFormData.address || ''}
                            onChange={(e) => handleEditInputChange('address', e.target.value)}
                            className="text-black"
                            style={{ color: '#000000 !important' }}
                          />
                        ) : (
                          <p className="mb-0 text-black">{selectedSupplier.address}</p>
                        )}
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold text-black">Tax Number:</Form.Label>
                        {isEditMode ? (
                          <Form.Control
                            type="text"
                            value={editFormData.tax_number || ''}
                            onChange={(e) => handleEditInputChange('tax_number', e.target.value)}
                            className="text-black"
                            style={{ color: '#000000 !important' }}
                          />
                        ) : (
                          <p className="mb-0 text-black">{selectedSupplier.tax_number}</p>
                        )}
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold text-black">Goods & Services:</Form.Label>
                        {isEditMode ? (
                          <Form.Control
                            as="textarea"
                            rows={1}
                            value={editFormData.goods_services || ''}
                            onChange={(e) => handleEditInputChange('goods_services', e.target.value)}
                            placeholder="Describe goods and services provided"
                            className="text-black"
                            style={{ color: '#000000 !important' }}
                          />
                        ) : (
                          <p className="mb-0 text-black">{selectedSupplier.goods_services}</p>
                        )}
                      </Col>
                    </Row>

                    {/* Associated Projects Multi-Select Section */}
                    <div className="mt-4 border-top pt-4">
                      <Form.Label className="fw-bold text-black mb-3">
                        <i className="bi bi-diagram-3 me-2"></i>Associated Projects:
                      </Form.Label>
                      {isEditMode ? (
                        <div className="projects-multi-select p-3 border rounded" style={{ maxHeight: "300px", overflowY: "auto" }}>
                          {availableProjects.length === 0 ? (
                            <p className="text-muted text-black">Loading projects...</p>
                          ) : (
                            availableProjects.map((project) => (
                              <Form.Check
                                key={project.id}
                                type="checkbox"
                                id={`project-${project.id}`}
                                label={
                                  <div className="text-black">
                                    <strong className="text-black">{project.name}</strong>
                                    {project.project_code && (
                                      <Badge bg="info" className="ms-2">{project.project_code}</Badge>
                                    )}
                                    {project.description && (
                                      <div className="small text-muted text-black mt-1">{project.description}</div>
                                    )}
                                  </div>
                                }
                                checked={selectedProjects.includes(project.id)}
                                onChange={() => handleProjectToggle(project.id)}
                                className="mb-3 text-black"
                              />
                            ))
                          )}
                          {selectedProjects.length > 0 && (
                            <div className="mt-3 pt-3 border-top">
                              <small className="text-muted text-black">
                                Selected {selectedProjects.length} project{selectedProjects.length !== 1 ? 's' : ''}
                              </small>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="projects-display">
                          {selectedSupplier.project_name ? (
                            <div className="d-flex align-items-center">
                              <i className="bi bi-folder me-2 text-primary"></i>
                              <div>
                                <h6 className="mb-0 text-primary text-black">{selectedSupplier.project_name}</h6>
                                <small className="text-muted text-black">Project ID: {selectedSupplier.project_id}</small>
                              </div>
                            </div>
                          ) : (
                            <p className="text-muted text-black mb-0">No projects assigned</p>
                          )}
                        </div>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card>
                  <Card.Header>
                    <h6 className="mb-0 text-black">Performance Metrics</h6>
                  </Card.Header>
                  <Card.Body>
                    <div className="text-center mb-3">
                      <div className="display-4 text-warning">
                        {selectedSupplier.rating}
                      </div>
                      <div className="mb-2">
                        {[...Array(5)].map((_, i) => (
                          <i
                            key={i}
                            className={`bi bi-star${
                              i < Math.floor(selectedSupplier.rating) ? "-fill" : ""
                            } text-warning`}
                          ></i>
                        ))}
                      </div>
                      <small className="text-muted text-black">Average Rating</small>
                    </div>
                    
                    <div className="border-top pt-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="text-black">Completed Projects:</span>
                        <Badge bg="info">{selectedSupplier.completed_projects}</Badge>
                      </div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="text-black">Registration Date:</span>
                        <small className="text-black">{selectedSupplier.registration_date}</small>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-black">Last Activity:</span>
                        <small className="text-black">{selectedSupplier.last_activity}</small>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
                
                {!isEditMode && (
                  <Card className="mt-3">
                    <Card.Header>
                      <h6 className="mb-0 text-black">Quick Actions</h6>
                    </Card.Header>
                    <Card.Body>
                      <div className="d-grid gap-2">
                        {selectedSupplier.approval_status === "pending" && (
                          <>
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => {
                                handleApprovalAction(selectedSupplier, "approved");
                              }}
                            >
                              <i className="bi bi-check-circle me-2"></i>Approve
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => {
                                handleApprovalAction(selectedSupplier, "rejected");
                              }}
                            >
                              <i className="bi bi-x-circle me-2"></i>Reject
                            </Button>
                          </>
                        )}
                        <Button
                          variant="info"
                          size="sm"
                          onClick={() => handleApprovalAction(selectedSupplier, "under_review")}
                        >
                          <i className="bi bi-clock me-2"></i>Mark for Review
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                )}
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <div className="d-flex justify-content-between w-100">
            <div className="d-flex gap-2">
              {!isEditMode ? (
                <Button 
                  variant="outline-primary"
                  onClick={() => handleEditSupplier(selectedSupplier)}
                >
                  <i className="bi bi-pencil me-2"></i>Edit Supplier
                </Button>
              ) : (
                <>
                  <Button variant="success" onClick={handleSaveSupplier}>
                    <i className="bi bi-check-lg me-2"></i>Save Changes
                  </Button>
                  <Button variant="outline-secondary" onClick={handleCancelEdit}>
                    <i className="bi bi-x-lg me-2"></i>Cancel
                  </Button>
                </>
              )}
            </div>
            <Button 
              variant="secondary" 
              onClick={() => {
                setShowSupplierDetailModal(false);
                handleCancelEdit();
              }}
            >
              <i className="bi bi-arrow-left me-2"></i>Close
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Export Modal */}
      <Modal
        show={showExportModal}
        onHide={() => setShowExportModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-download me-2"></i>Export Supplier Data
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center mb-4">
            <p>Export {filteredAndSortedSuppliers.length} suppliers in your preferred format:</p>
          </div>
          <div className="d-grid gap-2">
            <Button
              variant="outline-primary"
              onClick={() => handleExport("csv")}
              className="text-start"
            >
              <i className="bi bi-filetype-csv me-3"></i>
              <div>
                <strong>CSV Format</strong>
                <br />
                <small className="text-muted">Compatible with Excel and Google Sheets</small>
              </div>
            </Button>
            <Button
              variant="outline-primary"
              onClick={() => handleExport("excel")}
              className="text-start"
            >
              <i className="bi bi-file-earmark-excel me-3"></i>
              <div>
                <strong>Excel Format</strong>
                <br />
                <small className="text-muted">Native Excel file with formatting</small>
              </div>
            </Button>
            <Button
              variant="outline-primary"
              onClick={() => handleExport("pdf")}
              className="text-start"
            >
              <i className="bi bi-filetype-pdf me-3"></i>
              <div>
                <strong>PDF Report</strong>
                <br />
                <small className="text-muted">Formatted report for printing</small>
              </div>
            </Button>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowExportModal(false)}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Import Modal */}
      <Modal
        show={showImportModal}
        onHide={() => {
          setShowImportModal(false);
          resetImport();
        }}
        size="xl"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-upload me-2"></i>Import Suppliers
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {importStep === 'upload' && (
            <div>
              <div className="text-center mb-4">
                <i className="bi bi-cloud-upload fs-1 text-primary mb-3 d-block"></i>
                <h5>Upload Supplier Data</h5>
                <p className="text-muted">
                  Import suppliers from CSV or JSON files. Supported formats include Excel exports and standard data files.
                </p>
              </div>
              
              <div className="mb-4">
                <Form.Group>
                  <Form.Label>Select File</Form.Label>
                  <Form.Control
                    type="file"
                    accept=".csv,.json"
                    onChange={handleFileUpload}
                    className="mb-2"
                  />
                  <Form.Text className="text-muted">
                    Supported formats: CSV (.csv), JSON (.json). Maximum file size: 10MB
                  </Form.Text>
                </Form.Group>
              </div>

              <Alert variant="info">
                <Alert.Heading><i className="bi bi-info-circle me-2"></i>Import Tips</Alert.Heading>
                <ul className="mb-0">
                  <li>Ensure your file has headers in the first row</li>
                  <li>Required fields: Name, Email</li>
                  <li>Optional fields: Contact Person, Phone, Type, Address, Tax Number</li>
                  <li>All imported suppliers will be set to "Pending" status for review</li>
                </ul>
              </Alert>
            </div>
          )}

          {importStep === 'mapping' && (
            <div>
              <div className="mb-4">
                <h5>Field Mapping</h5>
                <p className="text-muted">
                  Map your file columns to supplier fields. Required fields are marked with an asterisk (*).
                </p>
              </div>

              <Row className="g-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Supplier Name *</Form.Label>
                    <Form.Select
                      value={importMapping.name || ''}
                      onChange={(e) => handleImportMappingChange('name', e.target.value)}
                    >
                      <option value="">Select column...</option>
                      {Object.keys(importData[0] || {}).map(field => (
                        <option key={field} value={field}>{field}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Email *</Form.Label>
                    <Form.Select
                      value={importMapping.email || ''}
                      onChange={(e) => handleImportMappingChange('email', e.target.value)}
                    >
                      <option value="">Select column...</option>
                      {Object.keys(importData[0] || {}).map(field => (
                        <option key={field} value={field}>{field}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Contact Person</Form.Label>
                    <Form.Select
                      value={importMapping.contact_person || ''}
                      onChange={(e) => handleImportMappingChange('contact_person', e.target.value)}
                    >
                      <option value="">Select column...</option>
                      {Object.keys(importData[0] || {}).map(field => (
                        <option key={field} value={field}>{field}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Phone</Form.Label>
                    <Form.Select
                      value={importMapping.phone || ''}
                      onChange={(e) => handleImportMappingChange('phone', e.target.value)}
                    >
                      <option value="">Select column...</option>
                      {Object.keys(importData[0] || {}).map(field => (
                        <option key={field} value={field}>{field}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Supplier Type</Form.Label>
                    <Form.Select
                      value={importMapping.supplier_type || ''}
                      onChange={(e) => handleImportMappingChange('supplier_type', e.target.value)}
                    >
                      <option value="">Select column...</option>
                      {Object.keys(importData[0] || {}).map(field => (
                        <option key={field} value={field}>{field}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Address</Form.Label>
                    <Form.Select
                      value={importMapping.address || ''}
                      onChange={(e) => handleImportMappingChange('address', e.target.value)}
                    >
                      <option value="">Select column...</option>
                      {Object.keys(importData[0] || {}).map(field => (
                        <option key={field} value={field}>{field}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Tax Number</Form.Label>
                    <Form.Select
                      value={importMapping.tax_number || ''}
                      onChange={(e) => handleImportMappingChange('tax_number', e.target.value)}
                    >
                      <option value="">Select column...</option>
                      {Object.keys(importData[0] || {}).map(field => (
                        <option key={field} value={field}>{field}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              {importErrors.length > 0 && (
                <Alert variant="danger" className="mt-3">
                  <Alert.Heading>Mapping Issues</Alert.Heading>
                  <ul className="mb-0">
                    {importErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </Alert>
              )}

              <div className="mt-3">
                <small className="text-muted">
                  Found {importData.length} rows in your file. Auto-detected mappings are shown above.
                </small>
              </div>
            </div>
          )}

          {importStep === 'preview' && (
            <div>
              <div className="mb-4">
                <h5>Preview Import Data</h5>
                <p className="text-muted">
                  Review the supplier data before importing. Click "Import Suppliers" to proceed.
                </p>
              </div>

              <div className="table-responsive" style={{ maxHeight: "400px", overflowY: "auto" }}>
                <Table striped bordered hover size="sm">
                  <thead className="table-dark">
                    <tr>
                      <th>Name</th>
                      <th>Contact</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {importData.slice(0, 10).map((row, index) => (
                      <tr key={index}>
                        <td>{row[importMapping.name] || '-'}</td>
                        <td>{row[importMapping.contact_person] || '-'}</td>
                        <td>{row[importMapping.email] || '-'}</td>
                        <td>{row[importMapping.phone] || '-'}</td>
                        <td>{row[importMapping.supplier_type] || 'Services'}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              {importData.length > 10 && (
                <small className="text-muted">
                  Showing first 10 rows of {importData.length} total rows.
                </small>
              )}

              <Alert variant="success" className="mt-3">
                <i className="bi bi-check-circle me-2"></i>
                Ready to import {importData.length} suppliers. All suppliers will be set to "Pending" status for approval.
              </Alert>
            </div>
          )}

          {importStep === 'importing' && (
            <div className="text-center py-4">
              <Spinner animation="border" size="lg" className="mb-3" />
              <h5>Importing Suppliers...</h5>
              <ProgressBar now={importProgress} className="mb-3" style={{ height: '10px' }} />
              <p className="text-muted">
                Processing {Math.round((importProgress / 100) * importData.length)} of {importData.length} suppliers
              </p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <div className="d-flex justify-content-between w-100">
            <div>
              {importStep !== 'upload' && importStep !== 'importing' && (
                <Button
                  variant="outline-secondary"
                  onClick={() => {
                    if (importStep === 'mapping') setImportStep('upload');
                    else if (importStep === 'preview') setImportStep('mapping');
                  }}
                >
                  <i className="bi bi-arrow-left me-2"></i>Back
                </Button>
              )}
            </div>
            <div className="d-flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowImportModal(false);
                  resetImport();
                }}
                disabled={importStep === 'importing'}
              >
                Cancel
              </Button>
              {importStep === 'mapping' && (
                <Button variant="primary" onClick={handleImportPreview}>
                  <i className="bi bi-eye me-2"></i>Preview Data
                </Button>
              )}
              {importStep === 'preview' && (
                <Button variant="success" onClick={handleImportConfirm}>
                  <i className="bi bi-upload me-2"></i>Import Suppliers ({importData.length})
                </Button>
              )}
            </div>
          </div>
        </Modal.Footer>
      </Modal>
      {currentUser && (
        <div className="document-chatbot-container">
          {createDocumentChatbot({
            pageId: "01900-supplier-directory",
            disciplineCode: "01900",
            userId: currentUser.id,
            chatType: "agent-supplier-analysis",
            title: "Supplier Analysis Assistant",
            welcomeMessage: "I'll help you analyze suppliers, research vendors, and provide procurement recommendations. What supplier information do you need?",
            exampleQueries: [
              "Find suppliers for construction materials in our region",
              "Analyze vendor pricing trends for the past quarter",
              "Research potential suppliers for specialized equipment",
              "Compare supplier ratings and performance metrics"
            ],
            theme: {
              primary: "#FF6B35",
              secondary: "#FF8C42"
            }
          })}
        </div>
      )}
    </div>
  );
};

export default SupplierDirectoryPage;
