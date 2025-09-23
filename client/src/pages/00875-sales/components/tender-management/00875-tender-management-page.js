import React, { useState, useEffect, useCallback } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import { createDocumentChatbot, createAgentChatbot, createUpsertChatbot, createWorkspaceChatbot } from '@components/chatbots/chatbotService.js';

const TenderManagementPage = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [tenders, setTenders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // Sort state
  const [sortField, setSortField] = useState("created_at");
  const [sortDirection, setSortDirection] = useState("desc");

  // Document viewing state
  const [showDocumentsModal, setShowDocumentsModal] = useState(false);
  const [selectedTenderForDocs, setSelectedTenderForDocs] = useState(null);
  const [tenderDocuments, setTenderDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [selectedDocuments, setSelectedDocuments] = useState(new Set());
  const [bulkDownloading, setBulkDownloading] = useState(false);

  // Fetch documents for a tender
  const fetchTenderDocuments = async (tender) => {
    if (!tender?.id) {
      console.error('[TenderManagement] No tender ID provided');
      return;
    }

    setDocumentsLoading(true);
    setSelectedTenderForDocs(tender);

    try {
    console.log(`[TenderManagement] ========= FETCH TENDER DOCUMENTS START =========`);
    console.log(`[TenderManagement] Fetching documents for tender: ${tender.id}`);
    console.log(`[TenderManagement] Tender title: ${tender.title}`);
    console.log(`[TenderManagement] Current user ID: ${currentUser?.id || 'anonymous'}`);
    console.log(`[TenderManagement] Current user email: ${currentUser?.email || 'no email'}`);
    console.log(`[TenderManagement] Process env SUPABASE_ANON_KEY exists: ${!!process.env.REACT_APP_SUPABASE_ANON_KEY}`);

    const userId = currentUser?.id || process.env.REACT_APP_SUPABASE_ANON_KEY || 'anonymous';
    const fetchUrl = `/api/documents/tender/${tender.id}`;

    console.log(`[TenderManagement] Making API call to: ${fetchUrl}`);
    console.log(`[TenderManagement] Full URL: ${window.location.protocol}//${window.location.host}${fetchUrl}`);
    console.log(`[TenderManagement] Request headers:`, {
      'Content-Type': 'application/json',
      'x-user-id': userId,
      'Cache-Control': 'no-cache'
    });

    const response = await fetch(fetchUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,
        'Cache-Control': 'no-cache'
      }
    });

    console.log(`[TenderManagement] API Response received`);
    console.log(`[TenderManagement] Response status: ${response.status}`);
    console.log(`[TenderManagement] Response status text: ${response.statusText}`);
    console.log(`[TenderManagement] Response headers:`, Object.fromEntries(response.headers.entries()));
    console.log(`[TenderManagement] Response type: ${response.type}`);
    console.log(`[TenderManagement] Response redirected: ${response.redirected}`);
    console.log(`[TenderManagement] Response URL: ${response.url}`);

      console.log(`[TenderManagement] API Response status: ${response.status}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[TenderManagement] API Error: ${response.status} - ${errorText}`);
        throw new Error(`API Error: ${response.status} - ${errorText || response.statusText}`);
      }

      const result = await response.json();
      console.log('[TenderManagement] API Response data:', result);

      if (result.success) {
        setTenderDocuments(result.data.documents || []);
        setShowDocumentsModal(true);
      } else {
        console.error('[TenderManagement] API returned error:', result.error);
        alert(`Failed to load documents: ${result.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('[TenderManagement] Error fetching documents:', error);

      // Provide more detailed error message
      let errorMessage = 'Error loading documents: ';
      if (error.message.includes('404')) {
        errorMessage += 'API endpoint not found. The document service may not be running.';
      } else if (error.message.includes('403')) {
        errorMessage += 'Access denied. You may not have permission to view these documents.';
      } else if (error.message.includes('500')) {
        errorMessage += 'Server error. Please try again later.';
      } else {
        errorMessage += error.message;
      }

      alert(errorMessage);

      // If this is the first attempt and no documents exist, try to queue some mock documents
      console.log('[TenderManagement] Documents failed to load. This may be expected if no documents were downloaded yet.');
    } finally {
      setDocumentsLoading(false);
    }
  };

  // Handle document download
  const handleDocumentDownload = async (documentId, documentName) => {
    try {
      console.log(`[TenderManagement] Downloading document: ${documentId}`);

      const response = await fetch(`/api/documents/download/${documentId}`, {
        method: 'GET',
        headers: {
          'x-user-id': currentUser?.id || 'anonymous'
        }
      });

      const result = await response.json();

      if (result.success && result.data?.download_url) {
        // Open document in new tab
        window.open(result.data.download_url, '_blank');
      } else {
        console.error('[TenderManagement] Failed to get download URL:', result.error);
        alert(`Failed to download document: ${result.error}`);
      }
    } catch (error) {
      console.error('[TenderManagement] Error downloading document:', error);
      alert(`Error downloading document: ${error.message}`);
    }
  };

  // Handle document selection for bulk download
  const handleDocumentSelect = (documentId) => {
    const newSelected = new Set(selectedDocuments);
    if (newSelected.has(documentId)) {
      newSelected.delete(documentId);
    } else {
      newSelected.add(documentId);
    }
    setSelectedDocuments(newSelected);
  };

  // Handle select all documents
  const handleSelectAllDocuments = () => {
    if (selectedDocuments.size === tenderDocuments.length) {
      setSelectedDocuments(new Set());
    } else {
      setSelectedDocuments(new Set(tenderDocuments.map(doc => doc.id)));
    }
  };

  // Handle bulk download
  const handleBulkDownload = async () => {
    if (selectedDocuments.size === 0) {
      alert("Please select at least one document to download.");
      return;
    }

    setBulkDownloading(true);

    try {
      console.log(`[TenderManagement] Starting bulk download of ${selectedDocuments.size} documents`);

      const response = await fetch('/api/documents/bulk-download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser?.id || 'anonymous'
        },
        body: JSON.stringify({
          documentIds: Array.from(selectedDocuments),
          tenderId: selectedTenderForDocs?.id
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Bulk download failed: ${response.status} - ${errorText}`);
      }

      // Create blob from response and trigger download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      // Get filename from response headers or create default
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `tender-documents-${selectedTenderForDocs?.title || 'bulk'}.zip`;
      if (contentDisposition) {
        const matches = contentDisposition.match(/filename="(.+)"/);
        if (matches) {
          filename = matches[1];
        }
      }

      // Create temporary link and trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Cleanup
      window.URL.revokeObjectURL(url);

      console.log(`[TenderManagement] Bulk download completed: ${filename}`);
      alert(`Successfully downloaded ${selectedDocuments.size} document(s) as ZIP file: ${filename}`);

    } catch (error) {
      console.error('[TenderManagement] Error during bulk download:', error);
      alert(`Error during bulk download: ${error.message}`);
    } finally {
      setBulkDownloading(false);
    }
  };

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
        console.log("[TenderManagement-00875] Initializing Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function" && isMounted) {
          setSupabaseClient(client);

          // Get current user session
          const {
            data: { session },
            error: sessionError,
          } = await client.auth.getSession();
          if (sessionError) {
            console.error("[TenderManagement-00875] Error getting session:", sessionError);
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log("[TenderManagement-00875] Current user:", session.user.id);
          }
        }
      } catch (error) {
        console.error("[TenderManagement-00875] Error initializing Supabase:", error);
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
        console.error("[TenderManagement-00875] Error initializing settings:", err);
      }
    };
    initSettings();
  }, []);

  // Fetch tenders data from Supabase
  const fetchTenders = useCallback(async () => {
    if (!supabaseClient) {
      console.log("[TenderManagement-00875] Supabase client not ready, showing empty state");
      setTenders([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("[TenderManagement-00875] Fetching tenders from Supabase...");

      // Fetch tenders from Supabase
      const { data, error } = await supabaseClient
        .from('tenders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("[TenderManagement-00875] Supabase error:", error);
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
      console.log("[TenderManagement-00875] Total tenders loaded:", transformedTenders.length);
    } catch (error) {
      console.error("[TenderManagement-00875] Error fetching tenders:", error);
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

  // Handle sort
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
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
      color: 'white',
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
      backgroundColor: 'white',
      cursor: 'pointer'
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
    loading: {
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
          <div style={styles.loading}></div>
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
            <span style={{ marginRight: '8px' }}>📋</span>Tender Management (Sales)
          </h4>
          <p style={styles.subtitle}>
            Comprehensive tender discovery, processing and approvals system for sales
          </p>
        </div>
        <div style={styles.buttonGroup}>
          <button
            style={{...styles.button, ...styles.buttonPrimary}}
            title="Add new tender"
            onClick={() => {
              const button = document.querySelector('.modal-trigger-button');
              if (button) button.click();
            }}
          >
            <span>➕</span>Add New Tender
          </button>
          <button
            style={{...styles.button, ...styles.buttonInfo}}
            title="Import tenders from file"
            onClick={fetchTenders}
          >
            <span>🔄</span>Refresh
          </button>
          <button
            style={{...styles.button, ...styles.buttonSuccess}}
            title="Export tender data"
            onClick={() => alert('Export functionality coming soon!')}
          >
            <span>📥</span>Export
          </button>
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
              <div style={styles.loading}></div>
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
                onClick={() => {
                  const button = document.querySelector('.modal-trigger-button');
                  if (button) button.click();
                }}
              >
                <span>➕</span>Create First Tender
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead style={styles.tableHeader}>
                  <tr>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort("tender_number")}
                      title="Click to sort by tender number"
                    >
                      Tender Number {sortField === "tender_number" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort("title")}
                      title="Click to sort by title"
                    >
                      Title {sortField === "title" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort("tender_type")}
                      title="Click to sort by type"
                    >
                      Type {sortField === "tender_type" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort("status")}
                      title="Click to sort by status"
                    >
                      Status {sortField === "status" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort("priority")}
                      title="Click to sort by priority"
                    >
                      Priority {sortField === "priority" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort("estimated_value")}
                      title="Click to sort by value"
                    >
                      Estimated Value {sortField === "estimated_value" && (sortDirection === "asc" ? "↑" : "↓")}
                    </th>
                    <th
                      style={{
                        ...styles.tableHeaderCell,
                        cursor: 'pointer'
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
                      onClick={() => {
                        // Show tender details in alert for now
                        alert(`Tender: ${tender.title}\nStatus: ${tender.status}\nValue: ${tender.estimated_value}\nDeadline: ${tender.bid_submission_deadline}`);
                      }}
                    >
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
                              backgroundColor: '#17a2b8',
                              color: 'white',
                              border: '1px solid #17a2b8',
                              padding: '4px 8px',
                              fontSize: '12px'
                            }}
                            onClick={() => fetchTenderDocuments(tender)}
                            disabled={documentsLoading}
                            title="View tender documents"
                          >
                            📄
                          </button>
                          <button
                            style={{
                              ...styles.button,
                              backgroundColor: '#f8f9fa',
                              color: '#6c757d',
                              border: '1px solid #6c757d',
                              padding: '4px 8px',
                              fontSize: '12px'
                            }}
                            onClick={() => {
                              alert(`Tender: ${tender.title}\nStatus: ${tender.status}\nValue: ${tender.estimated_value}\nDeadline: ${tender.bid_submission_deadline}`);
                            }}
                            title="View tender details"
                          >
                            👁️
                          </button>

                          {tender.status === "draft" && (
                            <button
                              style={{...styles.button, ...styles.buttonInfo, padding: '4px 8px', fontSize: '12px'}}
                              onClick={() => alert(`Tender "${tender.title}" has been marked as published!`)}
                              title="Publish tender"
                            >
                              📢
                            </button>
                          )}

                          {tender.status === "published" && (
                            <>
                              <button
                                style={{...styles.button, ...styles.buttonSuccess, padding: '4px 8px', fontSize: '12px'}}
                                onClick={() => alert(`Tender "${tender.title}" has been awarded!`)}
                                title="Award tender"
                              >
                                🏆
                              </button>
                              <button
                                style={{...styles.button, ...styles.buttonWarning, padding: '4px 8px', fontSize: '12px'}}
                                onClick={() => alert(`Tender "${tender.title}" has been closed!`)}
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

      {/* Tender Workflow Visualization */}
      <div style={{ marginTop: '3rem', padding: '2rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h2>Tender Workflow</h2>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', textAlign: 'center' }}>
          <div style={{ flex: 1, padding: '1rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📝</div>
            <h4>Create Tender</h4>
            <p>Define tender requirements and specifications</p>
          </div>
          <div style={{ flex: 1, padding: '1rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🔍</div>
            <h4>Review & Approve</h4>
            <p>Internal review and approval workflow</p>
          </div>
          <div style={{ flex: 1, padding: '1rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📤</div>
            <h4>Publish & Market</h4>
            <p>Release to potential suppliers</p>
          </div>
          <div style={{ flex: 1, padding: '1rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📊</div>
            <h4>Evaluate Responses</h4>
            <p>Analyze bids and make selections</p>
          </div>
        </div>
      </div>

      {/* Document Chatbot */}
      {createDocumentChatbot({
        pageId: "00875-tender-management",
        disciplineCode: "00875",
        userId: "demo-user-001",
        title: "Tender Document Chat",
        welcomeMessage: "Welcome to Tender Document Chat! Ask me anything about your tender documents, supplier responses, and procurement workflows.",
        exampleQueries: [
          "What tenders are currently active?",
          "Find documents related to tender approval process",
          "Show me supplier evaluation criteria"
        ],
        autoFocus: false,
        theme: {
          primary: "#FF8C00",
          secondary: "#FFA500",
          accent: "#FF4500",
          background: "white",
          border: "#FFE8CC",
          text: "#333",
          welcome: "#8B4513",
        },
      })}

      {/* Documents Modal */}
      {showDocumentsModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            maxWidth: '800px',
            width: '90%',
            maxHeight: '70vh',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '16px 24px',
              borderBottom: '1px solid #eee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <h3 style={{ margin: 0, color: '#333' }}>
                  📄 Documents for {selectedTenderForDocs?.title}
                </h3>
                {tenderDocuments.length > 0 && (
                  <span style={{
                    backgroundColor: '#17a2b8',
                    color: 'white',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {tenderDocuments.length}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {tenderDocuments.length > 0 && (
                  <label style={{ fontSize: '12px', color: '#666', marginBottom: 0 }}>
                    <input
                      type="checkbox"
                      checked={selectedDocuments.size === tenderDocuments.length}
                      onChange={handleSelectAllDocuments}
                      style={{ marginRight: '4px' }}
                    />
                    Select All
                  </label>
                )}
                <button
                  onClick={() => {
                    setShowDocumentsModal(false);
                    setSelectedTenderForDocs(null);
                    setTenderDocuments([]);
                    setSelectedDocuments(new Set());
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: '#999'
                  }}
                >
                  ×
                </button>
              </div>
            </div>

            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px 24px',
              maxHeight: '400px'
            }}>
              {documentsLoading ? (
                <div style={{ textAlign: 'center', padding: '32px' }}>
                  <div style={styles.loading}></div>
                  <div style={{ marginTop: '12px', color: '#666' }}>
                    Loading documents...
                  </div>
                </div>
              ) : tenderDocuments.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '32px',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '8px',
                  border: '1px solid #dee2e6'
                }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>📄</div>
                  <p style={{ color: '#666', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>
                    No Documents Available Yet
                  </p>
                  <p style={{ color: '#666', marginBottom: '16px' }}>
                    Documents are automatically downloaded when tenders are imported via the "Populate Government Tenders" feature.
                  </p>
                  <div style={{
                    backgroundColor: '#fff3cd',
                    padding: '12px',
                    borderRadius: '4px',
                    border: '1px solid #ffeaa7',
                    marginBottom: '16px'
                  }}>
                    <strong style={{ color: '#856404' }}>💡 How to get documents:</strong>
                    <ol style={{
                      marginTop: '8px',
                      textAlign: 'left',
                      color: '#856404',
                      paddingLeft: '20px'
                    }}>
                      <li>Go to the "Populate Government Tenders" modal</li>
                      <li>Click "Fetch Government Tenders"</li>
                      <li>Select tenders you want to import</li>
                      <li>Click "Import Selected" - documents will be downloaded automatically</li>
                    </ol>
                  </div>
                  <p style={{ color: '#999', fontSize: '12px', marginTop: '16px' }}>
                    Note: Document downloads happen in the background and may take a few minutes to complete.
                  </p>
                </div>
              ) : (
                <div>
                  {tenderDocuments.map((document, index) => (
                    <div key={document.id || index} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      border: '1px solid #dee2e6',
                      borderRadius: '4px',
                      marginBottom: '8px',
                      backgroundColor: '#f8f9fa'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                        <input
                          type="checkbox"
                          checked={selectedDocuments.has(document.id)}
                          onChange={() => handleDocumentSelect(document.id)}
                          style={{ margin: 0 }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginBottom: '4px'
                          }}>
                            <span style={{ fontSize: '18px' }}>
                              {document.document_type === 'main' && '📋'}
                              {document.document_type === 'specification' && '📝'}
                              {document.document_type === 'evaluation' && '📊'}
                              {!['main', 'specification', 'evaluation'].includes(document.document_type) && '📄'}
                            </span>
                            <strong style={{ color: '#333' }}>
                              {document.document_name || `Document ${index + 1}`}
                            </strong>
                          </div>
                          <div style={{
                            display: 'flex',
                            gap: '16px',
                            fontSize: '12px',
                            color: '#666'
                          }}>
                            <span>
                              Type: {document.document_type || 'Unknown'}
                            </span>
                            {document.file_size && (
                              <span>
                                Size: {Math.round(document.file_size / 1024)} KB
                              </span>
                            )}
                            {document.created_at && (
                              <span>
                                Added: {new Date(document.created_at).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => handleDocumentDownload(document.id, document.document_name)}
                          style={{
                            ...styles.button,
                            backgroundColor: '#17a2b8',
                            color: 'white',
                            border: '1px solid #17a2b8',
                            padding: '6px 12px',
                            fontSize: '12px'
                          }}
                          title="Download document"
                        >
                          ⬇️ Download
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{
              padding: '16px 24px',
              borderTop: '1px solid #eee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ color: '#666', fontSize: '14px' }}>
                {selectedDocuments.size > 0 && `Selected: ${selectedDocuments.size} of ${tenderDocuments.length} documents`}
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                {selectedDocuments.size > 0 && (
                  <button
                    onClick={handleBulkDownload}
                    disabled={bulkDownloading}
                    style={{
                      ...styles.button,
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: '1px solid #28a745',
                      padding: '8px 16px',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                    title="Download selected documents as ZIP"
                  >
                    {bulkDownloading ? '⬇️ Creating ZIP...' : `⬇️ Download ZIP (${selectedDocuments.size})`}
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowDocumentsModal(false);
                    setSelectedTenderForDocs(null);
                    setTenderDocuments([]);
                    setSelectedDocuments(new Set());
                  }}
                  style={{
                    ...styles.button,
                    ...styles.buttonSecondary,
                    padding: '8px 16px'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenderManagementPage;
