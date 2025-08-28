import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Card,
  Button,
  Row,
  Col,
  Tabs,
  Tab,
  Spinner,
  Alert,
  Table,
  Form,
  InputGroup,
  Badge,
  ProgressBar,
} from "react-bootstrap";

// MANDATORY: Core imports for ALL pages
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Page-specific imports
import "./css/01800-maintenance-management.css";
import "../../../common/css/pages/01800-operations/01800-pages-style.css";
import maintenanceService from "../../../services/maintenanceService.js";

const MaintenanceManagementPage = () => {
  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [activeTab, setActiveTab] = useState("assets");

  // Data states - Initialize as empty arrays to prevent filter errors
  const [assetsData, setAssetsData] = useState([]);
  const [workOrdersData, setWorkOrdersData] = useState([]);
  const [maintenanceSchedulesData, setMaintenanceSchedulesData] = useState([]);

  // UI states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Modal states
  const [showAssetModal, setShowAssetModal] = useState(false);
  const [showWorkOrderModal, setShowWorkOrderModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalMode, setModalMode] = useState("add"); // 'add', 'edit', 'view'
  const [searchTerms, setSearchTerms] = useState({
    assets: "",
    workOrders: "",
    maintenance: "",
  });

  // Sort states
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
    table: null,
  });

  // Dashboard stats state
  const [dashboardStats, setDashboardStats] = useState({
    totalAssets: 0,
    operational: 0,
    maintenance: 0,
    breakdown: 0,
    pendingWorkOrders: 0,
    overdueMaintenance: 0,
  });

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log(
      "[MaintenanceManagement] Component mounting - setting title and initializing settings"
    );
    document.title = "Maintenance Management";

    // Set page name for Accordion system
    window.pageName = "01800-maintenance-management";

    const initSettings = async () => {
      try {
        console.log("[MaintenanceManagement] Initializing settings manager...");
        if (!settingsManager) {
          console.warn(
            "[MaintenanceManagement] Settings manager is not available"
          );
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[MaintenanceManagement] Settings manager initialized");
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[MaintenanceManagement] Error initializing settings:", {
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
      console.log("[MaintenanceManagement] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Load data from API
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log("[MaintenanceManagement] Loading data from API...");

      try {
        // Try to load from API first
        const [
          assetsResponse,
          workOrdersResponse,
          schedulesResponse,
          statsResponse,
        ] = await Promise.all([
          maintenanceService.getAssets(),
          maintenanceService.getWorkOrders(),
          maintenanceService.getMaintenanceSchedules(),
          maintenanceService.getDashboardStats(),
        ]);

        console.log(
          "[MaintenanceManagement] Data loaded successfully from API:",
          {
            assets: assetsResponse.length,
            workOrders: workOrdersResponse.length,
            schedules: schedulesResponse.length,
            stats: statsResponse,
          }
        );

        setAssetsData(assetsResponse);
        setWorkOrdersData(workOrdersResponse);
        setMaintenanceSchedulesData(schedulesResponse);
        setDashboardStats(statsResponse);
      } catch (apiError) {
        console.warn(
          "[MaintenanceManagement] API not available, using mock data:",
          apiError.message
        );

        // Fallback to mock data when API is not available
        const mockAssets = [
          {
            id: 1,
            name: "Excavator CAT 320D",
            type: "Excavator",
            manufacturer: "Caterpillar",
            model: "320D",
            serialNumber: "CAT320D001",
            year: 2022,
            location: "Site A - Zone 1",
            status: "Operational",
            lastMaintenance: "2025-08-15",
            nextDue: "2025-09-15",
            description: "Primary excavation equipment",
          },
          {
            id: 2,
            name: "Bulldozer Komatsu D65",
            type: "Bulldozer",
            manufacturer: "Komatsu",
            model: "D65",
            serialNumber: "KOMD65002",
            year: 2021,
            location: "Site B - Zone 2",
            status: "Under Maintenance",
            lastMaintenance: "2025-08-10",
            nextDue: "2025-09-10",
            description: "Earthmoving operations",
          },
          {
            id: 3,
            name: "Crane Liebherr LTM 1120",
            type: "Crane",
            manufacturer: "Liebherr",
            model: "LTM 1120",
            serialNumber: "LIE1120003",
            year: 2023,
            location: "Site C - Yard",
            status: "Breakdown",
            lastMaintenance: "2025-07-20",
            nextDue: "2025-08-20",
            description: "Heavy lifting operations",
          },
          {
            id: 4,
            name: "Dump Truck Volvo A40F",
            type: "Dump Truck",
            manufacturer: "Volvo",
            model: "A40F",
            serialNumber: "VOLA40F004",
            year: 2022,
            location: "Site A - Yard",
            status: "Operational",
            lastMaintenance: "2025-08-12",
            nextDue: "2025-09-12",
            description: "Material transport",
          },
          {
            id: 5,
            name: "Concrete Mixer Schwing Stetter",
            type: "Concrete Mixer",
            manufacturer: "Schwing Stetter",
            model: "S40",
            serialNumber: "SCHS40005",
            year: 2024,
            location: "Site B - Concrete Plant",
            status: "Operational",
            lastMaintenance: "2025-08-18",
            nextDue: "2025-09-18",
            description: "Concrete mixing operations",
          },
          {
            id: 6,
            name: "Generator Cummins C2000",
            type: "Generator",
            manufacturer: "Cummins",
            model: "C2000",
            serialNumber: "CUMC2000006",
            year: 2023,
            location: "Site C - Power House",
            status: "Under Maintenance",
            lastMaintenance: "2025-08-05",
            nextDue: "2025-09-05",
            description: "Backup power supply",
          },
          {
            id: 7,
            name: "Compressor Atlas Copco GA250",
            type: "Compressor",
            manufacturer: "Atlas Copco",
            model: "GA250",
            serialNumber: "ATLGA250007",
            year: 2022,
            location: "Site A - Workshop",
            status: "Operational",
            lastMaintenance: "2025-08-14",
            nextDue: "2025-09-14",
            description: "Air compression for tools",
          },
          {
            id: 8,
            name: "Forklift Toyota 8FGCU25",
            type: "Forklift",
            manufacturer: "Toyota",
            model: "8FGCU25",
            serialNumber: "TOY8FG008",
            year: 2024,
            location: "Site B - Warehouse",
            status: "Breakdown",
            lastMaintenance: "2025-08-01",
            nextDue: "2025-09-01",
            description: "Material handling",
          },
        ];

        const mockWorkOrders = [
          {
            id: 1001,
            assetId: 3,
            assetName: "Crane Liebherr LTM 1120",
            type: "Emergency",
            priority: "Critical",
            status: "In Progress",
            assignedTo: "John Smith",
            dueDate: "2025-08-26",
            description: "Hydraulic system failure requiring immediate repair",
          },
          {
            id: 1002,
            assetId: 8,
            assetName: "Forklift Toyota 8FGCU25",
            type: "Corrective",
            priority: "High",
            status: "Assigned",
            assignedTo: "Mike Johnson",
            dueDate: "2025-08-28",
            description:
              "Forklift mast repair and hydraulic cylinder replacement",
          },
          {
            id: 1003,
            assetId: 2,
            assetName: "Bulldozer Komatsu D65",
            type: "Preventive",
            priority: "Medium",
            status: "Open",
            assignedTo: "",
            dueDate: "2025-08-30",
            description: "Scheduled 100-hour maintenance service",
          },
          {
            id: 1004,
            assetId: 6,
            assetName: "Generator Cummins C2000",
            type: "Preventive",
            priority: "Medium",
            status: "In Progress",
            assignedTo: "Sarah Wilson",
            dueDate: "2025-08-27",
            description: "Routine oil change and filter replacement",
          },
          {
            id: 1005,
            assetId: 1,
            assetName: "Excavator CAT 320D",
            type: "Inspection",
            priority: "Low",
            status: "Completed",
            assignedTo: "Tom Brown",
            dueDate: "2025-08-20",
            description: "Monthly safety inspection and documentation",
          },
          {
            id: 1006,
            assetId: 4,
            assetName: "Dump Truck Volvo A40F",
            type: "Corrective",
            priority: "High",
            status: "Assigned",
            assignedTo: "David Lee",
            dueDate: "2025-08-29",
            description: "Brake system inspection and pad replacement",
          },
        ];

        const mockSchedules = [
          {
            id: 2001,
            assetId: 1,
            assetName: "Excavator CAT 320D",
            maintenanceType: "Monthly",
            frequency: 30,
            lastCompleted: "2025-08-15",
            nextDue: "2025-09-15",
            status: "Active",
            assignedTo: "Tom Brown",
            description: "Monthly inspection and lubrication",
          },
          {
            id: 2002,
            assetId: 2,
            assetName: "Bulldozer Komatsu D65",
            maintenanceType: "Weekly",
            frequency: 7,
            lastCompleted: "2025-08-10",
            nextDue: "2025-08-17",
            status: "Overdue",
            assignedTo: "Mike Johnson",
            description: "Weekly inspection and cleaning",
          },
          {
            id: 2003,
            assetId: 3,
            assetName: "Crane Liebherr LTM 1120",
            maintenanceType: "Quarterly",
            frequency: 90,
            lastCompleted: "2025-07-20",
            nextDue: "2025-10-20",
            status: "Inactive",
            assignedTo: "John Smith",
            description: "Quarterly major service",
          },
          {
            id: 2004,
            assetId: 4,
            assetName: "Dump Truck Volvo A40F",
            maintenanceType: "Monthly",
            frequency: 30,
            lastCompleted: "2025-08-12",
            nextDue: "2025-09-12",
            status: "Active",
            assignedTo: "David Lee",
            description: "Monthly inspection and tire check",
          },
          {
            id: 2005,
            assetId: 5,
            assetName: "Concrete Mixer Schwing Stetter",
            maintenanceType: "Weekly",
            frequency: 7,
            lastCompleted: "2025-08-18",
            nextDue: "2025-08-25",
            status: "Active",
            assignedTo: "Sarah Wilson",
            description: "Weekly cleaning and blade inspection",
          },
          {
            id: 2006,
            assetId: 6,
            assetName: "Generator Cummins C2000",
            maintenanceType: "Monthly",
            frequency: 30,
            lastCompleted: "2025-08-05",
            nextDue: "2025-09-05",
            status: "Active",
            assignedTo: "Tom Brown",
            description: "Monthly oil change and filter replacement",
          },
          {
            id: 2007,
            assetId: 7,
            assetName: "Compressor Atlas Copco GA250",
            maintenanceType: "Weekly",
            frequency: 7,
            lastCompleted: "2025-08-14",
            nextDue: "2025-08-21",
            status: "Active",
            assignedTo: "Mike Johnson",
            description: "Weekly air filter check and oil level inspection",
          },
          {
            id: 2008,
            assetId: 8,
            assetName: "Forklift Toyota 8FGCU25",
            maintenanceType: "Monthly",
            frequency: 30,
            lastCompleted: "2025-08-01",
            nextDue: "2025-09-01",
            status: "Overdue",
            assignedTo: "David Lee",
            description: "Monthly safety inspection and hydraulic check",
          },
        ];

        const mockStats = {
          totalAssets: mockAssets.length,
          operational: mockAssets.filter((a) => a.status === "Operational")
            .length,
          maintenance: mockAssets.filter(
            (a) => a.status === "Under Maintenance"
          ).length,
          breakdown: mockAssets.filter((a) => a.status === "Breakdown").length,
          pendingWorkOrders: mockWorkOrders.filter(
            (wo) => wo.status !== "Completed" && wo.status !== "Cancelled"
          ).length,
          overdueMaintenance: mockSchedules.filter(
            (ms) => ms.status === "Overdue"
          ).length,
        };

        setAssetsData(mockAssets);
        setWorkOrdersData(mockWorkOrders);
        setMaintenanceSchedulesData(mockSchedules);
        setDashboardStats(mockStats);

        console.log("[MaintenanceManagement] Mock data loaded successfully");
      }
    } catch (err) {
      console.error("[MaintenanceManagement] Error loading data:", err);
      setError(`Failed to load maintenance data: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Action handlers
  const handleViewItem = (item, type) => {
    console.log(`[MaintenanceManagement] Viewing ${type}:`, item);
    setSelectedItem(item);
    setModalMode("view");
    if (type === "asset") setShowAssetModal(true);
    else if (type === "workOrder") setShowWorkOrderModal(true);
    else if (type === "schedule") setShowScheduleModal(true);
  };

  const handleEditItem = (item, type) => {
    console.log(`[MaintenanceManagement] Editing ${type}:`, item);
    setSelectedItem(item);
    setModalMode("edit");
    if (type === "asset") setShowAssetModal(true);
    else if (type === "workOrder") setShowWorkOrderModal(true);
    else if (type === "schedule") setShowScheduleModal(true);
  };

  const handleAddItem = (type) => {
    console.log(`[MaintenanceManagement] Adding new ${type}`);
    setSelectedItem(null);
    setModalMode("add");
    if (type === "asset") setShowAssetModal(true);
    else if (type === "workOrder") setShowWorkOrderModal(true);
    else if (type === "schedule") setShowScheduleModal(true);
  };

  const handleDeleteItem = async (item, type) => {
    if (
      !window.confirm(
        `Are you sure you want to delete this ${type}? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setActionLoading(true);
      console.log(`[MaintenanceManagement] Deleting ${type}:`, item);

      if (type === "asset") {
        await maintenanceService.deleteAsset(item.id);
      } else if (type === "workOrder") {
        await maintenanceService.deleteWorkOrder(item.id);
      } else if (type === "schedule") {
        await maintenanceService.deleteMaintenanceSchedule(item.id);
      }

      // Reload data after successful deletion
      await loadAllData();
      console.log(`[MaintenanceManagement] ${type} deleted successfully`);
    } catch (err) {
      console.error(`[MaintenanceManagement] Error deleting ${type}:`, err);
      setError(`Failed to delete ${type}: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveItem = async (formData, type) => {
    try {
      setActionLoading(true);
      console.log(`[MaintenanceManagement] Saving ${type}:`, formData);

      if (modalMode === "add") {
        if (type === "asset") {
          await maintenanceService.createAsset(formData);
        } else if (type === "workOrder") {
          await maintenanceService.createWorkOrder(formData);
        } else if (type === "schedule") {
          await maintenanceService.createMaintenanceSchedule(formData);
        }
      } else if (modalMode === "edit") {
        if (type === "asset") {
          await maintenanceService.updateAsset(selectedItem.id, formData);
        } else if (type === "workOrder") {
          await maintenanceService.updateWorkOrder(selectedItem.id, formData);
        } else if (type === "schedule") {
          await maintenanceService.updateMaintenanceSchedule(
            selectedItem.id,
            formData
          );
        }
      }

      // Close modal and reload data
      setShowAssetModal(false);
      setShowWorkOrderModal(false);
      setShowScheduleModal(false);
      setSelectedItem(null);
      await loadAllData();

      console.log(`[MaintenanceManagement] ${type} saved successfully`);
    } catch (err) {
      console.error(`[MaintenanceManagement] Error saving ${type}:`, err);
      setError(`Failed to save ${type}: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleGenerateReport = async (type) => {
    try {
      console.log(`[MaintenanceManagement] Generating ${type} report...`);
      // This could be enhanced with actual report generation
      alert(
        `${type} report generation feature will be implemented in the next phase.`
      );
    } catch (err) {
      console.error(`[MaintenanceManagement] Error generating report:`, err);
      setError(`Failed to generate report: ${err.message}`);
    }
  };

  // Search functionality
  const handleSearch = (table, term) => {
    setSearchTerms((prev) => ({ ...prev, [table]: term }));
  };

  // Filter data based on search terms - with safety checks
  const filteredData = useMemo(() => {
    const safeAssetsData = Array.isArray(assetsData) ? assetsData : [];
    const safeWorkOrdersData = Array.isArray(workOrdersData)
      ? workOrdersData
      : [];
    const safeMaintenanceSchedulesData = Array.isArray(maintenanceSchedulesData)
      ? maintenanceSchedulesData
      : [];

    return {
      assets: safeAssetsData.filter(
        (asset) =>
          asset.name.toLowerCase().includes(searchTerms.assets.toLowerCase()) ||
          asset.type.toLowerCase().includes(searchTerms.assets.toLowerCase()) ||
          asset.location
            .toLowerCase()
            .includes(searchTerms.assets.toLowerCase()) ||
          asset.status.toLowerCase().includes(searchTerms.assets.toLowerCase())
      ),
      workOrders: safeWorkOrdersData.filter(
        (workOrder) =>
          workOrder.id.toString().includes(searchTerms.workOrders) ||
          workOrder.assetName
            .toLowerCase()
            .includes(searchTerms.workOrders.toLowerCase()) ||
          (workOrder.assignedTo || "")
            .toLowerCase()
            .includes(searchTerms.workOrders.toLowerCase()) ||
          workOrder.status
            .toLowerCase()
            .includes(searchTerms.workOrders.toLowerCase())
      ),
      maintenance: safeMaintenanceSchedulesData.filter(
        (schedule) =>
          schedule.id.toString().includes(searchTerms.maintenance) ||
          schedule.assetName
            .toLowerCase()
            .includes(searchTerms.maintenance.toLowerCase()) ||
          schedule.maintenanceType
            .toLowerCase()
            .includes(searchTerms.maintenance.toLowerCase()) ||
          schedule.status
            .toLowerCase()
            .includes(searchTerms.maintenance.toLowerCase())
      ),
    };
  }, [assetsData, workOrdersData, maintenanceSchedulesData, searchTerms]);

  // Sort functionality
  const handleSort = (key, table) => {
    let direction = "asc";
    if (
      sortConfig.key === key &&
      sortConfig.table === table &&
      sortConfig.direction === "asc"
    ) {
      direction = "desc";
    }
    setSortConfig({ key, direction, table });
  };

  // Get sorted data
  const getSortedData = (data, table) => {
    if (sortConfig.table !== table || !sortConfig.key) {
      return data;
    }

    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue < bValue) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  };

  // Status badge helper
  const getStatusBadge = (status, type = "asset") => {
    const variants = {
      Operational: "success",
      "Under Maintenance": "warning",
      Breakdown: "danger",
      Active: "success",
      Inactive: "secondary",
      Overdue: "danger",
      Open: "primary",
      Assigned: "info",
      "In Progress": "warning",
      Completed: "success",
      Cancelled: "secondary",
      Critical: "danger",
      High: "warning",
      Medium: "info",
      Low: "success",
    };

    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  // Priority badge helper
  const getPriorityBadge = (priority) => {
    return getStatusBadge(priority, "priority");
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="text-center py-5">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Maintenance Management System...</div>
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
            className="icon"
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
      </div>
    );
  }

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  return (
    <div
      className="maintenance-management-page page-background"
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: "2rem",
      }}
    >
      {/* Main Content */}
      <div
        className="content-wrapper"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "center",
          width: "100%",
          flex: 1,
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "0 2rem",
        }}
      >
        {/* Page Title */}
        <h3 className="mb-4">Equipment & Plant Maintenance Management</h3>

        {/* Error Alert */}
        {error && (
          <Alert
            variant="danger"
            dismissible
            onClose={() => setError(null)}
            className="w-100 mb-4"
          >
            <Alert.Heading>Error</Alert.Heading>
            <p>{error}</p>
          </Alert>
        )}

        {/* Action Loading Indicator */}
        {actionLoading && (
          <Alert variant="info" className="w-100 mb-4">
            <div className="d-flex align-items-center">
              <Spinner animation="border" size="sm" className="me-2" />
              Processing request...
            </div>
          </Alert>
        )}

        {/* Dashboard Cards */}
        <Row className="mb-4 w-100">
          <Col md={2}>
            <Card className="dashboard-card text-center">
              <Card.Body>
                <div className="dashboard-value">
                  {dashboardStats.totalAssets}
                </div>
                <div className="dashboard-label">Total Assets</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2}>
            <Card className="dashboard-card text-center">
              <Card.Body>
                <div className="dashboard-value text-success">
                  {dashboardStats.operational}
                </div>
                <div className="dashboard-label">Operational</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2}>
            <Card className="dashboard-card text-center">
              <Card.Body>
                <div className="dashboard-value text-warning">
                  {dashboardStats.maintenance}
                </div>
                <div className="dashboard-label">Under Maintenance</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2}>
            <Card className="dashboard-card text-center">
              <Card.Body>
                <div className="dashboard-value text-danger">
                  {dashboardStats.breakdown}
                </div>
                <div className="dashboard-label">Breakdown</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2}>
            <Card className="dashboard-card text-center">
              <Card.Body>
                <div className="dashboard-value text-info">
                  {dashboardStats.pendingWorkOrders}
                </div>
                <div className="dashboard-label">Pending Work Orders</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2}>
            <Card className="dashboard-card text-center">
              <Card.Body>
                <div className="dashboard-value text-danger">
                  {dashboardStats.overdueMaintenance}
                </div>
                <div className="dashboard-label">Overdue Maintenance</div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Main Content Card */}
        <Card className="maintenance-card w-100">
          <Card.Body className="p-0">
            <Tabs
              activeKey={activeTab}
              onSelect={setActiveTab}
              className="maintenance-tabs"
            >
              {/* Assets Tab */}
              <Tab eventKey="assets" title="Asset Management">
                <div className="tab-content-wrapper">
                  <div className="controls-section p-3">
                    <Row className="align-items-center mb-3">
                      <Col md={6}>
                        <InputGroup>
                          <InputGroup.Text>🔍</InputGroup.Text>
                          <Form.Control
                            placeholder="Search assets by name, type, location, or status..."
                            value={searchTerms.assets}
                            onChange={(e) =>
                              handleSearch("assets", e.target.value)
                            }
                          />
                        </InputGroup>
                      </Col>
                      <Col md={6} className="text-end">
                        <Button
                          className="maintenance-btn maintenance-btn-primary me-2"
                          onClick={() => handleAddItem("asset")}
                          disabled={actionLoading}
                        >
                          Add Asset
                        </Button>
                        <Button
                          className="maintenance-btn maintenance-btn-secondary"
                          onClick={() => handleGenerateReport("assets")}
                          disabled={actionLoading}
                        >
                          Generate Report
                        </Button>
                      </Col>
                    </Row>
                  </div>

                  <Table striped hover responsive className="maintenance-table">
                    <thead>
                      <tr>
                        <th>
                          <Form.Check type="checkbox" />
                        </th>
                        <th
                          onClick={() => handleSort("id", "assets")}
                          className="sortable-header"
                        >
                          Asset ID{" "}
                          {sortConfig.key === "id" &&
                            sortConfig.table === "assets" &&
                            (sortConfig.direction === "asc" ? "↑" : "↓")}
                        </th>
                        <th
                          onClick={() => handleSort("name", "assets")}
                          className="sortable-header"
                        >
                          Equipment Name{" "}
                          {sortConfig.key === "name" &&
                            sortConfig.table === "assets" &&
                            (sortConfig.direction === "asc" ? "↑" : "↓")}
                        </th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Location</th>
                        <th>Last Maintenance</th>
                        <th>Next Due</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getSortedData(filteredData.assets, "assets").map(
                        (asset) => (
                          <tr key={asset.id}>
                            <td>
                              <Form.Check type="checkbox" />
                            </td>
                            <td>EQ-{asset.id.toString().padStart(3, "0")}</td>
                            <td>{asset.name}</td>
                            <td>{asset.type}</td>
                            <td>{getStatusBadge(asset.status)}</td>
                            <td>{asset.location}</td>
                            <td>{asset.lastMaintenance || "N/A"}</td>
                            <td>{asset.nextDue || "N/A"}</td>
                            <td>
                              <Button
                                size="sm"
                                className="maintenance-btn maintenance-btn-secondary me-1"
                                onClick={() => handleViewItem(asset, "asset")}
                                disabled={actionLoading}
                              >
                                View
                              </Button>
                              <Button
                                size="sm"
                                className="maintenance-btn maintenance-btn-warning me-1"
                                onClick={() => handleEditItem(asset, "asset")}
                                disabled={actionLoading}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                className="maintenance-btn maintenance-btn-danger"
                                onClick={() => handleDeleteItem(asset, "asset")}
                                disabled={actionLoading}
                              >
                                Delete
                              </Button>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </Table>
                </div>
              </Tab>

              {/* Work Orders Tab */}
              <Tab eventKey="workorders" title="Work Orders">
                <div className="tab-content-wrapper">
                  <div className="controls-section p-3">
                    <Row className="align-items-center mb-3">
                      <Col md={6}>
                        <InputGroup>
                          <InputGroup.Text>🔍</InputGroup.Text>
                          <Form.Control
                            placeholder="Search work orders by ID, asset, or technician..."
                            value={searchTerms.workOrders}
                            onChange={(e) =>
                              handleSearch("workOrders", e.target.value)
                            }
                          />
                        </InputGroup>
                      </Col>
                      <Col md={6} className="text-end">
                        <Button
                          className="maintenance-btn maintenance-btn-primary me-2"
                          onClick={() => handleAddItem("workOrder")}
                          disabled={actionLoading}
                        >
                          Create Work Order
                        </Button>
                        <Button
                          className="maintenance-btn maintenance-btn-secondary"
                          onClick={() => handleGenerateReport("workOrders")}
                          disabled={actionLoading}
                        >
                          Generate Report
                        </Button>
                      </Col>
                    </Row>
                  </div>

                  <Table striped hover responsive className="maintenance-table">
                    <thead>
                      <tr>
                        <th>
                          <Form.Check type="checkbox" />
                        </th>
                        <th
                          onClick={() => handleSort("id", "workOrders")}
                          className="sortable-header"
                        >
                          Work Order ID{" "}
                          {sortConfig.key === "id" &&
                            sortConfig.table === "workOrders" &&
                            (sortConfig.direction === "asc" ? "↑" : "↓")}
                        </th>
                        <th>Asset</th>
                        <th>Type</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Assigned To</th>
                        <th>Due Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getSortedData(filteredData.workOrders, "workOrders").map(
                        (workOrder) => (
                          <tr key={workOrder.id}>
                            <td>
                              <Form.Check type="checkbox" />
                            </td>
                            <td>WO-{workOrder.id}</td>
                            <td>{workOrder.assetName}</td>
                            <td>{workOrder.type}</td>
                            <td>{getPriorityBadge(workOrder.priority)}</td>
                            <td>{getStatusBadge(workOrder.status)}</td>
                            <td>{workOrder.assignedTo || "Unassigned"}</td>
                            <td>{workOrder.dueDate || "N/A"}</td>
                            <td>
                              <Button
                                size="sm"
                                className="maintenance-btn maintenance-btn-secondary me-1"
                                onClick={() =>
                                  handleViewItem(workOrder, "workOrder")
                                }
                                disabled={actionLoading}
                              >
                                View
                              </Button>
                              <Button
                                size="sm"
                                className="maintenance-btn maintenance-btn-warning me-1"
                                onClick={() =>
                                  handleEditItem(workOrder, "workOrder")
                                }
                                disabled={actionLoading}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                className="maintenance-btn maintenance-btn-danger"
                                onClick={() =>
                                  handleDeleteItem(workOrder, "workOrder")
                                }
                                disabled={actionLoading}
                              >
                                Delete
                              </Button>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </Table>
                </div>
              </Tab>

              {/* Maintenance Schedules Tab */}
              <Tab eventKey="maintenance" title="Preventive Maintenance">
                <div className="tab-content-wrapper">
                  <div className="controls-section p-3">
                    <Row className="align-items-center mb-3">
                      <Col md={6}>
                        <InputGroup>
                          <InputGroup.Text>🔍</InputGroup.Text>
                          <Form.Control
                            placeholder="Search maintenance schedules..."
                            value={searchTerms.maintenance}
                            onChange={(e) =>
                              handleSearch("maintenance", e.target.value)
                            }
                          />
                        </InputGroup>
                      </Col>
                      <Col md={6} className="text-end">
                        <Button
                          className="maintenance-btn maintenance-btn-primary me-2"
                          onClick={() => handleAddItem("schedule")}
                          disabled={actionLoading}
                        >
                          Schedule Maintenance
                        </Button>
                        <Button
                          className="maintenance-btn maintenance-btn-secondary"
                          onClick={() => handleGenerateReport("maintenance")}
                          disabled={actionLoading}
                        >
                          Generate Report
                        </Button>
                      </Col>
                    </Row>
                  </div>

                  <Table striped hover responsive className="maintenance-table">
                    <thead>
                      <tr>
                        <th>
                          <Form.Check type="checkbox" />
                        </th>
                        <th
                          onClick={() => handleSort("id", "maintenance")}
                          className="sortable-header"
                        >
                          Schedule ID{" "}
                          {sortConfig.key === "id" &&
                            sortConfig.table === "maintenance" &&
                            (sortConfig.direction === "asc" ? "↑" : "↓")}
                        </th>
                        <th>Asset</th>
                        <th>Maintenance Type</th>
                        <th>Frequency</th>
                        <th>Last Completed</th>
                        <th>Next Due</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getSortedData(
                        filteredData.maintenance,
                        "maintenance"
                      ).map((schedule) => (
                        <tr key={schedule.id}>
                          <td>
                            <Form.Check type="checkbox" />
                          </td>
                          <td>MS-{schedule.id}</td>
                          <td>{schedule.assetName}</td>
                          <td>{schedule.maintenanceType}</td>
                          <td>
                            {schedule.frequency
                              ? `${schedule.frequency} days`
                              : "N/A"}
                          </td>
                          <td>{schedule.lastCompleted || "N/A"}</td>
                          <td>{schedule.nextDue || "N/A"}</td>
                          <td>{getStatusBadge(schedule.status)}</td>
                          <td>
                            <Button
                              size="sm"
                              className="maintenance-btn maintenance-btn-secondary me-1"
                              onClick={() =>
                                handleViewItem(schedule, "schedule")
                              }
                              disabled={actionLoading}
                            >
                              View
                            </Button>
                            <Button
                              size="sm"
                              className="maintenance-btn maintenance-btn-warning me-1"
                              onClick={() =>
                                handleEditItem(schedule, "schedule")
                              }
                              disabled={actionLoading}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              className="maintenance-btn maintenance-btn-danger"
                              onClick={() =>
                                handleDeleteItem(schedule, "schedule")
                              }
                              disabled={actionLoading}
                            >
                              Delete
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Tab>
            </Tabs>
          </Card.Body>
        </Card>
      </div>

      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <>
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        </>
      ) : (
        <p>Loading Accordion...</p>
      )}

      {/* Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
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
    </div>
  );
};

export default MaintenanceManagementPage;
