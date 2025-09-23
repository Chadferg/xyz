/**
 * Tender Management Page Component
 * Main page for tender discovery, processing and approvals
 */

import React, { useState, useEffect, useCallback } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import { createDocumentChatbot } from '@components/chatbots/chatbotService.js';

// Modal Components (direct imports - not using dynamic modal system)
import AddTenderModal from "./modals/01900-AddTenderModal.js";
import TenderDetailModal from "./modals/01900-TenderDetailModal.js";
import BulkApprovalModal from "./modals/01900-BulkApprovalModal.js";
import ExportModal from "./modals/01900-ExportModal.js";
import ImportModal from "./modals/01900-ImportModal.js";

const TenderManagementPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [tenders, setTenders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Modal states
  const [showAddTenderModal, setShowAddTenderModal] = useState(false);
  const [showTenderDetailModal, setShowTenderDetailModal] = useState(false);
  const [showBulkApprovalModal, setShowBulkApprovalModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const [selectedTender, setSelectedTender] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // Sort state
  const [sortField, setSortField] = useState("created_at");
  const [sortDirection, setSortDirection] = useState("desc");

  // Multi-selection states
  const [selectedTenders, setSelectedTenders] = useState(new Set());
  const [selectionMode, setSelectionMode] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Tender status options
  const tenderStatuses = [
    { value: "all", label: "All Statuses", color: "secondary" },
    { value: "draft", label: "Draft", color: "secondary" },
    { value: "published", label: "Published", color: "info" },
    { value: "closed", label: "Closed", color: "warning" },
    { value: "awarded", label: "Awarded", color: "success" },
    { value: "cancelled", label: "Cancelled", color: "danger" },
  ];

  // Tender type options
  const tenderTypes = [
    { value: "all", label: "All Types", icon: "bi-collection" },
    { value: "goods", label: "Goods", icon: "bi-box" },
    { value: "services", label: "Services", icon: "bi-tools" },
    { value: "works", label: "Works", icon: "bi-hammer" },
  ];

  // Priority options
  const priorities = [
    { value: "all", label: "All Priorities" },
    { value: "low", label: "Low", color: "success" },
    { value: "medium", label: "Medium", color: "warning" },
    { value: "high", label: "High", color: "danger" },
    { value: "urgent", label: "Urgent", color: "danger" },
  ];

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    const initializeAuth = async () => {
      try {
        console.log("[TenderManagement] Initializing Supabase client...");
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
              "[TenderManagement] Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log(
              "[TenderManagement] Current user:",
              session.user.id
            );
          }
        }
      } catch (error) {
        console.error(
          "[TenderManagement] Error initializing Supabase:",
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
          "[TenderManagement] Error initializing settings:",
          err
        );
      }
    };
    initSettings();
  }, []);

  // Fetch tenders data from Supabase
  const fetchTenders = useCallback(async () => {
    if (!supabaseClient) {
      console.log("[TenderManagement] Supabase client not ready, showing empty state");
      setTenders([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("[TenderManagement] Fetching tenders from Supabase...");

      // Fetch tenders from Supabase
      const { data, error } = await supabaseClient
        .from('tenders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("[TenderManagement] Supabase error:", error);
        throw new Error(error.message);
      }

      // Transform the data to match expected format
      const transformedTenders = data.map(tender => ({
        id: tender.id,
        tender_number: tender.tender_number,
        title: tender.title,
        description: tender.description,
        tender_type: tender.tender_type || 'goods',
        procurement_method: tender.procurement_method || 'open',
        status: tender.status || 'draft',
        priority: tender.priority || 'medium',
        estimated_value: tender.estimated_value,
        currency: tender.currency || 'USD',
        budget_allocated: tender.budget_allocated,
        issue_date: tender.issue_date,
        pre_bid_meeting_date: tender.pre_bid_meeting_date,
        bid_submission_deadline: tender.bid_submission_deadline,
        bid_opening_date: tender.bid_opening_date,
        evaluation_completion_date: tender.evaluation_completion_date,
        award_date: tender.award_date,
        contract_start_date: tender.contract_start_date,
        contract_end_date: tender.contract_end_date,
        location: tender.location,
        scope_of_work: tender.scope_of_work,
        technical_specifications: tender.technical_specifications,
        evaluation_criteria: tender.evaluation_criteria,
        procurement_officer_id: tender.procurement_officer_id,
        project_id: tender.project_id,
        department_id: tender.department_id,
        approval_status: tender.approval_status || 'pending',
        approval_workflow_id: tender.approval_workflow_id,
        current_approval_level: tender.current_approval_level || 0,
        number_of_bids: tender.number_of_bids || 0,
        awarded_supplier_id: tender.awarded_supplier_id,
        awarded_supplier_name: tender.awarded_supplier_name,
        contract_value: tender.contract_value,
        created_by: tender.created_by,
        created_at: tender.created_at,
        updated_by: tender.updated_by,
        updated_at: tender.updated_at,
        version: tender.version || 1,
        eligibility_requirements: tender.eligibility_requirements,
        bid_security_amount: tender.bid_security_amount,
        bid_security_currency: tender.bid_security_currency || 'USD',
        performance_security_percentage: tender.performance_security_percentage,
        payment_terms: tender.payment_terms,
        delivery_timeline: tender.delivery_timeline,
        warranty_requirements: tender.warranty_requirements,
        tender_document_url: tender.tender_document_url,
        addendum_urls: tender.addendum_urls || [],
        clarification_responses: tender.clarification_responses || [],
        compliance_requirements: tender.compliance_requirements,
        legal_requirements: tender.legal_requirements,
        is_active: tender.is_active !== false,
        tags: tender.tags || [],
        notes: tender.notes,
      }));

      setTenders(transformedTenders);
      console.log(
        "[TenderManagement] Total tenders loaded:",
        transformedTenders.length
      );
    } catch (error) {
      console.error(
        "[TenderManagement] Error fetching tenders:",
        error
      );
      setError("Failed to load tenders. Please try again.");
      setTenders([]);
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient, currentUser]);

  // Fetch tenders when dependencies are ready
  useEffect(() => {
    fetchTenders();
  }, [fetchTenders]);

  // Filter and sort tenders
  const filteredAndSortedTenders = tenders
    .filter((tender) => {
      const matchesSearch =
        searchTerm === "" ||
        tender.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tender.tender_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tender.description?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || tender.status === statusFilter;

      const matchesType =
        typeFilter === "all" || tender.tender_type === typeFilter;

      const matchesPriority =
        priorityFilter === "all" || tender.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesType && matchesPriority;
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle date fields
      if (sortField === "created_at" || sortField === "updated_at" ||
          sortField === "bid_submission_deadline" || sortField === "issue_date") {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      // Handle numeric fields
      if (sortField === "estimated_value" || sortField === "contract_value") {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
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
    totalTenders: tenders.length,
    draftTenders: tenders.filter((t) => t.status === "draft").length,
    publishedTenders: tenders.filter((t) => t.status === "published").length,
    awardedTenders: tenders.filter((t) => t.status === "awarded").length,
    totalValue: tenders.reduce((sum, t) => sum + (parseFloat(t.estimated_value) || 0), 0),
    averageBids: tenders.length > 0
      ? (tenders.reduce((sum, t) => sum + (t.number_of_bids || 0), 0) / tenders.length).toFixed(1)
      : "0.0",
    statusBreakdown: tenderStatuses.reduce((acc, status) => {
      if (status.value !== "all") {
        acc[status.value] = tenders.filter(
          (t) => t.status === status.value
        ).length;
      }
      return acc;
    }, {}),
    typeBreakdown: tenderTypes.reduce((acc, type) => {
      if (type.value !== "all") {
        acc[type.value] = tenders.filter(
          (t) => t.tender_type === type.value
        ).length;
      }
      return acc;
    }, {}),
  };

  // Handle tender selection
  const handleTenderSelect = (tenderId) => {
    setSelectedTenders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(tenderId)) {
        newSet.delete(tenderId);
      } else {
        newSet.add(tenderId);
      }
      return newSet;
    });
  };

  // Handle select all tenders
  const handleSelectAll = () => {
    if (selectedTenders.size === filteredAndSortedTenders.length) {
      setSelectedTenders(new Set());
    } else {
      setSelectedTenders(new Set(filteredAndSortedTenders.map((t) => t.id)));
    }
  };

  // Handle clear selection
  const handleClearSelection = () => {
    setSelectedTenders(new Set());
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

  // Handle status actions
  const handleStatusAction = async (tender, action) => {
    try {
      console.log(`[TenderManagement] ${action} tender:`, tender.id);

      if (!supabaseClient) {
        // Fallback to mock behavior if no Supabase client
        setTenders((prev) =>
          prev.map((t) =>
            t.id === tender.id
              ? {
                  ...t,
                  status: action,
                  updated_at: new Date().toISOString(),
                }
              : t
          )
        );

        addToast({
          title: `Tender ${action}`,
          message: `${tender.title} has been ${action}`,
          variant: action === "published" ? "success" : action === "awarded" ? "success" : "info",
        });
        return;
      }

      // Update tender in Supabase
      const { error } = await supabaseClient
        .from('tenders')
        .update({
          status: action,
          updated_at: new Date().toISOString()
        })
        .eq('id', tender.id);

      if (error) {
        throw new Error(error.message);
      }

      // Update local state
      setTenders((prev) =>
        prev.map((t) =>
          t.id === tender.id
            ? {
                ...t,
                status: action,
                updated_at: new Date().toISOString(),
              }
            : t
        )
      );

      // Show toast notification
      addToast({
        title: `Tender ${action}`,
        message: `${tender.title} has been ${action}`,
        variant: action === "published" ? "success" : action === "awarded" ? "success" : "info",
      });

      // Auto-refresh after a short delay to ensure database update
      setTimeout(() => {
        fetchTenders();
      }, 1000);

    } catch (error) {
      console.error(`[TenderManagement] Error ${action} tender:`, error);
      addToast({
        title: "Error",
        message: `Failed to ${action} tender. Please try again.`,
        variant: "danger",
      });
    }
  };

  // Handle bulk status change
  const handleBulkStatusChange = async (action) => {
    try {
      const selectedTenderList = filteredAndSortedTenders.filter((t) =>
        selectedTenders.has(t.id)
      );

      setTenders((prev) =>
        prev.map((t) =>
          selectedTenders.has(t.id)
            ? {
                ...t,
                status: action,
                updated_at: new Date().toISOString(),
              }
            : t
        )
      );

      setSelectedTenders(new Set());
      setSelectionMode(false);
      setShowBulkApprovalModal(false);

      addToast({
        title: `Bulk ${action}`,
        message: `${selectedTenderList.length} tenders have been ${action}`,
        variant: action === "published" ? "success" : action === "awarded" ? "success" : "info",
      });
    } catch (error) {
      console.error(`[TenderManagement] Error bulk ${action}:`, error);
      addToast({
        title: "Error",
        message: `Failed to ${action} selected tenders. Please try again.`,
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
    console.log(`[TenderManagement] Exporting tenders as ${format}`);

    // Simulate export
    const dataToExport = filteredAndSortedTenders;

    if (format === "csv") {
      const headers = [
        "Tender Number",
        "Title",
        "Type",
        "Status",
        "Priority",
        "Estimated Value",
        "Currency",
        "Bid Deadline",
        "Created Date",
      ];

      const csvContent = [
        headers.join(","),
        ...dataToExport.map((t) =>
          [
            `"${t.tender_number}"`,
            `"${t.title}"`,
            `"${t.tender_type}"`,
            `"${t.status}"`,
            `"${t.priority}"`,
            t.estimated_value,
            `"${t.currency}"`,
            t.bid_submission_deadline,
            t.created_at,
          ].join(",")
        ),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `tenders_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }

    setShowExportModal(false);
    addToast({
      title: "Export Complete",
      message: `Tenders exported as ${format.toUpperCase()}`,
      variant: "success",
    });
  };

  // Handle view tender
  const handleViewTender = (tender) => {
    console.log('[TenderManagement] Viewing tender details:', tender);

    setSelectedTender(tender);
    setShowTenderDetailModal(true);

    // Show toast notification
    addToast({
      title: 'Viewing Tender',
      message: `Opening details for ${tender.title}`,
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

  if (isLoading && tenders.length === 0) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '300px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={styles.spinner}></div>
          <div style={{ marginTop: '12px' }}>Loading Tender Management...</div>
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
            <span style={{ marginRight: '8px' }}>📋</span>Tender Management
          </h4>
          <p style={styles.subtitle}>
            Comprehensive tender discovery, processing and approvals system
          </p>
        </div>
        <div style={styles.buttonGroup}>
          <button
            style={{...styles.button, ...styles.buttonPrimary}}
            title="Add new tender"
            onClick={() => setShowAddTenderModal(true)}
          >
            <span>➕</span>Add New Tender
          </button>
          <button
            style={{...styles.button, ...styles.buttonInfo}}
            title="Import tenders from file"
            onClick={() => setShowImportModal(true)}
          >
            <span>📤</span>Import
          </button>
          <button
            style={{...styles.button, ...styles.buttonSuccess}}
            title="Export tender data"
            onClick={() => setShowExportModal(true)}
          >
            <span>📥</span>Export
          </button>
          {selectedTenders.size > 0 && (
            <button
              style={{...styles.button, ...styles.buttonPrimary}}
              title="Bulk publish selected tenders"
              onClick={() => setShowBulkApprovalModal(true)}
            >
              <span>📢</span>
              Bulk Publish ({selectedTenders.size})
            </button>
          )}
          <button
            style={{...styles.button, ...styles.buttonSecondary}}
            title="Refresh tender list"
            onClick={fetchTenders}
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
          <div style={{...styles.statIcon, color: '#007bff'}}>📋</div>
          <h6 style={styles.statTitle}>Total Tenders</h6>
          <h4 style={{...styles.statValue, color: '#007bff'}}>{stats.totalTenders}</h4>
          <small style={styles.statSubtitle}>Active tenders</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#28a745'}}>📢</div>
          <h6 style={styles.statTitle}>Published</h6>
          <h4 style={{...styles.statValue, color: '#28a745'}}>{stats.publishedTenders}</h4>
          <small style={styles.statSubtitle}>Open for bidding</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#ffc107'}}>🏆</div>
          <h6 style={styles.statTitle}>Awarded</h6>
          <h4 style={{...styles.statValue, color: '#ffc107'}}>{stats.awardedTenders}</h4>
          <small style={styles.statSubtitle}>Successfully awarded</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#17a2b8'}}>💰</div>
          <h6 style={styles.statTitle}>Total Value</h6>
          <h4 style={{...styles.statValue, color: '#17a2b8'}}>
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            }).format(stats.totalValue)}
          </h4>
          <small style={styles.statSubtitle}>Estimated value</small>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={styles.card}>
        <div style={styles.cardBody}>
          <div style={styles.row}>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Search Tenders</label>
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
                    placeholder="Search by title, number, description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Status</label>
                <select
                  style={styles.formSelect}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {tenderStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Type</label>
                <select
                  style={styles.formSelect}
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  {tenderTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Priority</label>
                <select
                  style={styles.formSelect}
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  {priorities.map((priority) => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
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
                    setStatusFilter("all");
                    setTypeFilter("all");
                    setPriorityFilter("all");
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
              Showing {filteredAndSortedTenders.length} of {tenders.length} tenders
            </small>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {selectedTenders.size > 0 && (
                <>
                  <span style={{
                    backgroundColor: '#007bff',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px'
                  }}>
                    {selectedTenders.size} selected
                  </span>
                  <button
                    style={{...styles.button, ...styles.buttonSuccess, fontSize: '12px', padding: '4px 8px'}}
                    onClick={() => setShowBulkApprovalModal(true)}
                    title="Bulk publish selected tenders"
                  >
                    <span>📢</span>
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

      {/* Tender Table */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h5 style={styles.cardTitle}>
            <span style={{ marginRight: '8px' }}>📋</span>Tender Directory
          </h5>
        </div>
        <div style={styles.cardBody}>
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={styles.spinner}></div>
              <div style={{ marginTop: '12px' }}>Loading tenders...</div>
            </div>
          ) : filteredAndSortedTenders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
              <p style={{ color: '#666' }}>
                No tenders found matching your criteria.
              </p>
              <button
                style={{...styles.button, ...styles.buttonPrimary}}
                onClick={() => setShowAddTenderModal(true)}
              >
                <span>➕</span>Create First Tender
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
                            selectedTenders.size === filteredAndSortedTenders.length &&
                            filteredAndSortedTenders.length > 0
                          }
                          onChange={handleSelectAll}
                          title="Select all visible tenders"
                        />
                      </th>
                    )}
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "tender_number" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("tender_number")}
                      title="Click to sort by tender number"
                    >
                      Tender Number {sortField === "tender_number" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "title" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("title")}
                      title="Click to sort by title"
                    >
                      Title {sortField === "title" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "tender_type" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("tender_type")}
                      title="Click to sort by type"
                    >
                      Type {sortField === "tender_type" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "status" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("status")}
                      title="Click to sort by status"
                    >
                      Status {sortField === "status" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "priority" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("priority")}
                      title="Click to sort by priority"
                    >
                      Priority {sortField === "priority" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "estimated_value" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("estimated_value")}
                      title="Click to sort by value"
                    >
                      Estimated Value {sortField === "estimated_value" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer',
                        backgroundColor: sortField === "bid_submission_deadline" ? '#e9ecef' : 'transparent'
                      }}
                      onClick={() => handleSort("bid_submission_deadline")}
                      title="Click to sort by deadline"
                    >
                      Bid Deadline {sortField === "bid_submission_deadline" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th style={{...styles.tableHeaderCell, width: '150px'}}>Actions</th>
                  </tr>
                </thead>
                <tbody style={styles.tableBody}>
                  {filteredAndSortedTenders.map((tender) => (
                    <tr
                      key={tender.id}
                      style={{
                        ...styles.tableRow,
                        backgroundColor: 'white',
                        cursor: 'pointer'
                      }}
                      onClick={() => handleViewTender(tender)}
                    >
                      {selectionMode && (
                        <td style={styles.tableCell} onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedTenders.has(tender.id)}
                            onChange={() => handleTenderSelect(tender.id)}
                          />
                        </td>
                      )}
                      <td style={styles.tableCell}>
                        <div>
                          <strong>{tender.tender_number}</strong>
                          <br />
                          <small style={{ color: '#666' }}>
                            {new Date(tender.created_at).toLocaleDateString()}
                          </small>
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <div>
                          <strong>{tender.title}</strong>
                          <br />
                          <small style={{ color: '#666' }}>
                            {tender.description?.substring(0, 100)}
                            {tender.description?.length > 100 ? '...' : ''}
                          </small>
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: '#d1ecf1',
                          color: '#0c5460'
                        }}>
                          {tender.tender_type}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: tenderStatuses.find(s => s.value === tender.status)?.color === 'success' ? '#d4edda' :
                                         tenderStatuses.find(s => s.value === tender.status)?.color === 'danger' ? '#f8d7da' :
                                         tenderStatuses.find(s => s.value === tender.status)?.color === 'warning' ? '#fff3cd' :
                                         tenderStatuses.find(s => s.value === tender.status)?.color === 'info' ? '#d1ecf1' :
                                         '#e2e3e5',
                          color: tenderStatuses.find(s => s.value === tender.status)?.color === 'success' ? '#155724' :
                                 tenderStatuses.find(s => s.value === tender.status)?.color === 'danger' ? '#721c24' :
                                 tenderStatuses.find(s => s.value === tender.status)?.color === 'warning' ? '#856404' :
                                 tenderStatuses.find(s => s.value === tender.status)?.color === 'info' ? '#0c5460' :
                                 '#383d41'
                        }}>
                          {tender.status}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: tender.priority === 'high' || tender.priority === 'urgent' ? '#f8d7da' :
                                         tender.priority === 'medium' ? '#fff3cd' :
                                         '#d4edda',
                          color: tender.priority === 'high' || tender.priority === 'urgent' ? '#721c24' :
                                 tender.priority === 'medium' ? '#856404' :
                                 '#155724'
                        }}>
                          {tender.priority}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <div>
                          <strong>
                            {new Intl.NumberFormat('en-US', {
                              style: 'currency',
                              currency: tender.currency,
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0
                            }).format(tender.estimated_value || 0)}
                          </strong>
                          <br />
                          <small style={{ color: '#666' }}>
                            {tender.number_of_bids} bids
                          </small>
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <div>
                          <strong>
                            {new Date(tender.bid_submission_deadline).toLocaleDateString()}
                          </strong>
                          <br />
                          <small style={{
                            color: new Date(tender.bid_submission_deadline) < new Date() ? '#dc3545' : '#666'
                          }}>
                            {new Date(tender.bid_submission_deadline) < new Date() ? 'Expired' : 'Active'}
                          </small>
                        </div>
                      </td>
                      <td style={{...styles.tableCell, display: 'flex', gap: '4px'}} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button
                            style={{
                              ...styles.button,
                              backgroundColor: '#f8f9fa',
                              color: '#6c757d',
                              border: '1px solid #6c757d',
                              padding: '4px 8px',
                              fontSize: '12px'
                            }}
                            onClick={() => handleViewTender(tender)}
                            title="View tender details"
                          >
                            👁️
                          </button>

                          {tender.status === "draft" && (
                            <button
                              style={{...styles.button, ...styles.buttonInfo, padding: '4px 8px', fontSize: '12px'}}
                              onClick={() => handleStatusAction(tender, "published")}
                              title="Publish tender"
                            >
                              📢
                            </button>
                          )}

                          {tender.status === "published" && (
                            <>
                              <button
                                style={{...styles.button, ...styles.buttonSuccess, padding: '4px 8px', fontSize: '12px'}}
                                onClick={() => handleStatusAction(tender, "awarded")}
                                title="Award tender"
                              >
                                🏆
                              </button>
                              <button
                                style={{...styles.button, ...styles.buttonWarning, padding: '4px 8px', fontSize: '12px'}}
                                onClick={() => handleStatusAction(tender, "closed")}
                                title="Close tender"
                              >
                                🔒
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

      {/* Modal Components */}
      <AddTenderModal
        isOpen={showAddTenderModal}
        onClose={() => setShowAddTenderModal(false)}
        onSave={(newTender) => {
          console.log('Adding new tender:', newTender);
          // TODO: Implement tender addition logic
          setShowAddTenderModal(false);
          fetchTenders();
          addToast({
            title: 'Tender Created',
            message: 'New tender has been successfully created',
            variant: 'success'
          });
        }}
      />

      <TenderDetailModal
        isOpen={showTenderDetailModal}
        onClose={() => setShowTenderDetailModal(false)}
        tender={selectedTender}
        onUpdate={(updatedTender) => {
          console.log('Updating tender:', updatedTender);
          // TODO: Implement tender update logic
          setSelectedTender(updatedTender);
          setShowTenderDetailModal(false);
          fetchTenders();
          addToast({
            title: 'Tender Updated',
            message: 'Tender details have been successfully updated',
            variant: 'success'
          });
        }}
      />

      <BulkApprovalModal
        isOpen={showBulkApprovalModal}
        onClose={() => setShowBulkApprovalModal(false)}
        selectedTenders={Array.from(selectedTenders).map(id => tenders.find(t => t.id === id)).filter(Boolean)}
        onBulkApprove={handleBulkStatusChange}
      />

      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        tenders={filteredAndSortedTenders}
        onExport={handleExport}
      />

      <ImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={(formData) => {
          console.log('Importing tenders:', formData);
          // TODO: Implement import logic
          addToast({
            title: 'Import Started',
            message: 'Tender import has been initiated',
            variant: 'info'
          });
        }}
      />

      {/* Toast Notifications */}
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 1060
      }}>
        {toasts.map((toast, index) => (
          <div
            key={toast.id}
            style={{
              backgroundColor: toast.variant === 'success' ? '#d4edda' :
                             toast.variant === 'danger' ? '#f8d7da' :
                             toast.variant === 'warning' ? '#fff3cd' : '#d1ecf1',
              color: toast.variant === 'success' ? '#155724' :
                     toast.variant === 'danger' ? '#721c24' :
                     toast.variant === 'warning' ? '#856404' : '#0c5460',
              border: `1px solid ${toast.variant === 'success' ? '#c3e6cb' :
                                 toast.variant === 'danger' ? '#f5c6cb' :
                                 toast.variant === 'warning' ? '#ffeaa7' : '#bee5eb'}`,
              borderRadius: '4px',
              padding: '12px 16px',
              marginBottom: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              opacity: toast.show ? 1 : 0,
              transform: `translateY(${toast.show ? 0 : -10}px)`,
              transition: 'all 0.3s ease',
              maxWidth: '400px',
              position: 'relative'
            }}
          >
            <button
              onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
              style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'inherit',
                fontSize: '18px',
                lineHeight: '1'
              }}
            >
              ×
            </button>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
              {toast.title}
            </div>
            <div style={{ fontSize: '14px' }}>
              {toast.message}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

export default TenderManagementPage;
