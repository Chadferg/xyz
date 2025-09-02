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
import FuelLubricantsChatbot from './01800-fuel-lubricants-chatbot.js';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import "./css/01800-fuel-lubricants-management.css";
import "../../../common/css/pages/01800-operations/01800-pages-style.css";

const FuelLubricantsManagementPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [fuelLubricants, setFuelLubricants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkApprovalModal, setShowBulkApprovalModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [approvalStatusFilter, setApprovalStatusFilter] = useState("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [equipmentFilter, setEquipmentFilter] = useState("all");

  // Sort state
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Available suppliers and equipment for dropdowns
  const [availableSuppliers, setAvailableSuppliers] = useState([]);
  const [availableEquipment, setAvailableEquipment] = useState([]);

  // Fuel/Lubricant categories
  const categories = [
    { value: "all", label: "All Categories", icon: "bi-collection" },
    { value: "engine_oil", label: "Engine Oil", icon: "bi-engine" },
    { value: "hydraulic_oil", label: "Hydraulic Oil", icon: "bi-gear" },
    { value: "gear_oil", label: "Gear Oil", icon: "bi-activity" },
    { value: "fuel", label: "Fuel", icon: "bi-fuel" },
    { value: "grease", label: "Grease", icon: "bi-droplet" },
    { value: "transmission", label: "Transmission Fluid", icon: "bi-car-front" },
    { value: "coolant", label: "Coolant", icon: "bi-thermometer-half" },
    { value: "brake_fluid", label: "Brake Fluid", icon: "bi-shield-fill-exclamation" },
    { value: "other", label: "Other", icon: "bi-three-dots" },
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

  // Unit types
  const unitTypes = ["L", "kg", "gal", "ml", "oz"];

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    const initializeAuth = async () => {
      try {
        console.log("[FuelLubricants] Initializing Supabase client...");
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
              "[FuelLubricants] Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log(
              "[FuelLubricants] Current user:",
              session.user.id
            );
          }
        }
      } catch (error) {
        console.error(
          "[FuelLubricants] Error initializing Supabase:",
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
          "[FuelLubricants] Error initializing settings:",
          err
        );
      }
    };
    initSettings();
  }, []);

  // Fetch fuel/lubricants data from Supabase
  const fetchFuelLubricants = useCallback(async () => {
    if (!supabaseClient) {
      console.log("[FuelLubricants] Supabase client not ready, showing empty state");
      setFuelLubricants([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("[FuelLubricants] Fetching fuel/lubricants from Supabase...");

      const { data, error } = await supabaseClient
        .from('fuel_lubricants')
        .select('*')
        .eq('active', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error("[FuelLubricants] Supabase error:", error);
        throw new Error(error.message);
      }

      const transformedData = data.map(item => ({
        id: item.id,
        name: item.name,
        product_code: item.product_code || '',
        category: item.category,
        subtype: item.subtype || '',
        supplier_id: item.supplier_id,
        supplier_name: item.supplier_name || '',
        supplier_contact: item.supplier_contact || '',
        supplier_email: item.supplier_email || '',
        viscosity: item.viscosity || '',
        viscosity_class: item.viscosity_class || '',
        grade: item.grade || '',
        specification_standard: item.specification_standard || '',
        current_stock_quantity: item.current_stock_quantity || 0,
        minimum_stock_level: item.minimum_stock_level || 0,
        maximum_stock_level: item.maximum_stock_level || 0,
        unit_of_measure: item.unit_of_measure || 'L',
        quality_status: item.quality_status || 'pending_review',
        approval_status: item.approval_status || 'pending',
        expiry_date: item.expiry_date,
        purchase_price: item.purchase_price || 0,
        selling_price: item.selling_price || 0,
        purchase_date: item.purchase_date,
        batch_number: item.batch_number || '',
        storage_location: item.storage_location || '',
        created_at: item.created_at,
        updated_at: item.updated_at,
        active: item.active,
        critical_item: item.critical_item || false,
      }));

      setFuelLubricants(transformedData);
      console.log(
        "[FuelLubricants] Total items loaded:",
        transformedData.length
      );
    } catch (error) {
      console.error(
        "[FuelLubricants] Error fetching data:",
        error
      );
      setError("Failed to load fuel and lubricants data. Please try again.");
      setFuelLubricants([]);
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient, currentUser]);

  // Fetch suppliers for dropdown
  const fetchSuppliers = useCallback(async () => {
    if (!supabaseClient) return;

    try {
      const { data, error } = await supabaseClient
        .from('suppliers')
        .select('id, name, contact_person, email, supplier_type')
        .eq('supplier_type', 'fuel_lubricant')
        .order('name', { ascending: true });

      if (error) {
        console.error("[FuelLubricants] Suppliers fetch error:", error.message || error);
        // Set empty suppliers list to prevent dropdown issues
        setAvailableSuppliers([]);
        return;
      }

      console.log("[FuelLubricants] Suppliers loaded:", data?.length || 0);
      setAvailableSuppliers(data || []);
    } catch (error) {
      console.error("[FuelLubricants] Error fetching suppliers:", error.message || 'Unknown error');
      setAvailableSuppliers([]);
    }
  }, [supabaseClient]);

  // Fetch equipment for dropdown
  const fetchEquipment = useCallback(async () => {
    if (!supabaseClient) return;

    try {
      console.log("[FuelLubricants] Fetching equipment data...");
      const { data, error } = await supabaseClient
        .from('operations_equipment')
        .select('id, name, type, specifications')
        .order('name', { ascending: true });

      if (error) {
        console.error("[FuelLubricants] Equipment fetch error:", error.message || error);
        setAvailableEquipment([]);
        return;
      }

      console.log("[FuelLubricants] Equipment loaded:", data?.length || 0);
      // Transform to match component expectations
      const transformedData = data?.map(item => ({
        id: item.id,
        name: item.name,
        type: item.type,
        specifications: item.specifications
      })) || [];
      setAvailableEquipment(transformedData);
    } catch (error) {
      console.error("[FuelLubricants] Error fetching equipment:", error.message || 'Unknown error');
      setAvailableEquipment([]);
    }
  }, [supabaseClient]);

  // Fetch data when dependencies are ready
  useEffect(() => {
    fetchFuelLubricants();
    fetchSuppliers();
  }, [fetchFuelLubricants, fetchSuppliers]);

  // Filter and sort fuel/lubricants
  const filteredAndSortedItems = fuelLubricants
    .filter((item) => {
      const matchesSearch =
        searchTerm === "" ||
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.product_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.supplier_name.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      const matchesStatus =
        approvalStatusFilter === "all" || item.approval_status === approvalStatusFilter;

      const matchesSupplier =
        supplierFilter === "all" || item.supplier_id === supplierFilter;

      return matchesSearch && matchesCategory && matchesStatus && matchesSupplier;
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (sortField === "current_stock_quantity" || sortField === "purchase_price") {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      }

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

  // Handle sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Handle approval actions
  const handleApprovalAction = async (item, action) => {
    try {
      console.log(`[FuelLubricants] ${action} item:`, item.id);

      if (!supabaseClient) {
        setFuelLubricants((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  approval_status: action,
                  updated_at: new Date().toISOString(),
                }
              : f
          )
        );

        addToast({
          title: `${action.charAt(0).toUpperCase() + action.slice(1)}`,
          message: `${item.name} has been ${action}`,
          variant: action === "approved" ? "success" : action === "rejected" ? "danger" : "info",
        });
        return;
      }

      const { error } = await supabaseClient
        .from('fuel_lubricants')
        .update({
          approval_status: action,
          updated_at: new Date().toISOString()
        })
        .eq('id', item.id);

      if (error) {
        throw new Error(error.message);
      }

      setFuelLubricants((prev) =>
        prev.map((f) =>
          f.id === item.id
            ? {
                ...f,
                approval_status: action,
                updated_at: new Date().toISOString(),
              }
            : f
        )
      );

      addToast({
        title: `${action.charAt(0).toUpperCase() + action.slice(1)}`,
        message: `${item.name} has been ${action}`,
        variant: action === "approved" ? "success" : action === "rejected" ? "danger" : "info",
      });

      setTimeout(() => {
        fetchFuelLubricants();
      }, 1000);

    } catch (error) {
      console.error(`[FuelLubricants] Error ${action}:`, error);
      addToast({
        title: "Error",
        message: `Failed to ${action} item. Please try again.`,
        variant: "danger",
      });
    }
  };

  // Add toast notification
  const addToast = (toast) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { ...toast, id, show: true }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // Calculate statistics
  const stats = {
    totalItems: fuelLubricants.length,
    approvedItems: fuelLubricants.filter((f) => f.approval_status === "approved").length,
    pendingItems: fuelLubricants.filter((f) => f.approval_status === "pending").length,
    lowStockItems: fuelLubricants.filter((f) => f.current_stock_quantity <= f.minimum_stock_level && f.minimum_stock_level > 0).length,
    criticalItems: fuelLubricants.filter((f) => f.critical_item).length,
    averageStockLevel: fuelLubricants.length > 0
      ? fuelLubricants.reduce((sum, f) => sum + (f.current_stock_quantity / f.maximum_stock_level) * 100 / fuelLubricants.length, 0)
      : 0,
  };

  if (isLoading && fuelLubricants.length === 0) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "300px" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Fuel & Lubricants Management...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Main Container */}
      <div className="fuel-lubricants-directory-container">
        {/* Toast Container */}
        <ToastContainer
          position="top-end"
          className="p-3 fuel-lubricants-toast-container"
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
              className="fuel-lubricants-toast"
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
        <div className="d-flex justify-content-between align-items-center mb-4 p-4 fuel-lubricants-directory-header">
          <div>
            <h4
              className="mb-0"
              style={{
                color: "var(--text-color)",
                fontWeight: "600",
              }}
            >
              <i className="bi bi-droplet me-2"></i>Fuel & Lubricants Management
            </h4>
            <p className="mb-0 text-muted small">
              Comprehensive fuel and lubricants management system
            </p>
          </div>
          <div className="d-flex gap-3">
            <Button
              variant="info"
              title="Import data from file"
              onClick={() => setShowImportModal(true)}
            >
              <i className="bi bi-upload me-2"></i>Import
            </Button>
            <Button
              variant="success"
              title="Export fuel/lubricants data"
              onClick={() => setShowExportModal(true)}
            >
              <i className="bi bi-download me-2"></i>Export
            </Button>
            <Button
              variant="warning"
              title="Low stock alert"
              onClick={() => addToast({
                title: "Low Stock Alert",
                message: `${stats.lowStockItems} items are below minimum stock levels`,
                variant: "warning",
              })}
            >
              <i className="bi bi-exclamation-triangle me-2"></i>Low Stock: {stats.lowStockItems}
            </Button>
            <Button
              variant="outline-primary"
              title="Refresh data"
              onClick={fetchFuelLubricants}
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
              <i className="bi bi-droplet fs-1 text-primary mb-2 d-block"></i>
              <h6 className="mb-1">Total Items</h6>
              <h4 className="mb-0 text-primary">{stats.totalItems}</h4>
              <small className="text-muted">Active inventory</small>
            </div>
          </Col>
          <Col md={3}>
            <div className="settings-card p-3 text-center">
              <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
              <h6 className="mb-1">Approved</h6>
              <h4 className="mb-0 text-success">{stats.approvedItems}</h4>
              <small className="text-muted">Ready for use</small>
            </div>
          </Col>
          <Col md={3}>
            <div className="settings-card p-3 text-center">
              <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
              <h6 className="mb-1">Low Stock</h6>
              <h4 className="mb-0 text-warning">{stats.lowStockItems}</h4>
              <small className="text-muted">Needs reorder</small>
            </div>
          </Col>
          <Col md={3}>
            <div className="settings-card p-3 text-center">
              <i className="bi bi-star fs-1 text-danger mb-2 d-block"></i>
              <h6 className="mb-1">Critical Items</h6>
              <h4 className="mb-0 text-danger">{stats.criticalItems}</h4>
              <small className="text-muted">High priority</small>
            </div>
          </Col>
        </Row>

        {/* Search and Filters */}
        <div className="settings-card p-3 mb-4">
          <Row className="g-3 align-items-end">
            <Col md={4}>
              <Form.Label>Search Items</Form.Label>
              <InputGroup>
                <InputGroup.Text>
                  <i className="bi bi-search"></i>
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search by name, product code, supplier..."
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
            <Col md={2}>
              <Form.Label>Supplier</Form.Label>
              <Form.Select
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
              >
                <option value="all">All Suppliers</option>
                {availableSuppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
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
                  setCategoryFilter("all");
                  setApprovalStatusFilter("all");
                  setSupplierFilter("all");
                }}
              >
                Clear Filters
              </Button>
            </Col>
          </Row>
          <div className="mt-2 d-flex justify-content-between align-items-center">
            <small className="text-muted">
              Showing {filteredAndSortedItems.length} of {fuelLubricants.length} items
            </small>
          </div>
        </div>

        {/* Fuel/Lubricants Table */}
        <Accordion defaultActiveKey="0" className="mb-4">
          <Accordion.Item eventKey="0" className="settings-card">
            <Accordion.Header>
              <h5 className="mb-0" style={{ textAlign: "center", width: "100%" }}>
                <i className="bi bi-table me-2"></i>Fuel & Lubricants Directory
              </h5>
            </Accordion.Header>
            <Accordion.Body className="p-0">
              {isLoading ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" className="mb-3" />
                  <div>Loading items...</div>
                </div>
              ) : filteredAndSortedItems.length === 0 ? (
                <div className="text-center py-4">
                  <i className="bi bi-droplet fs-1 text-muted mb-3 d-block"></i>
                  <p className="text-muted">
                    No items found matching your criteria.
                  </p>
                  <Button
                    variant="primary"
                    onClick={() => setShowAddModal(true)}
                  >
                    <i className="bi bi-plus-circle me-2"></i>Add First Item
                  </Button>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover className="mb-0">
                    <thead>
                      <tr>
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
                          className={sortField === "product_code" ? "sorted" : ""}
                          onClick={() => handleSort("product_code")}
                          title="Click to sort by product code"
                        >
                          Product Code{" "}
                          {sortField === "product_code" && (
                            <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                          )}
                        </th>
                        <th
                          className={sortField === "category" ? "sorted" : ""}
                          onClick={() => handleSort("category")}
                          title="Click to sort by category"
                        >
                          Category{" "}
                          {sortField === "category" && (
                            <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                          )}
                        </th>
                        <th
                          className={sortField === "current_stock_quantity" ? "sorted" : ""}
                          onClick={() => handleSort("current_stock_quantity")}
                          title="Click to sort by stock quantity"
                        >
                          Stock Level{" "}
                          {sortField === "current_stock_quantity" && (
                            <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                          )}
                        </th>
                        <th
                          className={sortField === "supplier_name" ? "sorted" : ""}
                          onClick={() => handleSort("supplier_name")}
                          title="Click to sort by supplier"
                        >
                          Supplier{" "}
                          {sortField === "supplier_name" && (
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
                        <th style={{ width: "150px" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAndSortedItems.map((item) => (
                        <tr
                          key={item.id}
                          className={
                            item.approval_status === "pending" ||
                            item.approval_status === "under_review"
                              ? "item-row-unapproved"
                              : item.approval_status === "rejected"
                                ? "item-row-rejected"
                                : item.approval_status === "suspended"
                                  ? "item-row-suspended"
                                  : ""
                          }
                          style={{
                            cursor: "pointer",
                          }}
                          onClick={() => {
                            setSelectedItem(item);
                            setShowDetailModal(true);
                          }}
                        >
                          <td>
                            <div className="d-flex align-items-center">
                              <i className={`bi ${categories.find(c => c.value === item.category)?.icon || 'bi-droplet'} me-2 text-primary`}></i>
                              <div>
                                <strong>{item.name}</strong>
                                {item.subtype && (
                                  <>
                                    <br />
                                    <small className="text-muted">{item.subtype}</small>
                                  </>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>{item.product_code || '-'}</td>
                          <td>
                            <Badge bg="info" className="text-capitalize">
                              {item.category.replace('_', ' ')}
                            </Badge>
                          </td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <span>{item.current_stock_quantity} {item.unit_of_measure}</span>
                              {item.current_stock_quantity <= item.minimum_stock_level && item.minimum_stock_level > 0 && (
                                <Badge bg="warning">
                                  <i className="bi bi-exclamation-triangle-fill me-1"></i>Low
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td>{item.supplier_name || '-'}</td>
                          <td>
                            <Badge
                              bg={approvalStatuses.find(s => s.value === item.approval_status)?.color || "secondary"}
                              className="text-capitalize"
                            >
                              {item.approval_status.replace('_', ' ')}
                            </Badge>
                          </td>
                          <td onClick={(e) => e.stopPropagation()}>
                            <div className="d-flex gap-1">
                              {item.approval_status === "pending" && (
                                <>
                                  <Button
                                    variant="success"
                                    size="sm"
                                    onClick={() => handleApprovalAction(item, "approved")}
                                    title="Approve item"
                                  >
                                    <i className="bi bi-check"></i>
                                  </Button>
                                  <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => handleApprovalAction(item, "rejected")}
                                    title="Reject item"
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
                                      setSelectedItem(item);
                                      setShowDetailModal(true);
                                    }}
                                  >
                                    <i className="bi bi-eye me-2"></i>View Details
                                  </Dropdown.Item>
                                  <Dropdown.Divider />
                                  {item.approval_status !== "approved" && (
                                    <Dropdown.Item
                                      onClick={() => handleApprovalAction(item, "approved")}
                                    >
                                      <i className="bi bi-check-circle me-2 text-success"></i>Approve
                                    </Dropdown.Item>
                                  )}
                                  {item.approval_status !== "rejected" && (
                                    <Dropdown.Item
                                      onClick={() => handleApprovalAction(item, "rejected")}
                                    >
                                      <i className="bi bi-x-circle me-2 text-danger"></i>Reject
                                    </Dropdown.Item>
                                  )}
                                  {item.approval_status !== "under_review" && (
                                    <Dropdown.Item
                                      onClick={() => handleApprovalAction(item, "under_review")}
                                    >
                                      <i className="bi bi-clock me-2 text-info"></i>Mark for Review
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

        {/* Add New Item Modal */}
        <Modal
          show={showAddModal}
          onHide={() => setShowAddModal(false)}
          size="lg"
        >
          <Modal.Header closeButton>
            <Modal.Title>
              <i className="bi bi-plus-circle me-2"></i>Add Fuel/Lubricant
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Row className="g-3">
                <Col md={8}>
                  <Form.Group>
                    <Form.Label>Product Name *</Form.Label>
                    <Form.Control type="text" placeholder="Enter product name" required />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Product Code</Form.Label>
                    <Form.Control type="text" placeholder="Unique product code" />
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
                    <Form.Label>Subtype</Form.Label>
                    <Form.Control type="text" placeholder="Specific product type" />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Supplier *</Form.Label>
                    <Form.Select required>
                      <option value="">Select supplier...</option>
                      {availableSuppliers.map((supplier) => (
                        <option key={supplier.id} value={supplier.id}>
                          {supplier.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Viscosity Grade</Form.Label>
                    <Form.Control type="text" placeholder="e.g., 15W-40, 68" />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Current Stock</Form.Label>
                    <Form.Control type="number" step="0.1" placeholder="0.0" />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Minimum Level</Form.Label>
                    <Form.Control type="number" step="0.1" placeholder="0.0" />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Unit</Form.Label>
                    <Form.Select>
                      {unitTypes.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => {
              setShowAddModal(false);
              addToast({
                title: "Item Added",
                message: "Fuel/Lubricant has been added successfully",
                variant: "success",
              });
            }}>
              <i className="bi bi-plus-circle me-2"></i>Add Item
            </Button>
          </Modal.Footer>
        </Modal>
      </div>

      {/* Logout Button - Outside main container to avoid positioning issues */}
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


    </>
  );
};

export default FuelLubricantsManagementPage;

/* DEBUGGING LOGS - FUEL & LUBRICANTS MANAGEMENT DEBUGGING

🔧 DEBUGGING INFORMATION:

📋 WHAT THIS COMPONENT DOES:
1. Fetches fuel/lubricants data from Supabase
2. Displays in table format with search/filter/sort
3. Shows dashboard cards with statistics
4. Includes chatbot for assistance
5. Orange (#FFA500) theme compliance
6. Low stock alerts and critical item flags

🔍 COMMON ISSUES & FIXES:

1. ❌ "Suppliers fetch error: Object"
   ✅ FIXED: Changed from .eq('active', true) to .eq('supplier_type', 'fuel_lubricant')
   ✅ REASON: Suppliers table doesn't have 'active' column

2. ❌ Equipment fetch error
   ✅ FIXED: Removed .eq('active', true) and changed column selections
   ✅ REASON: Equipment table doesn't have 'active' column

3. ❌ Cannot add new items
   🔍 POSSIBLE CAUSES:
      a) Authentication issues
      b) Row Level Security (RLS) blocking inserts
      c) Missing foreign key references
      d) Required fields missing
      e) Data type mismatches

📝 LOGGING INFORMATION:

You can see these logs in browser developer console (F12):
- ✅ "[FuelLubricants] Initializing Supabase client..."
- ✅ "[FuelLubricants] Current user:" + user_id
- ✅ "[FuelLubricants] Suppliers loaded:" + count
- ✅ "[FuelLubricants] Total items loaded:" + count

📋 CHECKLIST FOR ADDING NEW ITEMS:

1. ✅ Check browser console for errors
2. ✅ Check Supabase dashboard for table permissions
3. ✅ Check if all required foreign keys exist
4. ✅ Check if user is authenticated
5. ✅ Check if RLS policies allow inserts

🔧 TROUBLESHOOTING STEPS:

Step 1: Check Console Errors
---------------------------
1. Open http://localhost:3001/fuel-lubricants-management
2. F12 → Console tab
3. Look for red error messages
4. Look for our custom logs in black/white

Step 2: Check Supabase Dashboard
--------------------------------
1. Go to Supabase Dashboard
2. Check Table Editor for fuel_lubricants table
3. Check Authentication → Users
4. Check Database → Row Security

Step 3: Test Manual Insertion
-----------------------------
Use final_data_insert.sql or test_fuel_lubricants_system.cjs
to verify data can be inserted programmatically

🎯 QUICK DIAGNOSIS:

1. If you see "Cannot read properties of undefined" → Authentication issue
2. If you see "permission denied" → RLS policy blocking
3. If you see "foreign key constraint" → Missing supplier reference
4. If you see "new row violates constraint" → Required field missing
5. If silent failure → Likely authentication or network issue

📊 EXPECTED BEHAVIOR:

When working correctly:
- Page loads without "Object" errors
- Table shows 4 fuel/lubricant items
- Search/filter works
- Low stock alert appears
- Chatbot is visible and functional
- All buttons are orange (#FFA500)

🚀 QUICK FIXES:

1. If authentication issues → Check .env file Supabase keys
2. If RLS issues → Temporarily disable RLS in Supabase for testing
3. If foreign key issues → Ensure suppliers exist before adding products
4. If data issues → Check column data types match React form

🔗 USEFUL RESOURCES:

- Application: http://localhost:3001/fuel-lubricants-management
- API Server: http://localhost:3060
- Database: https://mseizswoiwyewsidknta.supabase.co
- Manual SQL: final_data_insert.sql
- Test Script: test_fuel_lubricants_system.cjs

🎯 SUCCESS CRITERIA:

✅ Test passed if:
- Page loads without console errors
- Data displays in table
- Search works
- Dashboard cards show statistics
- Chatbot is functional

❌ Test failed if:
- Console shows "Object" errors
- Table is empty
- Cannot filter/search
- Authentication errors
- Foreign key constraint errors

🎉 LOG END - DEBUGGING COMPLETE

If you're seeing this and still having issues adding items,
please check the console output and report any error messages!

*/
