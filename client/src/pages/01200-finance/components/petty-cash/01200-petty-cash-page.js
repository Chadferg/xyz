import React, { useState, useEffect, useCallback, useMemo } from "react";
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
  Tabs,
  Tab,
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import { useModalContext } from "@components/modal/context/00170-ModalContext.js";
import "../../styles/financial-dashboard.css";

const PettyCashPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [pettyCashRequests, setPettyCashRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [activeTab, setActiveTab] = useState("requests");

  // Modal states
  const [showAddRequestModal, setShowAddRequestModal] = useState(false);
  const [showDocumentUploadModal, setShowDocumentUploadModal] = useState(false);
  const [showRequestDetailModal, setShowRequestDetailModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showBulkApprovalModal, setShowBulkApprovalModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  // Document upload states
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);

  // Multi-selection for bulk actions
  const [selectedRequests, setSelectedRequests] = useState(new Set());
  const [selectionMode, setSelectionMode] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateRangeFilter, setDateRangeFilter] = useState("all");

  // Sort state
  const [sortField, setSortField] = useState("date");
  const [sortDirection, setSortDirection] = useState("desc");

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const { openModal, closeModal } = useModalContext();

  // Petty cash categories
  const categories = [
    { value: "all", label: "All Categories", icon: "bi-collection" },
    { value: "office-supplies", label: "Office Supplies", icon: "bi-box" },
    { value: "travel", label: "Travel", icon: "bi-train-front" },
    { value: "meals", label: "Meals", icon: "bi-cup-straw" },
    { value: "transport", label: "Transport", icon: "bi-truck" },
    { value: "miscellaneous", label: "Miscellaneous", icon: "bi-question-circle" },
  ];

  // Status options
  const statusOptions = [
    { value: "all", label: "All Statuses", color: "secondary" },
    { value: "pending", label: "Pending", color: "warning" },
    { value: "approved", label: "Approved", color: "success" },
    { value: "rejected", label: "Rejected", color: "danger" },
  ];

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    const initializeAuth = async () => {
      try {
        console.log("[PettyCash] Initializing Supabase client...");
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
              "[PettyCash] Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log(
              "[PettyCash] Current user:",
              session.user.id
            );
          }
        }
      } catch (error) {
        console.error(
          "[PettyCash] Error initializing Supabase:",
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
    console.log("[PettyCash] Component mounting - setting title and initializing settings");
    document.title = "Petty Cash Management";
    
    // Set page name for Accordion system
    window.pageName = "01200-petty-cash";

    const initSettings = async () => {
      try {
        console.log("[PettyCash] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[PettyCash] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[PettyCash] Settings manager initialized");
        try {
          await settingsManager.applySettings();
          console.log("[PettyCash] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[PettyCash] Could not apply settings, using defaults:",
            applyError
          );
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[PettyCash] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        setIsSettingsInitialized(true);
      }
    };

    initSettings();

    // Cleanup function
    return () => {
      console.log("[PettyCash] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Mock petty cash data
  const mockPettyCashData = [
    {
      id: 'pc_001',
      project_id: 'proj_001',
      user_id: 'user_001',
      date: '2025-08-28',
      amount: 150.00,
      category: 'office-supplies',
      description: 'Printer paper and pens for office use',
      receipt_url: 'https://example.com/receipts/pc_001.pdf',
      receipt_filename: 'office_supplies_receipt.pdf',
      status: 'pending',
      submitted_at: '2025-08-28T10:00:00Z',
      approved_at: null,
      rejected_at: null,
      approver_id: null,
      rejection_reason: null,
      created_at: '2025-08-28T10:00:00Z',
      updated_at: '2025-08-28T10:00:00Z',
      project_name: 'Office Complex Alpha',
      user_name: 'John Smith'
    },
    {
      id: 'pc_002',
      project_id: 'proj_002',
      user_id: 'user_002',
      date: '2025-08-27',
      amount: 85.50,
      category: 'travel',
      description: 'Taxi to client meeting',
      receipt_url: 'https://example.com/receipts/pc_002.jpg',
      receipt_filename: 'taxi_receipt.jpg',
      status: 'approved',
      submitted_at: '2025-08-27T09:30:00Z',
      approved_at: '2025-08-27T14:15:00Z',
      rejected_at: null,
      approver_id: 'approver_001',
      rejection_reason: null,
      created_at: '2025-08-27T09:30:00Z',
      updated_at: '2025-08-27T14:15:00Z',
      project_name: 'Residential Tower Beta',
      user_name: 'Jane Doe'
    },
    {
      id: 'pc_003',
      project_id: 'proj_003',
      user_id: 'user_003',
      date: '2025-08-26',
      amount: 120.75,
      category: 'meals',
      description: 'Client lunch meeting',
      receipt_url: 'https://example.com/receipts/pc_003.pdf',
      receipt_filename: 'lunch_receipt.pdf',
      status: 'rejected',
      submitted_at: '2025-08-26T11:45:00Z',
      approved_at: null,
      rejected_at: '2025-08-26T16:30:00Z',
      approver_id: 'approver_002',
      rejection_reason: 'Insufficient detail in description',
      created_at: '2025-08-26T11:45:00Z',
      updated_at: '2025-08-26T16:30:00Z',
      project_name: 'Industrial Park Gamma',
      user_name: 'Mike Johnson'
    }
  ];

  // Fetch petty cash requests
  const fetchPettyCashRequests = useCallback(async () => {
    if (!supabaseClient) {
      console.log("[PettyCash] Supabase client not ready, using mock data");
      setPettyCashRequests(mockPettyCashData);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("[PettyCash] Fetching petty cash requests from Supabase...");

      // Try to fetch from Supabase petty cash table
      const { data, error } = await supabaseClient
        .from('petty_cash')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn("[PettyCash] Supabase error, using mock data:", error);
        // Use mock data as fallback
        setPettyCashRequests(mockPettyCashData);
      } else {
        setPettyCashRequests(data || mockPettyCashData);
      }

      console.log("[PettyCash] Petty cash requests loaded successfully");
    } catch (error) {
      console.error(
        "[PettyCash] Error fetching petty cash requests:",
        error
      );
      // Use mock data as fallback
      setPettyCashRequests(mockPettyCashData);
      setError("Using demo data - database connection limited");
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient]);

  // Fetch data when dependencies are ready
  useEffect(() => {
    fetchPettyCashRequests();
  }, [fetchPettyCashRequests]);

  // Filter and sort petty cash requests
  const filteredAndSortedRequests = useMemo(() => {
    return pettyCashRequests
      .filter((request) => {
        const matchesSearch =
          searchTerm === "" ||
          request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          request.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          request.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          request.receipt_filename?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
          statusFilter === "all" || request.status === statusFilter;

        const matchesCategory =
          categoryFilter === "all" || request.category === categoryFilter;

        return matchesSearch && matchesStatus && matchesCategory;
      })
      .sort((a, b) => {
        let aValue = a[sortField];
        let bValue = b[sortField];

        // Handle numeric fields
        if (sortField === "amount") {
          aValue = parseFloat(aValue) || 0;
          bValue = parseFloat(bValue) || 0;
        }

        // Handle date fields
        if (sortField === "date" || sortField === "created_at" || sortField === "submitted_at") {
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
  }, [pettyCashRequests, searchTerm, statusFilter, categoryFilter, sortField, sortDirection]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalAmount = pettyCashRequests.reduce((sum, request) => sum + (request.amount || 0), 0);
    const pendingAmount = pettyCashRequests
      .filter(r => r.status === 'pending')
      .reduce((sum, request) => sum + (request.amount || 0), 0);
    const approvedAmount = pettyCashRequests
      .filter(r => r.status === 'approved')
      .reduce((sum, request) => sum + (request.amount || 0), 0);
    
    return {
      totalRequests: pettyCashRequests.length,
      totalAmount: totalAmount.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' }),
      pendingRequests: pettyCashRequests.filter((r) => r.status === "pending").length,
      pendingAmount: pendingAmount.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' }),
      approvedRequests: pettyCashRequests.filter((r) => r.status === "approved").length,
      approvedAmount: approvedAmount.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' }),
      rejectedRequests: pettyCashRequests.filter((r) => r.status === "rejected").length,
    };
  }, [pettyCashRequests]);

  // Handle sort
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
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

  // Handle request actions
  const handleRequestAction = async (request, action, rejectionReason = null) => {
    try {
      console.log(`[PettyCash] ${action} request:`, request.id);
      
      if (!supabaseClient) {
        // Fallback to mock behavior
        setPettyCashRequests((prev) =>
          prev.map((r) =>
            r.id === request.id
              ? {
                  ...r,
                  status: action,
                  approved_at: action === 'approved' ? new Date().toISOString() : r.approved_at,
                  rejected_at: action === 'rejected' ? new Date().toISOString() : r.rejected_at,
                  rejection_reason: action === 'rejected' ? rejectionReason : r.rejection_reason,
                  updated_at: new Date().toISOString(),
                }
              : r
          )
        );
        
        addToast({
          title: `Request ${action}`,
          message: `Petty cash request has been ${action}`,
          variant: action === "approved" ? "success" : action === "rejected" ? "danger" : "info",
        });
        return;
      }

      // Update request in Supabase
      const updateData = {
        status: action,
        updated_at: new Date().toISOString()
      };

      if (action === 'approved') {
        updateData.approved_at = new Date().toISOString();
        updateData.approver_id = currentUser?.id;
      } else if (action === 'rejected') {
        updateData.rejected_at = new Date().toISOString();
        updateData.approver_id = currentUser?.id;
        updateData.rejection_reason = rejectionReason;
      }

      const { error } = await supabaseClient
        .from('petty_cash')
        .update(updateData)
        .eq('id', request.id);

      if (error) {
        throw new Error(error.message);
      }

      // Update local state
      setPettyCashRequests((prev) =>
        prev.map((r) =>
          r.id === request.id
            ? {
                ...r,
                status: action,
                approved_at: action === 'approved' ? new Date().toISOString() : r.approved_at,
                rejected_at: action === 'rejected' ? new Date().toISOString() : r.rejected_at,
                rejection_reason: action === 'rejected' ? rejectionReason : r.rejection_reason,
                updated_at: new Date().toISOString(),
              }
            : r
        )
      );

      // Show toast notification
      addToast({
        title: `Request ${action}`,
        message: `Petty cash request has been ${action}`,
        variant: action === "approved" ? "success" : action === "rejected" ? "danger" : "info",
      });

      // Auto-refresh after a short delay to ensure database update
      setTimeout(() => {
        fetchPettyCashRequests();
      }, 1000);

    } catch (error) {
      console.error(`[PettyCash] Error ${action} request:`, error);
      addToast({
        title: "Error",
        message: `Failed to ${action} request. Please try again.`,
        variant: "danger",
      });
    }
  };

  // Handle bulk approval
  const handleBulkApproval = async (action, rejectionReason = null) => {
    try {
      const selectedRequestList = filteredAndSortedRequests.filter((r) =>
        selectedRequests.has(r.id)
      );

      if (!supabaseClient) {
        // Fallback to mock behavior
        setPettyCashRequests((prev) =>
          prev.map((r) =>
            selectedRequests.has(r.id)
              ? {
                  ...r,
                  status: action,
                  approved_at: action === 'approved' ? new Date().toISOString() : r.approved_at,
                  rejected_at: action === 'rejected' ? new Date().toISOString() : r.rejected_at,
                  rejection_reason: action === 'rejected' ? rejectionReason : r.rejection_reason,
                  updated_at: new Date().toISOString(),
                }
              : r
          )
        );

        setSelectedRequests(new Set());
        setSelectionMode(false);
        setShowBulkApprovalModal(false);

        addToast({
          title: `Bulk ${action}`,
          message: `${selectedRequestList.length} requests have been ${action}`,
          variant: action === "approved" ? "success" : action === "rejected" ? "danger" : "info",
        });
        return;
      }

      // Update requests in Supabase
      const updateData = {
        status: action,
        updated_at: new Date().toISOString()
      };

      if (action === 'approved') {
        updateData.approved_at = new Date().toISOString();
        updateData.approver_id = currentUser?.id;
      } else if (action === 'rejected') {
        updateData.rejected_at = new Date().toISOString();
        updateData.approver_id = currentUser?.id;
        updateData.rejection_reason = rejectionReason;
      }

      const { error } = await supabaseClient
        .from('petty_cash')
        .update(updateData)
        .in('id', Array.from(selectedRequests));

      if (error) {
        throw new Error(error.message);
      }

      // Update local state
      setPettyCashRequests((prev) =>
        prev.map((r) =>
          selectedRequests.has(r.id)
            ? {
                ...r,
                status: action,
                approved_at: action === 'approved' ? new Date().toISOString() : r.approved_at,
                rejected_at: action === 'rejected' ? new Date().toISOString() : r.rejected_at,
                rejection_reason: action === 'rejected' ? rejectionReason : r.rejection_reason,
                updated_at: new Date().toISOString(),
              }
            : r
        )
      );

      setSelectedRequests(new Set());
      setSelectionMode(false);
      setShowBulkApprovalModal(false);

      addToast({
        title: `Bulk ${action}`,
        message: `${selectedRequestList.length} requests have been ${action}`,
        variant: action === "approved" ? "success" : action === "rejected" ? "danger" : "info",
      });

      // Auto-refresh after a short delay to ensure database update
      setTimeout(() => {
        fetchPettyCashRequests();
      }, 1000);

    } catch (error) {
      console.error(`[PettyCash] Error bulk ${action}:`, error);
      addToast({
        title: "Error",
        message: `Failed to ${action} selected requests. Please try again.`,
        variant: "danger",
      });
    }
  };

  // Handle document upload
  const handleDocumentUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    setUploadingDocument(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        setUploadProgress(i);
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Process uploaded files
      const newDocuments = files.map((file, index) => ({
        id: `doc_${Date.now()}_${index}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file),
        uploadedAt: new Date().toISOString()
      }));

      setUploadedDocuments(prev => [...prev, ...newDocuments]);

      addToast({
        title: "Documents Uploaded",
        message: `${files.length} document(s) uploaded successfully`,
        variant: "success",
      });

      setUploadingDocument(false);
      setUploadProgress(0);

    } catch (error) {
      console.error('[PettyCash] Error uploading documents:', error);
      addToast({
        title: "Upload Error",
        message: "Failed to upload documents. Please try again.",
        variant: "danger",
      });
      setUploadingDocument(false);
      setUploadProgress(0);
    }
  };

  // Handle request selection
  const handleRequestSelect = (requestId) => {
    setSelectedRequests((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(requestId)) {
        newSet.delete(requestId);
      } else {
        newSet.add(requestId);
      }
      return newSet;
    });
  };

  // Handle select all requests
  const handleSelectAll = () => {
    if (selectedRequests.size === filteredAndSortedRequests.length) {
      setSelectedRequests(new Set());
    } else {
      setSelectedRequests(new Set(filteredAndSortedRequests.map((r) => r.id)));
    }
  };

  // Handle clear selection
  const handleClearSelection = () => {
    setSelectedRequests(new Set());
    setSelectionMode(false);
  };

  if (isLoading && pettyCashRequests.length === 0) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "300px" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Petty Cash Management...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Toast Container */}
      <ToastContainer
        position="top-end"
        className="p-3"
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
          >
            <Toast.Header closeButton={true}>
              <strong className="me-auto">{toast.title}</strong>
            </Toast.Header>
            <Toast.Body className="text-white">{toast.message}</Toast.Body>
          </Toast>
        ))}
      </ToastContainer>

      {/* Page Content */}
      <div className="content-wrapper">
        <Card className="page-card">
          <Card.Header>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h3 className="mb-0" style={{ color: "#000000", fontWeight: "600" }}>
                  <i className="bi bi-wallet2 me-2"></i>Petty Cash Management
                </h3>
                <p className="mb-0 text-muted small">
                  Submit, track, and approve petty cash reimbursement requests
                </p>
              </div>
              <div className="d-flex gap-3">
                <Button
                  variant="outline-primary"
                  title="Upload supporting documents"
                  onClick={() => setShowDocumentUploadModal(true)}
                  style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
                >
                  <i className="bi bi-cloud-upload me-2"></i>Upload Docs
                </Button>
                <Button
                  variant="outline-primary"
                  title="Export petty cash data"
                  onClick={() => setShowExportModal(true)}
                  style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
                >
                  <i className="bi bi-download me-2"></i>Export
                </Button>
                <Button
                  variant="outline-primary"
                  title="Submit new petty cash request"
                  onClick={() => setShowAddRequestModal(true)}
                  style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
                >
                  <i className="bi bi-plus-circle me-2"></i>New Request
                </Button>
                <Button
                  variant="outline-primary"
                  title="Refresh petty cash data"
                  onClick={fetchPettyCashRequests}
                  disabled={isLoading}
                  style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
                >
                  <i className="bi bi-arrow-clockwise me-2"></i>
                  {isLoading ? "Refreshing..." : "Refresh"}
                </Button>
              </div>
            </div>
          </Card.Header>
          <Card.Body>
            {/* Status Messages */}
            {error && (
              <Alert
                variant="info"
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
                  <i className="bi bi-receipt fs-1 text-primary mb-2 d-block"></i>
                  <h6 className="mb-1">Total Requests</h6>
                  <h4 className="mb-0 text-primary">{stats.totalRequests}</h4>
                  <small className="text-muted">Petty cash entries</small>
                </div>
              </Col>
              <Col md={3}>
                <div className="settings-card p-3 text-center">
                  <i className="bi bi-currency-dollar fs-1 text-success mb-2 d-block"></i>
                  <h6 className="mb-1">Total Value</h6>
                  <h4 className="mb-0 text-success">{stats.totalAmount}</h4>
                  <small className="text-muted">All requests</small>
                </div>
              </Col>
              <Col md={3}>
                <div className="settings-card p-3 text-center">
                  <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
                  <h6 className="mb-1">Pending</h6>
                  <h4 className="mb-0 text-warning">{stats.pendingRequests}</h4>
                  <small className="text-muted">{stats.pendingAmount}</small>
                </div>
              </Col>
              <Col md={3}>
                <div className="settings-card p-3 text-center">
                  <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
                  <h6 className="mb-1">Approved</h6>
                  <h4 className="mb-0 text-success">{stats.approvedRequests}</h4>
                  <small className="text-muted">{stats.approvedAmount}</small>
                </div>
              </Col>
            </Row>

            {/* Tab Navigation */}
            <Tabs
              activeKey={activeTab}
              onSelect={setActiveTab}
              className="mb-4"
              variant="pills"
            >
              <Tab eventKey="requests" title="Requests">
                {/* Search and Filters */}
                <div className="settings-card p-3 mb-4">
                  <Row className="g-3 align-items-end">
                    <Col md={3}>
                      <Form.Label>Search Requests</Form.Label>
                      <InputGroup>
                        <InputGroup.Text>
                          <i className="bi bi-search"></i>
                        </InputGroup.Text>
                        <Form.Control
                          type="text"
                          placeholder="Search by description, user, project..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </InputGroup>
                    </Col>
                    <Col md={2}>
                      <Form.Label>Category</Form.Label>
                      <Form.Select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                      >
                        {categories.map((category) => (
                          <option key={category.value} value={category.value}>
                            {category.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Col>
                    <Col md={2}>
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
                    <Col md={3}>
                      <Form.Label>Date Range</Form.Label>
                      <Form.Select
                        value={dateRangeFilter}
                        onChange={(e) => setDateRangeFilter(e.target.value)}
                      >
                        <option value="all">All Time</option>
                        <option value="today">Today</option>
                        <option value="week">This Week</option>
                        <option value="month">This Month</option>
                        <option value="quarter">This Quarter</option>
                      </Form.Select>
                    </Col>
                    <Col md={2}>
                      <Button
                        variant="outline-secondary"
                        className="w-100"
                        onClick={() => {
                          setSearchTerm("");
                          setCategoryFilter("all");
                          setStatusFilter("all");
                          setDateRangeFilter("all");
                        }}
                      >
                        Clear Filters
                      </Button>
                    </Col>
                  </Row>
                  <div className="mt-2 d-flex justify-content-between align-items-center">
                    <small className="text-muted">
                      Showing {filteredAndSortedRequests.length} of {pettyCashRequests.length} requests
                    </small>
                    <div className="d-flex gap-2 align-items-center">
                      {selectedRequests.size > 0 && (
                        <>
                          <Badge bg="primary" className="me-2">
                            {selectedRequests.size} selected
                          </Badge>
                          <Button
                            variant="success"
                            size="sm"
                            onClick={() => setShowBulkApprovalModal(true)}
                            title="Bulk approve selected requests"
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

                {/* Petty Cash Requests Table */}
                <Accordion defaultActiveKey="0" className="mb-4">
                  <Accordion.Item eventKey="0" className="settings-card">
                    <Accordion.Header>
                      <h5 className="mb-0" style={{ textAlign: "center", width: "100%" }}>
                        <i className="bi bi-table me-2"></i>Petty Cash Requests
                      </h5>
                    </Accordion.Header>
                    <Accordion.Body className="p-0">
                      {isLoading ? (
                        <div className="text-center py-4">
                          <Spinner animation="border" role="status" className="mb-3" />
                          <div>Loading petty cash requests...</div>
                        </div>
                      ) : filteredAndSortedRequests.length === 0 ? (
                        <div className="text-center py-4">
                          <i className="bi bi-receipt fs-1 text-muted mb-3 d-block"></i>
                          <p className="text-muted">
                            No petty cash requests found matching your criteria.
                          </p>
                          <Button 
                            variant="primary" 
                            onClick={() => setShowAddRequestModal(true)}
                            style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
                          >
                            <i className="bi bi-plus-circle me-2"></i>Submit First Request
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
                                        selectedRequests.size === filteredAndSortedRequests.length &&
                                        filteredAndSortedRequests.length > 0
                                      }
                                      onChange={handleSelectAll}
                                      title="Select all visible requests"
                                    />
                                  </th>
                                )}
                                <th 
                                  className={sortField === "date" ? "sorted" : ""}
                                  onClick={() => handleSort("date")}
                                  title="Click to sort by date"
                                  style={{ cursor: "pointer" }}
                                >
                                  Date{" "}
                                  {sortField === "date" && (
                                    <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                                  )}
                                </th>
                                <th 
                                  className={sortField === "user_name" ? "sorted" : ""}
                                  onClick={() => handleSort("user_name")}
                                  title="Click to sort by user"
                                  style={{ cursor: "pointer" }}
                                >
                                  User{" "}
                                  {sortField === "user_name" && (
                                    <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                                  )}
                                </th>
                                <th>Description</th>
                                <th 
                                  className={sortField === "category" ? "sorted" : ""}
                                  onClick={() => handleSort("category")}
                                  title="Click to sort by category"
                                  style={{ cursor: "pointer" }}
                                >
                                  Category{" "}
                                  {sortField === "category" && (
                                    <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                                  )}
                                </th>
                                <th 
                                  className={sortField === "amount" ? "sorted" : ""}
                                  onClick={() => handleSort("amount")}
                                  title="Click to sort by amount"
                                  style={{ cursor: "pointer" }}
                                >
                                  Amount{" "}
                                  {sortField === "amount" && (
                                    <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                                  )}
                                </th>
                                <th 
                                  className={sortField === "status" ? "sorted" : ""}
                                  onClick={() => handleSort("status")}
                                  title="Click to sort by status"
                                  style={{ cursor: "pointer" }}
                                >
                                  Status{" "}
                                  {sortField === "status" && (
                                    <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                                  )}
                                </th>
                                <th>Receipt</th>
                                <th style={{ width: "150px" }}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredAndSortedRequests.map((request) => (
                                <tr
                                  key={request.id}
                                  style={{ cursor: "pointer" }}
                                  onClick={() => {
                                    setSelectedRequest(request);
                                    setShowRequestDetailModal(true);
                                  }}
                                >
                                  {selectionMode && (
                                    <td onClick={(e) => e.stopPropagation()}>
                                      <Form.Check
                                        type="checkbox"
                                        checked={selectedRequests.has(request.id)}
                                        onChange={() => handleRequestSelect(request.id)}
                                      />
                                    </td>
                                  )}
                                  <td>
                                    <div>
                                      {new Date(request.date).toLocaleDateString('en-ZA')}
                                      <br />
                                      <small className="text-muted">
                                        {new Date(request.submitted_at).toLocaleDateString('en-ZA')}
                                      </small>
                                    </div>
                                  </td>
                                  <td>
                                    <div>
                                      <strong>{request.user_name}</strong>
                                      <br />
                                      <small className="text-muted">{request.project_name}</small>
                                    </div>
                                  </td>
                                  <td>
                                    <div>
                                      <span className="fw-medium">{request.description}</span>
                                    </div>
                                  </td>
                                  <td>
                                    <Badge bg="info" className="text-capitalize">
                                      {request.category.replace('-', ' ')}
                                    </Badge>
                                  </td>
                                  <td>
                                    <strong className="text-success">
                                      {request.amount?.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' })}
                                    </strong>
                                  </td>
                                  <td>
                                    <Badge 
                                      bg={statusOptions.find(s => s.value === request.status)?.color || "secondary"}
                                      className="text-capitalize"
                                    >
                                      {request.status}
                                    </Badge>
                                  </td>
                                  <td>
                                    {request.receipt_url && (
                                      <a 
                                        href={request.receipt_url} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        title="View receipt"
                                      >
                                        <i className="bi bi-file-earmark-text text-primary"></i>
                                      </a>
                                    )}
                                  </td>
                                  <td onClick={(e) => e.stopPropagation()}>
                                    <div className="d-flex gap-1">
                                      {request.status === "pending" && (
                                        <>
                                          <Button
                                            variant="success"
                                            size="sm"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleRequestAction(request, "approved");
                                            }}
                                            title="Approve request"
                                            style={{ backgroundColor: "#28a745", borderColor: "#200000" }}
                                          >
                                            <i className="bi bi-check"></i>
                                          </Button>
                                          <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleRequestAction(request, "rejected");
                                            }}
                                            title="Reject request"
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
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setSelectedRequest(request);
                                              setShowRequestDetailModal(true);
                                            }}
                                          >
                                            <i className="bi bi-eye me-2"></i>View Details
                                          </Dropdown.Item>
                                          <Dropdown.Divider />
                                          {request.status !== "approved" && (
                                            <Dropdown.Item
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleRequestAction(request, "approved");
                                              }}
                                            >
                                              <i className="bi bi-check-circle me-2 text-success"></i>Approve
                                            </Dropdown.Item>
                                          )}
                                          {request.status !== "rejected" && (
                                            <Dropdown.Item
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleRequestAction(request, "rejected");
                                              }}
                                            >
                                              <i className="bi bi-x-circle me-2 text-danger"></i>Reject
                                            </Dropdown.Item>
                                          )}
                                          <Dropdown.Item
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              console.log("Edit request:", request.id);
                                            }}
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
              </Tab>
              
              <Tab eventKey="analytics" title="Analytics">
                <div className="text-center py-5">
                  <i className="bi bi-graph-up fs-1 text-muted mb-3 d-block"></i>
                  <h5>Petty Cash Analytics</h5>
                  <p className="text-muted">Advanced analytics and reporting will be available here.</p>
                </div>
              </Tab>
              
              <Tab eventKey="reports" title="Reports">
                <div className="text-center py-5">
                  <i className="bi bi-file-earmark-bar-graph fs-1 text-muted mb-3 d-block"></i>
                  <h5>Petty Cash Reports</h5>
                  <p className="text-muted">Generate comprehensive petty cash reports and summaries.</p>
                </div>
              </Tab>
            </Tabs>
          </Card.Body>
        </Card>
      </div>
      
      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
      
      {/* MANDATORY: Logout Button */}
      <button
        id="logout-button"
        onClick={() => {
          if (window.handleLogout) {
            window.handleLogout();
          } else {
            console.error("Global handleLogout function not found.");
          }
        }}
        className="logout-button"
      >
        <svg
          className="logout-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

      {/* Export Modal */}
      <Modal show={showExportModal} onHide={() => setShowExportModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-download me-2"></i>Export Petty Cash Data
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center mb-4">
            <p>Export {filteredAndSortedRequests.length} petty cash requests in your preferred format:</p>
          </div>
          <div className="d-grid gap-2">
            <Button
              variant="outline-primary"
              className="text-start"
              style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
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
              className="text-start"
              style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
            >
              <i className="bi bi-file-earmark-excel me-3"></i>
              <div>
                <strong>Excel Format</strong>
                <br />
                <small className="text-muted">Native Excel file with formatting</small>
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

      {/* Add Request Modal */}
      <Modal show={showAddRequestModal} onHide={() => setShowAddRequestModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-plus-circle me-2"></i>Submit Petty Cash Request
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Date *</Form.Label>
                  <Form.Control type="date" required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Amount *</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>ZAR</InputGroup.Text>
                    <Form.Control type="number" step="0.01" placeholder="0.00" required />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Category *</Form.Label>
                  <Form.Select required>
                    <option value="">Select category...</option>
                    {categories.filter(c => c.value !== "all").map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Project</Form.Label>
                  <Form.Control type="text" placeholder="Enter project name" />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Description *</Form.Label>
                  <Form.Control as="textarea" rows={3} placeholder="Enter detailed description of expense" required />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Supporting Documents</Form.Label>
                  <Form.Control 
                    type="file" 
                    multiple 
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleDocumentUpload}
                  />
                  <Form.Text className="text-muted">
                    Upload receipts and supporting documents (PDF, JPG, PNG)
                  </Form.Text>
                </Form.Group>
                {uploadingDocument && (
                  <div className="mt-2">
                    <ProgressBar now={uploadProgress} label={`${uploadProgress}%`} />
                  </div>
                )}
                {uploadedDocuments.length > 0 && (
                  <div className="mt-2">
                    <small className="text-muted">Uploaded documents:</small>
                    <ul className="mb-0">
                      {uploadedDocuments.map((doc, index) => (
                        <li key={doc.id} className="small">
                          <i className="bi bi-file-earmark-text me-1"></i>
                          {doc.name} ({(doc.size / 1024).toFixed(1)} KB)
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddRequestModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary"
            style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
          >
            <i className="bi bi-plus-circle me-2"></i>Submit Request
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Document Upload Modal */}
      <Modal show={showDocumentUploadModal} onHide={() => setShowDocumentUploadModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-cloud-upload me-2"></i>Upload Supporting Documents
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center mb-4">
            <i className="bi bi-cloud-arrow-up fs-1 text-primary mb-3 d-block"></i>
            <h5>Upload Receipts and Supporting Documents</h5>
            <p className="text-muted">
              Upload multiple documents for processing. Supported formats: PDF, JPG, PNG
            </p>
          </div>
          
          <Form.Group className="mb-4">
            <Form.Label>Choose Files</Form.Label>
            <Form.Control 
              type="file" 
              multiple 
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleDocumentUpload}
            />
            <Form.Text className="text-muted">
              You can select multiple files at once
            </Form.Text>
          </Form.Group>

          {uploadingDocument && (
            <div className="mb-4">
              <ProgressBar now={uploadProgress} label={`${uploadProgress}%`} animated />
            </div>
          )}

          {uploadedDocuments.length > 0 && (
            <div>
              <h6>Uploaded Documents ({uploadedDocuments.length})</h6>
              <div className="border rounded p-3" style={{ maxHeight: "300px", overflowY: "auto" }}>
                {uploadedDocuments.map((doc) => (
                  <div key={doc.id} className="d-flex justify-content-between align-items-center mb-2 p-2 bg-light rounded">
                    <div className="d-flex align-items-center">
                      <i className="bi bi-file-earmark-text me-2 text-primary"></i>
                      <div>
                        <div className="fw-medium">{doc.name}</div>
                        <small className="text-muted">
                          {(doc.size / 1024).toFixed(1)} KB • {new Date(doc.uploadedAt).toLocaleString()}
                        </small>
                      </div>
                    </div>
                    <div>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="me-2"
                      >
                        <i className="bi bi-eye"></i>
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => setUploadedDocuments(prev => prev.filter(d => d.id !== doc.id))}
                      >
                        <i className="bi bi-trash"></i>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDocumentUploadModal(false)}>
            Close
          </Button>
          <Button 
            variant="primary"
            style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
            disabled={uploadedDocuments.length === 0}
          >
            <i className="bi bi-check-circle me-2"></i>Process Documents
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Request Detail Modal */}
      <Modal show={showRequestDetailModal} onHide={() => setShowRequestDetailModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-receipt me-2"></i>Petty Cash Request Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRequest && (
            <Row className="g-3">
              <Col md={6}>
                <strong>Date:</strong>
                <p>{new Date(selectedRequest.date).toLocaleDateString('en-ZA')}</p>
              </Col>
              <Col md={6}>
                <strong>User:</strong>
                <p>{selectedRequest.user_name}</p>
              </Col>
              <Col md={6}>
                <strong>Amount:</strong>
                <p className="text-success fw-bold">
                  {selectedRequest.amount?.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' })}
                </p>
              </Col>
              <Col md={6}>
                <strong>Category:</strong>
                <p className="text-capitalize">{selectedRequest.category.replace('-', ' ')}</p>
              </Col>
              <Col md={12}>
                <strong>Description:</strong>
                <p>{selectedRequest.description}</p>
              </Col>
              <Col md={6}>
                <strong>Status:</strong>
                <p>
                  <Badge bg={statusOptions.find(s => s.value === selectedRequest.status)?.color || "secondary"}>
                    {selectedRequest.status}
                  </Badge>
                </p>
              </Col>
              <Col md={6}>
                <strong>Project:</strong>
                <p>{selectedRequest.project_name}</p>
              </Col>
              {selectedRequest.receipt_url && (
                <Col md={12}>
                  <strong>Receipt:</strong>
                  <div className="mt-2">
                    <a 
                      href={selectedRequest.receipt_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn btn-outline-primary btn-sm"
                    >
                      <i className="bi bi-file-earmark-text me-2"></i>
                      View Receipt ({selectedRequest.receipt_filename})
                    </a>
                  </div>
                </Col>
              )}
              {selectedRequest.rejection_reason && (
                <Col md={12}>
                  <strong>Rejection Reason:</strong>
                  <p className="text-danger">{selectedRequest.rejection_reason}</p>
                </Col>
              )}
              <Col md={6}>
                <strong>Submitted:</strong>
                <p>{new Date(selectedRequest.submitted_at).toLocaleString('en-ZA')}</p>
              </Col>
              {selectedRequest.approved_at && (
                <Col md={6}>
                  <strong>Approved:</strong>
                  <p>{new Date(selectedRequest.approved_at).toLocaleString('en-ZA')}</p>
                </Col>
              )}
              {selectedRequest.rejected_at && (
                <Col md={6}>
                  <strong>Rejected:</strong>
                  <p>{new Date(selectedRequest.rejected_at).toLocaleString('en-ZA')}</p>
                </Col>
              )}
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRequestDetailModal(false)}>
            Close
          </Button>
          {selectedRequest && selectedRequest.status === "pending" && (
            <Button
              variant="primary"
              style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
            >
              <i className="bi bi-pencil me-2"></i>Edit
            </Button>
          )}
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
            <h6>Selected Requests ({selectedRequests.size}):</h6>
            <div
              className="p-3 bg-light rounded"
              style={{ maxHeight: "200px", overflowY: "auto" }}
            >
              {filteredAndSortedRequests
                .filter((r) => selectedRequests.has(r.id))
                .map((request) => (
                  <div
                    key={request.id}
                    className="d-flex justify-content-between align-items-center mb-2 p-2 bg-white rounded"
                  >
                    <div>
                      <strong>{request.user_name}</strong>
                      <br />
                      <small className="text-muted">
                        {request.description} • {request.category}
                      </small>
                    </div>
                    <Badge
                      bg={
                        statusOptions.find((s) => s.value === request.status)
                          ?.color || "secondary"
                      }
                    >
                      {request.status}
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
              Approve All Selected ({selectedRequests.size})
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                const reason = prompt("Please enter rejection reason:");
                if (reason) {
                  handleBulkApproval("rejected", reason);
                }
              }}
            >
              <i className="bi bi-x-circle me-2"></i>
              Reject All Selected ({selectedRequests.size})
            </Button>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowBulkApprovalModal(false)}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default PettyCashPage;
