/**
 * Logistics Tracking Page Component
 * Comprehensive logistics management and tracking system
 * Integrates container tracking and vessel finder APIs
 */

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Card,
  Button,
  Row,
  Col,
  Tab,
  Tabs,
  Table,
  Badge,
  Form,
  InputGroup,
  Dropdown,
  Alert,
  Spinner,
  Modal,
  ProgressBar,
  OverlayTrigger,
  Tooltip
} from "react-bootstrap";

// MANDATORY: Core imports for ALL pages
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Import modals
import LogisticsShipmentModal from "./modals/01700-LogisticsShipmentModal.js";
import LogisticsVesselModal from "./modals/01700-LogisticsVesselModal.js";
import LogisticsContainerModal from "./modals/01700-LogisticsContainerModal.js";
import LogisticsAlertModal from "./modals/01700-LogisticsAlertModal.js";

// Import page-specific CSS
import "../css/01700-logistics-tracking.css";

// Import Supabase client
import { getSupabase } from "@common/js/auth/00175-supabase-client.js";

const LogisticsTrackingPage = () => {
  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Active tab state
  const [activeTab, setActiveTab] = useState("shipments");

  // Data states
  const [shipments, setShipments] = useState([]);
  const [vessels, setVessels] = useState([]);
  const [containers, setContainers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [ports, setPorts] = useState([]);

  // UI states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedItems, setSelectedItems] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [modalData, setModalData] = useState(null);

  // Dashboard stats
  const [dashboardStats, setDashboardStats] = useState({
    totalShipments: 0,
    activeShipments: 0,
    delayedShipments: 0,
    completedShipments: 0,
    totalVessels: 0,
    trackingContainers: 0,
    activeAlerts: 0,
    avgDeliveryTime: 0
  });

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("[LogisticsTracking] Component mounting - setting title and initializing settings");
    document.title = "Logistics Tracking & Management";
    
    // Set page name for Accordion system
    window.pageName = "01700-logistics-tracking";

    const initSettings = async () => {
      try {
        console.log("[LogisticsTracking] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[LogisticsTracking] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[LogisticsTracking] Settings manager initialized");
        try {
          await settingsManager.applySettings();
          console.log("[LogisticsTracking] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[LogisticsTracking] Could not apply settings, using defaults:",
            applyError
          );
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[LogisticsTracking] Error initializing settings:", {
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
      console.log("[LogisticsTracking] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Load data on component mount
  useEffect(() => {
    if (isSettingsInitialized) {
      loadData();
    }
  }, [isSettingsInitialized]);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Load data from Supabase
      await Promise.all([
        loadShipments(),
        loadVessels(),
        loadContainers(),
        loadAlerts(),
        loadPorts()
      ]);

      calculateDashboardStats();
    } catch (error) {
      console.error("Error loading data:", error);
      setError("Failed to load logistics data. Please try again.");
      // Load mock data for demonstration
      loadMockData();
    } finally {
      setIsLoading(false);
    }
  };

  const loadShipments = async () => {
    try {
      console.log("[LogisticsTracking] Loading shipments from database...");
      
      // Load shipments with container count
      const supabase = await getSupabase();
      const { data: shipmentsData, error: shipmentsError } = await supabase
        .from('logistics_shipments')
        .select(`
          *,
          shipment_containers(count)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (shipmentsError) {
        console.error("Error loading shipments:", shipmentsError);
        throw shipmentsError;
      }

      // Process the data to add container count
      const processedShipments = shipmentsData?.map(shipment => ({
        ...shipment,
        containers_count: shipment.shipment_containers?.length || 0
      })) || [];

      console.log("[LogisticsTracking] Loaded shipments:", processedShipments.length);
      setShipments(processedShipments);
    } catch (error) {
      console.error("Error in loadShipments:", error);
      // Fallback to mock data if database fails
      const mockShipments = [
        {
          id: "mock-1",
          shipment_number: "SH-2025-001",
          shipment_name: "Mining Equipment Shipment",
          shipment_type: "IMPORT",
          shipper_name: "Industrial Supplier Co.",
          consignee_name: "Mining Operations Ltd.",
          origin_port: "Shanghai",
          destination_port: "Durban",
          shipment_status: "IN_TRANSIT",
          priority_level: "HIGH",
          planned_departure_date: "2025-08-25",
          planned_arrival_date: "2025-09-15",
          total_value: 1250000,
          currency: "USD",
          created_at: "2025-08-20T08:00:00Z",
          containers_count: 12
        }
      ];
      setShipments(mockShipments);
    }
  };

  const loadVessels = async () => {
    try {
      console.log("[LogisticsTracking] Loading vessels from database...");
      
      const supabase = await getSupabase();
      const { data: vesselsData, error: vesselsError } = await supabase
        .from('vessels')
        .select('*')
        .eq('is_active', true)
        .order('updated_at', { ascending: false });

      if (vesselsError) {
        console.error("Error loading vessels:", vesselsError);
        throw vesselsError;
      }

      console.log("[LogisticsTracking] Loaded vessels:", vesselsData?.length || 0);
      setVessels(vesselsData || []);
    } catch (error) {
      console.error("Error in loadVessels:", error);
      // Fallback to mock data if database fails
      const mockVessels = [
        {
          id: "mock-1",
          imo: "9234567",
          mmsi: "123456789",
          vessel_name: "Atlantic Carrier",
          vessel_type: "Container Ship",
          flag_country: "Liberia",
          status: "Under way using engine",
          latitude: -25.7685,
          longitude: 28.3264,
          destination: "ZADUR",
          eta: "2025-09-10T14:00:00Z",
          last_position_update: "2025-08-30T10:00:00Z"
        }
      ];
      setVessels(mockVessels);
    }
  };

  const loadContainers = async () => {
    try {
      console.log("[LogisticsTracking] Loading containers from database...");
      
      const supabase = await getSupabase();
      const { data: containersData, error: containersError } = await supabase
        .from('containers')
        .select('*')
        .eq('is_active', true)
        .order('updated_at', { ascending: false });

      if (containersError) {
        console.error("Error loading containers:", containersError);
        throw containersError;
      }

      console.log("[LogisticsTracking] Loaded containers:", containersData?.length || 0);
      setContainers(containersData || []);
    } catch (error) {
      console.error("Error in loadContainers:", error);
      // Fallback to mock data if database fails
      const mockContainers = [
        {
          id: "mock-1",
          container_number: "TOLU1234567",
          container_type: "Dry Container",
          container_size: "40ft",
          current_status: "IN_TRANSIT",
          current_location: "At Sea",
          vessel_name: "Atlantic Carrier",
          port_of_loading: "Shanghai",
          port_of_discharge: "Durban",
          estimated_arrival: "2025-09-10T14:00:00Z",
          cargo_description: "Industrial Machinery",
          shipper_name: "Industrial Supplier Co."
        }
      ];
      setContainers(mockContainers);
    }
  };

  const loadAlerts = async () => {
    try {
      console.log("[LogisticsTracking] Loading alerts from database...");
      
      const supabase = await getSupabase();
      const { data: alertsData, error: alertsError } = await supabase
        .from('logistics_alerts')
        .select(`
          *,
          logistics_shipments!inner(shipment_number),
          containers(container_number),
          vessels(vessel_name)
        `)
        .order('alert_timestamp', { ascending: false });

      if (alertsError) {
        console.error("Error loading alerts:", alertsError);
        throw alertsError;
      }

      // Process the data to add reference numbers
      const processedAlerts = alertsData?.map(alert => ({
        ...alert,
        shipment_number: alert.logistics_shipments?.shipment_number,
        container_number: alert.containers?.container_number,
        vessel_name: alert.vessels?.vessel_name
      })) || [];

      console.log("[LogisticsTracking] Loaded alerts:", processedAlerts.length);
      setAlerts(processedAlerts);
    } catch (error) {
      console.error("Error in loadAlerts:", error);
      // Fallback to mock data if database fails
      const mockAlerts = [
        {
          id: "mock-1",
          alert_type: "DELAY",
          severity: "MEDIUM",
          alert_title: "Shipment Delay Expected",
          alert_description: "Weather conditions causing 2-day delay",
          alert_timestamp: "2025-08-30T08:00:00Z",
          status: "ACTIVE",
          shipment_number: "SH-2025-001"
        }
      ];
      setAlerts(mockAlerts);
    }
  };

  const loadPorts = async () => {
    try {
      console.log("[LogisticsTracking] Loading ports from database...");
      
      const supabase = await getSupabase();
      const { data: portsData, error: portsError } = await supabase
        .from('ports')
        .select('port_code, port_name, country_name')
        .eq('is_active', true)
        .order('port_name', { ascending: true });

      if (portsError) {
        console.error("Error loading ports:", portsError);
        throw portsError;
      }

      console.log("[LogisticsTracking] Loaded ports:", portsData?.length || 0);
      setPorts(portsData || []);
    } catch (error) {
      console.error("Error in loadPorts:", error);
      // Fallback to mock data if database fails
      const mockPorts = [
        { port_code: "ZADUR", port_name: "Durban", country_name: "South Africa" },
        { port_code: "ZARDB", port_name: "Richards Bay", country_name: "South Africa" },
        { port_code: "CNSHG", port_name: "Shanghai", country_name: "China" },
        { port_code: "NLRTM", port_name: "Rotterdam", country_name: "Netherlands" },
        { port_code: "SGSIN", port_name: "Singapore", country_name: "Singapore" }
      ];
      setPorts(mockPorts);
    }
  };

  const loadMockData = () => {
    console.log("Loading mock data for demonstration");
    // Mock data is already loaded in individual load functions
  };

  const calculateDashboardStats = () => {
    const stats = {
      totalShipments: shipments.length,
      activeShipments: shipments.filter(s => s.shipment_status === "IN_TRANSIT").length,
      delayedShipments: alerts.filter(a => a.alert_type === "DELAY" && a.status === "ACTIVE").length,
      completedShipments: shipments.filter(s => s.shipment_status === "DELIVERED").length,
      totalVessels: vessels.length,
      trackingContainers: containers.length,
      activeAlerts: alerts.filter(a => a.status === "ACTIVE").length,
      avgDeliveryTime: 18 // Mock average
    };
    setDashboardStats(stats);
  };

  // Filter functions
  const filteredShipments = useMemo(() => {
    return shipments.filter(shipment => {
      const matchesSearch = searchTerm === "" || 
        shipment.shipment_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shipment.shipment_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shipment.shipper_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shipment.consignee_name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = selectedStatus === "all" || shipment.shipment_status === selectedStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [shipments, searchTerm, selectedStatus]);

  const filteredVessels = useMemo(() => {
    return vessels.filter(vessel => {
      const matchesSearch = searchTerm === "" || 
        vessel.vessel_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vessel.imo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vessel.mmsi.toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchesSearch;
    });
  }, [vessels, searchTerm]);

  const filteredContainers = useMemo(() => {
    return containers.filter(container => {
      const matchesSearch = searchTerm === "" || 
        container.container_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        container.vessel_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        container.current_location.toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchesSearch;
    });
  }, [containers, searchTerm]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter(alert => {
      const matchesSearch = searchTerm === "" || 
        alert.alert_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.alert_description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = selectedStatus === "all" || alert.status === selectedStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [alerts, searchTerm, selectedStatus]);

  // Modal handlers
  const handleOpenModal = (type, data = null) => {
    setModalType(type);
    setModalData(data);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalType("");
    setModalData(null);
  };

  const handleSave = async (data) => {
    try {
      console.log("Saving data:", { type: modalType, data });
      
      const supabase = await getSupabase();
      let result;
      
      switch (modalType) {
        case 'shipment':
          if (data.id && data.id !== 'new') {
            // Update existing shipment
            result = await supabase
              .from('logistics_shipments')
              .update(data)
              .eq('id', data.id);
          } else {
            // Create new shipment
            delete data.id; // Remove any 'new' id
            result = await supabase
              .from('logistics_shipments')
              .insert([data]);
          }
          break;
          
        case 'vessel':
          if (data.id && data.id !== 'new') {
            // Update existing vessel
            result = await supabase
              .from('vessels')
              .update(data)
              .eq('id', data.id);
          } else {
            // Create new vessel
            delete data.id; // Remove any 'new' id
            result = await supabase
              .from('vessels')
              .insert([data]);
          }
          break;
          
        case 'container':
          if (data.id && data.id !== 'new') {
            // Update existing container
            result = await supabase
              .from('containers')
              .update(data)
              .eq('id', data.id);
          } else {
            // Create new container
            delete data.id; // Remove any 'new' id
            result = await supabase
              .from('containers')
              .insert([data]);
          }
          break;
          
        case 'alert':
          if (data.id && data.id !== 'new') {
            // Update existing alert
            result = await supabase
              .from('logistics_alerts')
              .update(data)
              .eq('id', data.id);
          } else {
            // Create new alert
            delete data.id; // Remove any 'new' id
            result = await supabase
              .from('logistics_alerts')
              .insert([data]);
          }
          break;
          
        default:
          throw new Error(`Unknown modal type: ${modalType}`);
      }
      
      if (result.error) {
        throw result.error;
      }
      
      // Refresh data after save
      await loadData();
      handleCloseModal();
      
      // Show success message
      setError("Data saved successfully!");
      setTimeout(() => setError(null), 3000);
    } catch (error) {
      console.error("Error saving data:", error);
      setError(`Failed to save ${modalType}. Please try again.`);
    }
  };

  // Status badge helper
  const getStatusBadge = (status) => {
    const statusConfig = {
      'PLANNING': { variant: 'secondary', text: 'Planning' },
      'BOOKED': { variant: 'info', text: 'Booked' },
      'IN_TRANSIT': { variant: 'primary', text: 'In Transit' },
      'DELIVERED': { variant: 'success', text: 'Delivered' },
      'CANCELLED': { variant: 'danger', text: 'Cancelled' },
      'ACTIVE': { variant: 'warning', text: 'Active' },
      'ACKNOWLEDGED': { variant: 'info', text: 'Acknowledged' },
      'RESOLVED': { variant: 'success', text: 'Resolved' }
    };

    const config = statusConfig[status] || { variant: 'secondary', text: status };
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  // Priority badge helper
  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      'LOW': { variant: 'secondary', text: 'Low' },
      'NORMAL': { variant: 'primary', text: 'Normal' },
      'HIGH': { variant: 'warning', text: 'High' },
      'URGENT': { variant: 'danger', text: 'Urgent' }
    };

    const config = priorityConfig[priority] || { variant: 'secondary', text: priority };
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  // Format currency helper
  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderDashboardCards = () => (
    <Row className="mb-4">
      <Col md={3}>
        <Card className="dashboard-card text-center">
          <Card.Body>
            <div className="dashboard-icon">
              <i className="bi bi-boxes text-primary"></i>
            </div>
            <h3 className="dashboard-number">{dashboardStats.totalShipments}</h3>
            <p className="dashboard-label">Total Shipments</p>
          </Card.Body>
        </Card>
      </Col>
      <Col md={3}>
        <Card className="dashboard-card text-center">
          <Card.Body>
            <div className="dashboard-icon">
              <i className="bi bi-arrow-right-circle text-success"></i>
            </div>
            <h3 className="dashboard-number">{dashboardStats.activeShipments}</h3>
            <p className="dashboard-label">Active Shipments</p>
          </Card.Body>
        </Card>
      </Col>
      <Col md={3}>
        <Card className="dashboard-card text-center">
          <Card.Body>
            <div className="dashboard-icon">
              <i className="bi bi-exclamation-triangle text-warning"></i>
            </div>
            <h3 className="dashboard-number">{dashboardStats.activeAlerts}</h3>
            <p className="dashboard-label">Active Alerts</p>
          </Card.Body>
        </Card>
      </Col>
      <Col md={3}>
        <Card className="dashboard-card text-center">
          <Card.Body>
            <div className="dashboard-icon">
              <i className="bi bi-clock text-info"></i>
            </div>
            <h3 className="dashboard-number">{dashboardStats.avgDeliveryTime}</h3>
            <p className="dashboard-label">Avg Delivery (Days)</p>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );

  const renderSearchAndFilters = () => (
    <Card className="mb-4">
      <Card.Body>
        <Row>
          <Col md={6}>
            <InputGroup>
              <Form.Control
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
            </InputGroup>
          </Col>
          <Col md={3}>
            <Form.Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              {activeTab === 'shipments' && (
                <>
                  <option value="PLANNING">Planning</option>
                  <option value="BOOKED">Booked</option>
                  <option value="IN_TRANSIT">In Transit</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </>
              )}
              {activeTab === 'alerts' && (
                <>
                  <option value="ACTIVE">Active</option>
                  <option value="ACKNOWLEDGED">Acknowledged</option>
                  <option value="RESOLVED">Resolved</option>
                </>
              )}
            </Form.Select>
          </Col>
          <Col md={3}>
            <Button
              variant="outline-primary"
              style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
              onClick={() => handleOpenModal(`${activeTab.slice(0, -1)}`, { id: 'new' })}
              className="w-100"
            >
              <i className="bi bi-plus-circle me-2"></i>
              Add {activeTab.slice(0, -1)}
            </Button>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  const renderShipmentsTable = () => (
    <Card>
      <Card.Header>
        <h5>Shipments ({filteredShipments.length})</h5>
      </Card.Header>
      <Card.Body>
        {isLoading ? (
          <div className="text-center py-4">
            <Spinner animation="border" />
            <div>Loading shipments...</div>
          </div>
        ) : (
          <Table responsive striped hover>
            <thead>
              <tr>
                <th>Shipment #</th>
                <th>Name</th>
                <th>Type</th>
                <th>Origin → Destination</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Value</th>
                <th>Departure</th>
                <th>Arrival</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredShipments.map((shipment) => (
                <tr key={shipment.id}>
                  <td>
                    <strong>{shipment.shipment_number}</strong>
                  </td>
                  <td>{shipment.shipment_name}</td>
                  <td>
                    <Badge bg="outline-secondary">{shipment.shipment_type}</Badge>
                  </td>
                  <td>
                    {shipment.origin_port} → {shipment.destination_port}
                  </td>
                  <td>{getStatusBadge(shipment.shipment_status)}</td>
                  <td>{getPriorityBadge(shipment.priority_level)}</td>
                  <td>{formatCurrency(shipment.total_value, shipment.currency)}</td>
                  <td>{formatDate(shipment.planned_departure_date)}</td>
                  <td>{formatDate(shipment.planned_arrival_date)}</td>
                  <td>
                    <Dropdown>
                      <Dropdown.Toggle 
                        variant="outline-secondary" 
                        size="sm"
                        style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
                      >
                        Actions
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => handleOpenModal('shipment', shipment)}>
                          <i className="bi bi-eye me-2"></i>View Details
                        </Dropdown.Item>
                        <Dropdown.Item onClick={() => handleOpenModal('shipment', shipment)}>
                          <i className="bi bi-pencil me-2"></i>Edit
                        </Dropdown.Item>
                        <Dropdown.Item onClick={() => handleOpenModal('tracking', shipment)}>
                          <i className="bi bi-geo-alt me-2"></i>Track
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card.Body>
    </Card>
  );

  const renderVesselsTable = () => (
    <Card>
      <Card.Header>
        <h5>Vessels ({filteredVessels.length})</h5>
      </Card.Header>
      <Card.Body>
        <Table responsive striped hover>
          <thead>
            <tr>
              <th>Vessel Name</th>
              <th>IMO</th>
              <th>Type</th>
              <th>Flag</th>
              <th>Status</th>
              <th>Position</th>
              <th>Destination</th>
              <th>ETA</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredVessels.map((vessel) => (
              <tr key={vessel.id}>
                <td><strong>{vessel.vessel_name}</strong></td>
                <td>{vessel.imo}</td>
                <td>{vessel.vessel_type}</td>
                <td>{vessel.flag_country}</td>
                <td>
                  <Badge bg="info" title={vessel.status}>
                    {vessel.status}
                  </Badge>
                </td>
                <td>
                  {vessel.latitude && vessel.longitude 
                    ? `${vessel.latitude.toFixed(4)}, ${vessel.longitude.toFixed(4)}`
                    : 'N/A'
                  }
                </td>
                <td>{vessel.destination}</td>
                <td>{formatDate(vessel.eta)}</td>
                <td>
                  <Dropdown>
                    <Dropdown.Toggle 
                      variant="outline-secondary" 
                      size="sm"
                      style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
                    >
                      Actions
                    </Dropdown.Toggle>
                    <Dropdown.Menu>
                      <Dropdown.Item onClick={() => handleOpenModal('vessel', vessel)}>
                        <i className="bi bi-eye me-2"></i>View Details
                      </Dropdown.Item>
                      <Dropdown.Item onClick={() => handleOpenModal('vessel', vessel)}>
                        <i className="bi bi-pencil me-2"></i>Edit
                      </Dropdown.Item>
                      <Dropdown.Item onClick={() => handleOpenModal('tracking', vessel)}>
                        <i className="bi bi-geo-alt me-2"></i>Track Position
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );

  const renderContainersTable = () => (
    <Card>
      <Card.Header>
        <h5>Containers ({filteredContainers.length})</h5>
      </Card.Header>
      <Card.Body>
        <Table responsive striped hover>
          <thead>
            <tr>
              <th>Container #</th>
              <th>Type</th>
              <th>Size</th>
              <th>Status</th>
              <th>Location</th>
              <th>Vessel</th>
              <th>Route</th>
              <th>ETA</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredContainers.map((container) => (
              <tr key={container.id}>
                <td><strong>{container.container_number}</strong></td>
                <td>{container.container_type}</td>
                <td>{container.container_size}</td>
                <td>
                  <Badge bg="primary">{container.current_status}</Badge>
                </td>
                <td>{container.current_location}</td>
                <td>{container.vessel_name}</td>
                <td>
                  {container.port_of_loading} → {container.port_of_discharge}
                </td>
                <td>{formatDate(container.estimated_arrival)}</td>
                <td>
                  <Dropdown>
                    <Dropdown.Toggle 
                      variant="outline-secondary" 
                      size="sm"
                      style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
                    >
                      Actions
                    </Dropdown.Toggle>
                    <Dropdown.Menu>
                      <Dropdown.Item onClick={() => handleOpenModal('container', container)}>
                        <i className="bi bi-eye me-2"></i>View Details
                      </Dropdown.Item>
                      <Dropdown.Item onClick={() => handleOpenModal('container', container)}>
                        <i className="bi bi-pencil me-2"></i>Edit
                      </Dropdown.Item>
                      <Dropdown.Item onClick={() => handleOpenModal('tracking', container)}>
                        <i className="bi bi-geo-alt me-2"></i>Track Container
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );

  const renderAlertsTable = () => (
    <Card>
      <Card.Header>
        <h5>Alerts ({filteredAlerts.length})</h5>
      </Card.Header>
      <Card.Body>
        <Table responsive striped hover>
          <thead>
            <tr>
              <th>Type</th>
              <th>Severity</th>
              <th>Title</th>
              <th>Description</th>
              <th>Status</th>
              <th>Date</th>
              <th>Reference</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAlerts.map((alert) => (
              <tr key={alert.id}>
                <td>
                  <Badge bg="outline-primary">{alert.alert_type}</Badge>
                </td>
                <td>
                  {alert.severity === 'HIGH' && <Badge bg="warning">{alert.severity}</Badge>}
                  {alert.severity === 'MEDIUM' && <Badge bg="info">{alert.severity}</Badge>}
                  {alert.severity === 'LOW' && <Badge bg="secondary">{alert.severity}</Badge>}
                  {alert.severity === 'CRITICAL' && <Badge bg="danger">{alert.severity}</Badge>}
                </td>
                <td><strong>{alert.alert_title}</strong></td>
                <td>{alert.alert_description}</td>
                <td>{getStatusBadge(alert.status)}</td>
                <td>{formatDate(alert.alert_timestamp)}</td>
                <td>
                  {alert.shipment_number && (
                    <Badge bg="outline-secondary">{alert.shipment_number}</Badge>
                  )}
                  {alert.container_number && (
                    <Badge bg="outline-secondary">{alert.container_number}</Badge>
                  )}
                </td>
                <td>
                  <Dropdown>
                    <Dropdown.Toggle 
                      variant="outline-secondary" 
                      size="sm"
                      style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
                    >
                      Actions
                    </Dropdown.Toggle>
                    <Dropdown.Menu>
                      <Dropdown.Item onClick={() => handleOpenModal('alert', alert)}>
                        <i className="bi bi-eye me-2"></i>View Details
                      </Dropdown.Item>
                      <Dropdown.Item onClick={() => handleOpenModal('alert', alert)}>
                        <i className="bi bi-check-circle me-2"></i>Acknowledge
                      </Dropdown.Item>
                      <Dropdown.Item onClick={() => handleOpenModal('alert', alert)}>
                        <i className="bi bi-x-circle me-2"></i>Resolve
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );

  const renderModalComponent = () => {
    if (!showModal) return null;

    const modalProps = {
      show: showModal,
      onHide: handleCloseModal,
      onSave: handleSave,
      data: modalData,
      ports: ports
    };

    switch (modalType) {
      case 'shipment':
        return <LogisticsShipmentModal {...modalProps} />;
      case 'vessel':
        return <LogisticsVesselModal {...modalProps} />;
      case 'container':
        return <LogisticsContainerModal {...modalProps} />;
      case 'alert':
        return <LogisticsAlertModal {...modalProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header">
        <Row className="mb-4">
          <Col>
            <div className="d-flex align-items-center">
              <i className="bi bi-truck text-primary me-3" style={{ fontSize: '2rem' }}></i>
              <div>
                <h1 className="mb-1">Logistics Tracking & Management</h1>
                <p className="text-muted mb-0">Comprehensive logistics management and tracking system</p>
              </div>
            </div>
          </Col>
        </Row>
      </div>

      {/* Dashboard Cards */}
      {renderDashboardCards()}

      {/* Search and Filters */}
      {renderSearchAndFilters()}

      {/* Error Alert */}
      {error && (
        <Alert 
          variant={error.includes('success') ? 'success' : 'danger'} 
          dismissible 
          onClose={() => setError(null)}
          className="mb-4"
        >
          {error}
        </Alert>
      )}

      {/* Main Content Tabs */}
      <Card className="main-content-card">
        <Card.Body>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-4"
          >
            <Tab eventKey="shipments" title="Shipments">
              {renderShipmentsTable()}
            </Tab>
            <Tab eventKey="vessels" title="Vessels">
              {renderVesselsTable()}
            </Tab>
            <Tab eventKey="containers" title="Containers">
              {renderContainersTable()}
            </Tab>
            <Tab eventKey="alerts" title="Alerts">
              {renderAlertsTable()}
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      {/* Modal Component */}
      {renderModalComponent()}
      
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
    </div>
  );
};

export default LogisticsTrackingPage;
