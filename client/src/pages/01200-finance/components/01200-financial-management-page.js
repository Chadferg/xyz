/**
 * Financial Management Page Component
 * Based on 01900 supplier directory structure but for financial data management
 * Uses Template A (no background image) with orange button styling
 */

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
import "../styles/financial-dashboard.css";

const FinancialManagementPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [financialRecords, setFinancialRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  // Modal states
  const [showAddRecordModal, setShowAddRecordModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showRecordDetailModal, setShowRecordDetailModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateRangeFilter, setDateRangeFilter] = useState("all");

  // Sort state
  const [sortField, setSortField] = useState("date");
  const [sortDirection, setSortDirection] = useState("desc");

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Financial record types
  const recordTypes = [
    { value: "all", label: "All Types", icon: "bi-collection" },
    { value: "invoice", label: "Invoice", icon: "bi-file-earmark-text" },
    { value: "payment", label: "Payment", icon: "bi-credit-card" },
    { value: "expense", label: "Expense", icon: "bi-receipt" },
    { value: "budget", label: "Budget", icon: "bi-pie-chart" },
    { value: "contract", label: "Contract", icon: "bi-file-earmark-contract" },
    { value: "asset", label: "Asset", icon: "bi-building" },
  ];

  // Status options
  const statusOptions = [
    { value: "all", label: "All Statuses", color: "secondary" },
    { value: "pending", label: "Pending", color: "warning" },
    { value: "approved", label: "Approved", color: "success" },
    { value: "paid", label: "Paid", color: "success" },
    { value: "overdue", label: "Overdue", color: "danger" },
    { value: "cancelled", label: "Cancelled", color: "secondary" },
  ];

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    const initializeAuth = async () => {
      try {
        console.log("[FinancialManagement] Initializing Supabase client...");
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
              "[FinancialManagement] Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log(
              "[FinancialManagement] Current user:",
              session.user.id
            );
          }
        }
      } catch (error) {
        console.error(
          "[FinancialManagement] Error initializing Supabase:",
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
    console.log("[FinancialManagement] Component mounting - setting title and initializing settings");
    document.title = "Financial Management";
    
    // Set page name for Accordion system
    window.pageName = "01200-financial-management";

    const initSettings = async () => {
      try {
        console.log("[FinancialManagement] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[FinancialManagement] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[FinancialManagement] Settings manager initialized");
        try {
          await settingsManager.applySettings();
          console.log("[FinancialManagement] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[FinancialManagement] Could not apply settings, using defaults:",
            applyError
          );
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[FinancialManagement] Error initializing settings:", {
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
      console.log("[FinancialManagement] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Mock financial data with comprehensive records
  const mockFinancialData = [
    {
      id: 'fin_001',
      type: 'invoice',
      reference: 'INV-2025-001',
      description: 'Construction materials - Steel beams',
      amount: 125000.00,
      currency: 'ZAR',
      date: '2025-08-28',
      dueDate: '2025-09-28',
      status: 'pending',
      vendor: 'SteelWorks (Pty) Ltd',
      project: 'Office Complex Alpha',
      category: 'Materials',
      createdBy: 'John Smith',
      createdAt: '2025-08-28T10:00:00Z'
    },
    {
      id: 'fin_002',
      type: 'payment',
      reference: 'PAY-2025-001',
      description: 'Payment for subcontractor services',
      amount: 75000.00,
      currency: 'ZAR',
      date: '2025-08-27',
      status: 'paid',
      vendor: 'BuildTech Solutions',
      project: 'Residential Tower Beta',
      category: 'Labour',
      createdBy: 'Jane Doe',
      createdAt: '2025-08-27T14:30:00Z'
    },
    {
      id: 'fin_003',
      type: 'expense',
      reference: 'EXP-2025-001',
      description: 'Equipment rental - Excavator',
      amount: 15000.00,
      currency: 'ZAR',
      date: '2025-08-26',
      status: 'approved',
      vendor: 'Equipment Hire Co',
      project: 'Industrial Park Gamma',
      category: 'Equipment',
      createdBy: 'Mike Johnson',
      createdAt: '2025-08-26T09:15:00Z'
    },
    {
      id: 'fin_004',
      type: 'contract',
      reference: 'CON-2025-001',
      description: 'Main construction contract',
      amount: 2500000.00,
      currency: 'ZAR',
      date: '2025-08-25',
      status: 'approved',
      vendor: 'Prime Construction Ltd',
      project: 'Shopping Center Delta',
      category: 'Construction',
      createdBy: 'Sarah Wilson',
      createdAt: '2025-08-25T11:45:00Z'
    },
    {
      id: 'fin_005',
      type: 'invoice',
      reference: 'INV-2025-002',
      description: 'Professional services - Architectural',
      amount: 45000.00,
      currency: 'ZAR',
      date: '2025-08-24',
      dueDate: '2025-09-24',
      status: 'overdue',
      vendor: 'Design Studio Architects',
      project: 'Office Complex Alpha',
      category: 'Professional Services',
      createdBy: 'Tom Brown',
      createdAt: '2025-08-24T16:20:00Z'
    }
  ];

  // Fetch financial data
  const fetchFinancialData = useCallback(async () => {
    if (!supabaseClient) {
      console.log("[FinancialManagement] Supabase client not ready, using mock data");
      setFinancialRecords(mockFinancialData);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("[FinancialManagement] Fetching financial records from Supabase...");

      // Try to fetch from Supabase financial tables
      const { data, error } = await supabaseClient
        .from('financial_records')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn("[FinancialManagement] Supabase error, using mock data:", error);
        // Use mock data as fallback
        setFinancialRecords(mockFinancialData);
      } else {
        setFinancialRecords(data || mockFinancialData);
      }

      console.log("[FinancialManagement] Financial data loaded successfully");
    } catch (error) {
      console.error(
        "[FinancialManagement] Error fetching financial data:",
        error
      );
      // Use mock data as fallback
      setFinancialRecords(mockFinancialData);
      setError("Using demo data - database connection limited");
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient]);

  // Fetch data when dependencies are ready
  useEffect(() => {
    fetchFinancialData();
  }, [fetchFinancialData]);

  // Filter and sort financial records
  const filteredAndSortedRecords = useMemo(() => {
    return financialRecords
      .filter((record) => {
        const matchesSearch =
          searchTerm === "" ||
          record.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
          record.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          record.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
          record.project.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesType =
          typeFilter === "all" || record.type === typeFilter;

        const matchesStatus =
          statusFilter === "all" || record.status === statusFilter;

        return matchesSearch && matchesType && matchesStatus;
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
        if (sortField === "date" || sortField === "createdAt") {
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
  }, [financialRecords, searchTerm, typeFilter, statusFilter, sortField, sortDirection]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalAmount = financialRecords.reduce((sum, record) => sum + (record.amount || 0), 0);
    const pendingAmount = financialRecords
      .filter(r => r.status === 'pending')
      .reduce((sum, record) => sum + (record.amount || 0), 0);
    const paidAmount = financialRecords
      .filter(r => r.status === 'paid')
      .reduce((sum, record) => sum + (record.amount || 0), 0);
    
    return {
      totalRecords: financialRecords.length,
      totalAmount: totalAmount.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' }),
      pendingRecords: financialRecords.filter((r) => r.status === "pending").length,
      pendingAmount: pendingAmount.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' }),
      paidRecords: financialRecords.filter((r) => r.status === "paid").length,
      paidAmount: paidAmount.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' }),
      overdueRecords: financialRecords.filter((r) => r.status === "overdue").length,
    };
  }, [financialRecords]);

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

  // Handle record actions
  const handleRecordAction = async (record, action) => {
    try {
      console.log(`[FinancialManagement] ${action} record:`, record.id);
      
      // Update local state
      setFinancialRecords((prev) =>
        prev.map((r) =>
          r.id === record.id
            ? {
                ...r,
                status: action,
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );

      // Show toast notification
      addToast({
        title: `Record ${action}`,
        message: `${record.reference} has been ${action}`,
        variant: action === "approved" || action === "paid" ? "success" : 
                action === "cancelled" ? "danger" : "info",
      });

    } catch (error) {
      console.error(`[FinancialManagement] Error ${action} record:`, error);
      addToast({
        title: "Error",
        message: `Failed to ${action} record. Please try again.`,
        variant: "danger",
      });
    }
  };

  if (isLoading && financialRecords.length === 0) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "300px" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Financial Management...</div>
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
                  <i className="bi bi-currency-dollar me-2"></i>Financial Management
                </h3>
                <p className="mb-0 text-muted small">
                  Comprehensive financial records and invoice management system
                </p>
              </div>
              <div className="d-flex gap-3">
                <Button
                  variant="outline-primary"
                  title="Import financial data"
                  onClick={() => addToast({
                    title: "Import Started",
                    message: "Financial data import initiated",
                    variant: "info",
                  })}
                  style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
                >
                  <i className="bi bi-upload me-2"></i>Import
                </Button>
                <Button
                  variant="outline-primary"
                  title="Export financial data"
                  onClick={() => setShowExportModal(true)}
                  style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
                >
                  <i className="bi bi-download me-2"></i>Export
                </Button>
                <Button
                  variant="outline-primary"
                  title="Add new financial record"
                  onClick={() => setShowAddRecordModal(true)}
                  style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
                >
                  <i className="bi bi-plus-circle me-2"></i>Add Record
                </Button>
                <Button
                  variant="outline-primary"
                  title="Refresh financial data"
                  onClick={fetchFinancialData}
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
                  <i className="bi bi-file-earmark-text fs-1 text-primary mb-2 d-block"></i>
                  <h6 className="mb-1">Total Records</h6>
                  <h4 className="mb-0 text-primary">{stats.totalRecords}</h4>
                  <small className="text-muted">Financial entries</small>
                </div>
              </Col>
              <Col md={3}>
                <div className="settings-card p-3 text-center">
                  <i className="bi bi-currency-dollar fs-1 text-success mb-2 d-block"></i>
                  <h6 className="mb-1">Total Value</h6>
                  <h4 className="mb-0 text-success">{stats.totalAmount}</h4>
                  <small className="text-muted">All records</small>
                </div>
              </Col>
              <Col md={3}>
                <div className="settings-card p-3 text-center">
                  <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
                  <h6 className="mb-1">Pending</h6>
                  <h4 className="mb-0 text-warning">{stats.pendingRecords}</h4>
                  <small className="text-muted">{stats.pendingAmount}</small>
                </div>
              </Col>
              <Col md={3}>
                <div className="settings-card p-3 text-center">
                  <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
                  <h6 className="mb-1">Paid</h6>
                  <h4 className="mb-0 text-success">{stats.paidRecords}</h4>
                  <small className="text-muted">{stats.paidAmount}</small>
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
              <Tab eventKey="dashboard" title="Dashboard">
                {/* Search and Filters */}
                <div className="settings-card p-3 mb-4">
                  <Row className="g-3 align-items-end">
                    <Col md={3}>
                      <Form.Label>Search Records</Form.Label>
                      <InputGroup>
                        <InputGroup.Text>
                          <i className="bi bi-search"></i>
                        </InputGroup.Text>
                        <Form.Control
                          type="text"
                          placeholder="Search by reference, description..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </InputGroup>
                    </Col>
                    <Col md={2}>
                      <Form.Label>Record Type</Form.Label>
                      <Form.Select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                      >
                        {recordTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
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
                          setTypeFilter("all");
                          setStatusFilter("all");
                          setDateRangeFilter("all");
                        }}
                      >
                        Clear Filters
                      </Button>
                    </Col>
                  </Row>
                  <div className="mt-2">
                    <small className="text-muted">
                      Showing {filteredAndSortedRecords.length} of {financialRecords.length} records
                    </small>
                  </div>
                </div>

                {/* Financial Records Table */}
                <Accordion defaultActiveKey="0" className="mb-4">
                  <Accordion.Item eventKey="0" className="settings-card">
                    <Accordion.Header>
                      <h5 className="mb-0" style={{ textAlign: "center", width: "100%" }}>
                        <i className="bi bi-table me-2"></i>Financial Records
                      </h5>
                    </Accordion.Header>
                    <Accordion.Body className="p-0">
                      {isLoading ? (
                        <div className="text-center py-4">
                          <Spinner animation="border" role="status" className="mb-3" />
                          <div>Loading financial records...</div>
                        </div>
                      ) : filteredAndSortedRecords.length === 0 ? (
                        <div className="text-center py-4">
                          <i className="bi bi-file-earmark-text fs-1 text-muted mb-3 d-block"></i>
                          <p className="text-muted">
                            No financial records found matching your criteria.
                          </p>
                          <Button 
                            variant="primary" 
                            onClick={() => setShowAddRecordModal(true)}
                            style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
                          >
                            <i className="bi bi-plus-circle me-2"></i>Add First Record
                          </Button>
                        </div>
                      ) : (
                        <div className="table-responsive">
                          <Table hover className="mb-0">
                            <thead>
                              <tr>
                                <th 
                                  className={sortField === "reference" ? "sorted" : ""}
                                  onClick={() => handleSort("reference")}
                                  title="Click to sort by reference"
                                  style={{ cursor: "pointer" }}
                                >
                                  Reference{" "}
                                  {sortField === "reference" && (
                                    <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                                  )}
                                </th>
                                <th 
                                  className={sortField === "type" ? "sorted" : ""}
                                  onClick={() => handleSort("type")}
                                  title="Click to sort by type"
                                  style={{ cursor: "pointer" }}
                                >
                                  Type{" "}
                                  {sortField === "type" && (
                                    <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                                  )}
                                </th>
                                <th>Description</th>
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
                                <th>Status</th>
                                <th>Vendor</th>
                                <th style={{ width: "150px" }}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredAndSortedRecords.map((record) => (
                                <tr
                                  key={record.id}
                                  style={{ cursor: "pointer" }}
                                  onClick={() => {
                                    setSelectedRecord(record);
                                    setShowRecordDetailModal(true);
                                  }}
                                >
                                  <td>
                                    <div className="d-flex align-items-center">
                                      <i className={`bi ${recordTypes.find(t => t.value === record.type)?.icon || 'bi-file-earmark-text'} me-2 text-primary`}></i>
                                      <div>
                                        <strong>{record.reference}</strong>
                                        <br />
                                        <small className="text-muted">{record.project}</small>
                                      </div>
                                    </div>
                                  </td>
                                  <td>
                                    <Badge bg="info" className="text-capitalize">
                                      {record.type}
                                    </Badge>
                                  </td>
                                  <td>
                                    <div>
                                      <span className="fw-medium">{record.description}</span>
                                      <br />
                                      <small className="text-muted">{record.category}</small>
                                    </div>
                                  </td>
                                  <td>
                                    <strong className="text-success">
                                      {record.amount.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' })}
                                    </strong>
                                  </td>
                                  <td>
                                    <div>
                                      {new Date(record.date).toLocaleDateString('en-ZA')}
                                      {record.dueDate && (
                                        <>
                                          <br />
                                          <small className="text-muted">
                                            Due: {new Date(record.dueDate).toLocaleDateString('en-ZA')}
                                          </small>
                                        </>
                                      )}
                                    </div>
                                  </td>
                                  <td>
                                    <Badge 
                                      bg={statusOptions.find(s => s.value === record.status)?.color || "secondary"}
                                      className="text-capitalize"
                                    >
                                      {record.status}
                                    </Badge>
                                  </td>
                                  <td>{record.vendor}</td>
                                  <td onClick={(e) => e.stopPropagation()}>
                                    <div className="d-flex gap-1">
                                      {record.status === "pending" && (
                                        <>
                                          <Button
                                            variant="success"
                                            size="sm"
                                            onClick={() => handleRecordAction(record, "approved")}
                                            title="Approve record"
                                            style={{ backgroundColor: "#28a745", borderColor: "#28a745" }}
                                          >
                                            <i className="bi bi-check"></i>
                                          </Button>
                                          <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={() => handleRecordAction(record, "cancelled")}
                                            title="Cancel record"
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
                                              setSelectedRecord(record);
                                              setShowRecordDetailModal(true);
                                            }}
                                          >
                                            <i className="bi bi-eye me-2"></i>View Details
                                          </Dropdown.Item>
                                          <Dropdown.Divider />
                                          {record.status !== "paid" && (
                                            <Dropdown.Item
                                              onClick={() => handleRecordAction(record, "paid")}
                                            >
                                              <i className="bi bi-check-circle me-2 text-success"></i>Mark Paid
                                            </Dropdown.Item>
                                          )}
                                          <Dropdown.Item
                                            onClick={() => console.log("Edit record:", record.id)}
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
                  <h5>Financial Analytics</h5>
                  <p className="text-muted">Advanced analytics and reporting will be available here.</p>
                </div>
              </Tab>
              
              <Tab eventKey="reports" title="Reports">
                <div className="text-center py-5">
                  <i className="bi bi-file-earmark-bar-graph fs-1 text-muted mb-3 d-block"></i>
                  <h5>Financial Reports</h5>
                  <p className="text-muted">Generate comprehensive financial reports and summaries.</p>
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
            <i className="bi bi-download me-2"></i>Export Financial Data
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center mb-4">
            <p>Export {filteredAndSortedRecords.length} financial records in your preferred format:</p>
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

      {/* Add Record Modal */}
      <Modal show={showAddRecordModal} onHide={() => setShowAddRecordModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-plus-circle me-2"></i>Add Financial Record
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Reference *</Form.Label>
                  <Form.Control type="text" placeholder="Enter reference number" required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Record Type *</Form.Label>
                  <Form.Select required>
                    <option value="">Select type...</option>
                    {recordTypes.filter(t => t.value !== "all").map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Description *</Form.Label>
                  <Form.Control as="textarea" rows={2} placeholder="Enter description" required />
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
                  <Form.Label>Date *</Form.Label>
                  <Form.Control type="date" required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Vendor</Form.Label>
                  <Form.Control type="text" placeholder="Enter vendor name" />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Project</Form.Label>
                  <Form.Control type="text" placeholder="Enter project name" />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddRecordModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary"
            style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
          >
            <i className="bi bi-plus-circle me-2"></i>Add Record
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Record Detail Modal */}
      <Modal show={showRecordDetailModal} onHide={() => setShowRecordDetailModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-file-earmark-text me-2"></i>Financial Record Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRecord && (
            <Row className="g-3">
              <Col md={6}>
                <strong>Reference:</strong>
                <p>{selectedRecord.reference}</p>
              </Col>
              <Col md={6}>
                <strong>Type:</strong>
                <p className="text-capitalize">{selectedRecord.type}</p>
              </Col>
              <Col md={12}>
                <strong>Description:</strong>
                <p>{selectedRecord.description}</p>
              </Col>
              <Col md={6}>
                <strong>Amount:</strong>
                <p className="text-success fw-bold">
                  {selectedRecord.amount?.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' })}
                </p>
              </Col>
              <Col md={6}>
                <strong>Date:</strong>
                <p>{new Date(selectedRecord.date).toLocaleDateString('en-ZA')}</p>
              </Col>
              <Col md={6}>
                <strong>Status:</strong>
                <p>
                  <Badge bg={statusOptions.find(s => s.value === selectedRecord.status)?.color || "secondary"}>
                    {selectedRecord.status}
                  </Badge>
                </p>
              </Col>
              <Col md={6}>
                <strong>Vendor:</strong>
                <p>{selectedRecord.vendor}</p>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRecordDetailModal(false)}>
            Close
          </Button>
          <Button
            variant="primary"
            style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", color: "#000000" }}
          >
            <i className="bi bi-pencil me-2"></i>Edit
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default FinancialManagementPage;
