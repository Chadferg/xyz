import React, { useState, useEffect, useCallback } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import { createDocumentChatbot } from '@components/chatbots/chatbotService.js';
import VoiceCallModal from './modals/01900-VoiceCallModal.js';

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
  const [showVoiceCallModal, setShowVoiceCallModal] = useState(false);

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
      console.log("[SupplierDirectory] Fetching projects with ultra-minimal query...");

      // Use ultra-minimal query to avoid all schema issues
      const { data, error } = await supabaseClient
        .from('projects')
        .select('id, name')
        .order('name', { ascending: true });

      if (error) {
        console.warn("[SupplierDirectory] Projects query failed:", error.message);
        console.log("[SupplierDirectory] Using mock data fallback");

        // Use mock projects as fallback
        setAvailableProjects([
          { id: 'proj_001', name: 'Office Complex Alpha', project_code: 'OCA-001', description: 'Large office complex development' },
          { id: 'proj_002', name: 'Residential Tower Beta', project_code: 'RTB-001', description: 'High-rise residential development' },
          { id: 'proj_003', name: 'Industrial Park Gamma', project_code: 'IPG-001', description: 'Industrial park construction' },
          { id: 'proj_004', name: 'Shopping Center Delta', project_code: 'SCD-001', description: 'Retail shopping center' },
        ]);
        return;
      }

      if (!data || data.length === 0) {
        console.log("[SupplierDirectory] No projects found in database, using mock data");
        setAvailableProjects([
          { id: 'proj_001', name: 'Office Complex Alpha', project_code: 'OCA-001', description: 'Large office complex development' },
          { id: 'proj_002', name: 'Residential Tower Beta', project_code: 'RTB-001', description: 'High-rise residential development' },
          { id: 'proj_003', name: 'Industrial Park Gamma', project_code: 'IPG-001', description: 'Industrial park construction' },
          { id: 'proj_004', name: 'Shopping Center Delta', project_code: 'SCD-001', description: 'Retail shopping center' },
        ]);
        return;
      }

      // Transform minimal data to expected structure
      const transformedProjects = data.map(project => ({
        id: project.id,
        name: project.name,
        project_code: `P${project.id?.slice(-4) || '0001'}`,
        description: 'Project description available',
        status: 'active'
      }));

      setAvailableProjects(transformedProjects);
      console.log(`[SupplierDirectory] Projects loaded: ${transformedProjects.length} items`);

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

  const handleVoiceCall = (supplier) => {
    console.log('[SupplierDirectory] Opening voice call modal for: ', supplier);

    if (!supplier.phone || !supplier.phone.trim()) {
      addToast({
        title: 'Call Failed',
        message: 'No phone number available for this supplier',
        variant: 'warning'
      });
      return;
    }

    // Set the selected supplier and open the voice call modal
    setSelectedSupplier(supplier);
    setShowVoiceCallModal(true);
  };

  const handleViewSupplier = (supplier) => {
    console.log('[SupplierDirectory] Viewing supplier details:', supplier);

    setSelectedSupplier(supplier);
    setShowSupplierDetailModal(true);

    // Show toast notification
    addToast({
      title: 'Viewing Supplier',
      message: `Opening details for ${supplier.name}`,
      variant: 'info'
    });
  };

  // Custom CSS styles
  const styles = {
    container: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      padding: '20px',
      backgroundColor: '#f8f9fa',
      minHeight: '100vh'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      padding: '16px',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    title: {
      margin: 0,
      color: '#333',
      fontWeight: 600
    },
    subtitle: {
      margin: '4px 0 0 0',
      color: '#666',
      fontSize: '14px'
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px'
    },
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
      gap: '8px'
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
      color: 'white'
    },
    buttonSuccess: {
      backgroundColor: '#28a745',
      color: 'white'
    },
    buttonInfo: {
      backgroundColor: '#17a2b8',
      color: 'white'
    },
    buttonDanger: {
      backgroundColor: '#dc3545',
      color: 'white'
    },
    buttonWarning: {
      backgroundColor: '#ffc107',
      color: '#212529'
    },
    buttonPrimary: {
      backgroundColor: '#007bff',
      color: 'white',
      border: '1px solid #007bff'
    },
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
      margin: 0,
      fontSize: '12px',
      color: '#999'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginBottom: '24px'
    },
    cardHeader: {
      padding: '16px',
      borderBottom: '1px solid #eee',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px 8px 0 0'
    },
    cardTitle: {
      margin: 0,
      fontSize: '18px',
      color: '#333'
    },
    cardBody: {
      padding: '16px'
    },
    formGroup: {
      marginBottom: '16px'
    },
    formLabel: {
      display: 'block',
      marginBottom: '4px',
      fontWeight: '500',
      color: '#333'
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
    row: {
      display: 'flex',
      flexWrap: 'wrap',
      margin: '0 -8px'
    },
    col: {
      padding: '0 8px',
      flex: 1,
      minWidth: '200px'
    },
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
    badge: {
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      textTransform: 'capitalize'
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
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '90vh',
      overflowY: 'auto'
    },
    modalHeader: {
      padding: '16px 24px',
      borderBottom: '1px solid #eee',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    modalTitle: {
      margin: 0,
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
    spinner: {
      display: 'inline-block',
      width: '20px',
      height: '20px',
      border: '2px solid #f3f3f3',
      borderTop: '2px solid #007bff',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    '@keyframes spin': {
      '0%': { transform: 'rotate(0deg)' },
      '100%': { transform: 'rotate(360deg)' }
    }
  };

  if (isLoading && suppliers.length === 0) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '300px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={styles.spinner}></div>
          <div style={{ marginTop: '12px' }}>Loading Supplier Directory...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Accordion Component */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h4 style={styles.title}>
            <span style={{ marginRight: '8px' }}>👥</span>Supplier Directory
          </h4>
          <p style={styles.subtitle}>
            Comprehensive supplier management and approval system
          </p>
        </div>
        <div style={styles.buttonGroup}>
          <button
            style={{...styles.button, ...styles.buttonInfo}}
            title="Import suppliers from file"
            onClick={() => setShowImportModal(true)}
          >
            <span>📤</span>Import
          </button>
          <button
            style={{...styles.button, ...styles.buttonSuccess}}
            title="Export supplier data"
            onClick={() => setShowExportModal(true)}
          >
            <span>📥</span>Export
          </button>
          <button
            style={{...styles.button, ...styles.buttonInfo}}
            title="Sync contacts with external systems"
            onClick={() => addToast({
              title: "Sync Started",
              message: "Contact synchronization initiated",
              variant: "info",
            })}
          >
            <span>🔄</span>Sync Contacts
          </button>
          {selectedSuppliers.size > 0 && (
            <button
              style={{...styles.button, ...styles.buttonPrimary}}
              title="Bulk approve selected suppliers"
              onClick={() => setShowBulkApprovalModal(true)}
            >
              <span>✅</span>
              Bulk Approve ({selectedSuppliers.size})
            </button>
          )}
          <button
            style={{...styles.button, ...styles.buttonSecondary}}
            title="Refresh supplier list"
            onClick={fetchSuppliers}
            disabled={isLoading}
          >
            <span>🔄</span>
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '12px',
          borderRadius: '4px',
          marginBottom: '24px',
          border: '1px solid #f5c6cb'
        }}>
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
          >
            ×
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div style={styles.statsContainer}>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#007bff'}}>👥</div>
          <h6 style={styles.statTitle}>Total Suppliers</h6>
          <h4 style={{...styles.statValue, color: '#007bff'}}>{stats.totalSuppliers}</h4>
          <small style={styles.statSubtitle}>Registered suppliers</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#28a745'}}>✅</div>
          <h6 style={styles.statTitle}>Approved</h6>
          <h4 style={{...styles.statValue, color: '#28a745'}}>{stats.approvedSuppliers}</h4>
          <small style={styles.statSubtitle}>Active suppliers</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#ffc107'}}>⏳</div>
          <h6 style={styles.statTitle}>Pending</h6>
          <h4 style={{...styles.statValue, color: '#ffc107'}}>{stats.pendingSuppliers}</h4>
          <small style={styles.statSubtitle}>Awaiting approval</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#17a2b8'}}>⭐</div>
          <h6 style={styles.statTitle}>Average Rating</h6>
          <h4 style={{...styles.statValue, color: '#17a2b8'}}>{stats.averageRating}</h4>
          <small style={styles.statSubtitle}>Out of 5.0</small>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={styles.card}>
        <div style={styles.cardBody}>
          <div style={styles.row}>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Search Suppliers</label>
                <div style={{ display: 'flex' }}>
                  <span style={{
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    borderRight: 'none',
                    borderRadius: '4px 0 0 4px',
                    backgroundColor: '#f8f9fa'
                  }}>🔍</span>
                  <input
                    type="text"
                    style={styles.formControl}
                    placeholder="Search by name, email, phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Supplier Type</label>
                <select
                  style={styles.formSelect}
                  value={supplierTypeFilter}
                  onChange={(e) => setSupplierTypeFilter(e.target.value)}
                >
                  {supplierTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Status</label>
                <select
                  style={styles.formSelect}
                  value={approvalStatusFilter}
                  onChange={(e) => setApprovalStatusFilter(e.target.value)}
                >
                  {approvalStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Project</label>
                <select
                  style={styles.formSelect}
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                >
                  {projects.map((project) => (
                    <option key={project.value} value={project.value}>
                      {project.label}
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
                    setSupplierTypeFilter("all");
                    setApprovalStatusFilter("all");
                    setProjectFilter("all");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '12px'
          }}>
            <small style={{ color: '#666' }}>
              Showing {filteredAndSortedSuppliers.length} of {suppliers.length} suppliers
            </small>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {selectedSuppliers.size > 0 && (
                <>
                  <span style={{
                    backgroundColor: '#007bff',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px'
                  }}>
                    {selectedSuppliers.size} selected
                  </span>
                  <button
                    style={{...styles.button, ...styles.buttonSuccess, fontSize: '12px', padding: '4px 8px'}}
                    onClick={() => setShowBulkApprovalModal(true)}
                    title="Bulk approve selected suppliers"
                  >
                    <span>✅</span>
                    Bulk Actions
                  </button>
                  <button
                    style={{...styles.button, ...styles.buttonSecondary, fontSize: '12px', padding: '4px 8px'}}
                    onClick={handleClearSelection}
                    title="Clear selection"
                  >
                    <span>❌</span>
                    Clear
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

      {/* Supplier Table */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h5 style={styles.cardTitle}>
            <span style={{ marginRight: '8px' }}>📋</span>Supplier Directory
          </h5>
        </div>
        <div style={styles.cardBody}>
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={styles.spinner}></div>
              <div style={{ marginTop: '12px' }}>Loading suppliers...</div>
            </div>
          ) : filteredAndSortedSuppliers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>👥</div>
              <p style={{ color: '#666' }}>
                No suppliers found matching your criteria.
              </p>
              <button 
                style={{...styles.button, ...styles.buttonPrimary}}
                onClick={() => setShowAddSupplierModal(true)}
              >
                <span>➕</span>Add First Supplier
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead style={styles.tableHeader}>
                  <tr>
                    {selectionMode && (
                      <th style={{...styles.tableHeaderCell, width: '50px'}}>
                        <input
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
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "name" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("name")}
                      title="Click to sort by name"
                    >
                      Name {sortField === "name" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th 
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "contact_person" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("contact_person")}
                      title="Click to sort by contact person"
                    >
                      Contact Person {sortField === "contact_person" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th 
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "email" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("email")}
                      title="Click to sort by email"
                    >
                      Email {sortField === "email" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th 
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "phone" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("phone")}
                      title="Click to sort by phone"
                    >
                      Phone {sortField === "phone" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th 
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "website" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("website")}
                      title="Click to sort by website"
                    >
                      Website {sortField === "website" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th 
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "supplier_type" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("supplier_type")}
                      title="Click to sort by type"
                    >
                      Type {sortField === "supplier_type" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th 
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "approval_status" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("approval_status")}
                      title="Click to sort by status"
                    >
                      Status {sortField === "approval_status" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th 
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "rating" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("rating")}
                      title="Click to sort by rating"
                    >
                      Rating {sortField === "rating" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th style={{...styles.tableHeaderCell, width: '150px'}}>Actions</th>
                  </tr>
                </thead>
                <tbody style={styles.tableBody}>
                  {filteredAndSortedSuppliers.map((supplier) => (
                    <tr
                      key={supplier.id}
                      style={{
                        ...styles.tableRow,
                        backgroundColor: 'white',
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        setSelectedSupplier(supplier);
                        setShowSupplierDetailModal(true);
                      }}
                    >
                      {selectionMode && (
                        <td style={styles.tableCell} onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedSuppliers.has(supplier.id)}
                            onChange={() => handleSupplierSelect(supplier.id)}
                          />
                        </td>
                      )}
                      <td style={styles.tableCell}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <span style={{ marginRight: '8px' }}>🏢</span>
                          <div>
                            <strong>{supplier.name}</strong>
                            <br />
                            <small style={{ color: '#666' }}>{supplier.project_name}</small>
                          </div>
                        </div>
                      </td>
                      <td style={styles.tableCell}>{supplier.contact_person}</td>
                      <td style={styles.tableCell}>
                        <a 
                          href={`mailto:${supplier.email}`} 
                          onClick={(e) => e.stopPropagation()}
                          style={{ color: '#007bff', textDecoration: 'none' }}
                        >
                          {supplier.email}
                        </a>
                      </td>
                      <td style={styles.tableCell}>
                        <a 
                          href={`tel:${supplier.phone}`} 
                          onClick={(e) => e.stopPropagation()}
                          style={{ color: '#007bff', textDecoration: 'none' }}
                        >
                          {supplier.phone}
                        </a>
                      </td>
                      <td style={styles.tableCell}>
                        {supplier.website && (
                          <a 
                            href={supplier.website.startsWith('http') ? supplier.website : `https://${supplier.website}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            style={{ color: '#007bff', textDecoration: 'none' }}
                          >
                            {supplier.website.replace('https://', '').replace('http://', '').split('/')[0]}
                          </a>
                        )}
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: '#d1ecf1',
                          color: '#0c5460'
                        }}>
                          {supplier.supplier_type.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: approvalStatuses.find(s => s.value === supplier.approval_status)?.color === 'success' ? '#d4edda' :
                                         approvalStatuses.find(s => s.value === supplier.approval_status)?.color === 'danger' ? '#f8d7da' :
                                         approvalStatuses.find(s => s.value === supplier.approval_status)?.color === 'warning' ? '#fff3cd' :
                                         approvalStatuses.find(s => s.value === supplier.approval_status)?.color === 'info' ? '#d1ecf1' :
                                         '#e2e3e5',
                          color: approvalStatuses.find(s => s.value === supplier.approval_status)?.color === 'success' ? '#155724' :
                                 approvalStatuses.find(s => s.value === supplier.approval_status)?.color === 'danger' ? '#721c24' :
                                 approvalStatuses.find(s => s.value === supplier.approval_status)?.color === 'warning' ? '#856404' :
                                 approvalStatuses.find(s => s.value === supplier.approval_status)?.color === 'info' ? '#0c5460' :
                                 '#383d41'
                        }}>
                          {supplier.approval_status.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <div style={{ marginRight: '8px' }}>
                            {[...Array(5)].map((_, i) => (
                              <span
                                key={i}
                                style={{
                                  color: i < Math.floor(supplier.rating) ? '#ffc107' : '#ddd',
                                  fontSize: '12px'
                                }}
                              >
                                ⭐
                              </span>
                            ))}
                          </div>
                          <small>{supplier.rating}</small>
                        </div>
                      </td>
                      <td style={{...styles.tableCell, display: 'flex', gap: '4px'}} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {supplier.phone && supplier.phone.trim() && (
                            <button
                              style={{
                                ...styles.button,
                                backgroundColor: '#f8f9fa',
                                color: '#28a745',
                                border: '1px solid #28a745',
                                padding: '4px 8px',
                                fontSize: '12px'
                              }}
                              onClick={() => handleVoiceCall(supplier)}
                              title={`Call ${supplier.contact_person || supplier.name}`}
                            >
                              📞
                            </button>
                          )}

                          <button
                            style={{
                              ...styles.button,
                              backgroundColor: '#f8f9fa',
                              color: '#6c757d',
                              border: '1px solid #6c757d',
                              padding: '4px 8px',
                              fontSize: '12px'
                            }}
                            onClick={() => handleViewSupplier(supplier)}
                            title="View supplier details"
                          >
                            👁️
                          </button>

                          <button
                            style={{
                              ...styles.button,
                              backgroundColor: '#f8f9fa',
                              color: '#17a2b8',
                              border: '1px solid #17a2b8',
                              padding: '4px 8px',
                              fontSize: '12px'
                            }}
                            onClick={() => handleEditSupplier(supplier)}
                            title="Edit supplier"
                          >
                            ✏️
                          </button>

                          {supplier.approval_status === "pending" && (
                            <>
                              <button
                                style={{...styles.button, ...styles.buttonSuccess, padding: '4px 8px', fontSize: '12px'}}
                                onClick={() => handleApprovalAction(supplier, "approved")}
                                title="Approve supplier"
                              >
                                ✓
                              </button>
                              <button
                                style={{...styles.button, ...styles.buttonDanger, padding: '4px 8px', fontSize: '12px'}}
                                onClick={() => handleApprovalAction(supplier, "rejected")}
                                title="Reject supplier"
                              >
                                ✕
                              </button>
                            </>
                          )}

                          <button
                            style={{...styles.button, ...styles.buttonSecondary, padding: '4px 8px', fontSize: '12px'}}
                            title="More actions"
                          >
                            ⋮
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

      {/* Voice Call Modal */}
      <VoiceCallModal
        show={showVoiceCallModal}
        onHide={() => setShowVoiceCallModal(false)}
        supplier={selectedSupplier}
        onCallComplete={(callData) => {
          console.log('[SupplierDirectory] Call completed:', callData);

          // Show completion toast
          addToast({
            title: 'Call Completed',
            message: `Call to ${callData.supplierName} lasted ${formatDuration(callData.duration)}`,
            variant: 'success'
          });
        }}
      />

    </div>
  );

  // Helper function for formatDuration
  function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
};

export default SupplierDirectoryPage;
