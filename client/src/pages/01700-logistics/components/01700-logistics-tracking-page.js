/**
 * Logistics Tracking Page Component
 * Comprehensive logistics management and tracking system
 * INTEGRATED WITH BOOTSTRAP & PURE CSS/HTML HYBRID ARCHITECTURE
 * Follows 02400 Safety Module patterns for enterprise-level performance
 */

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Card,
  Row,
  Col,
  Tab,
  Tabs,
  Form,
  InputGroup,
  Alert,
  Spinner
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

// HYBRID ARCHITECTURE STYLES - Following Bootstrap integration guide
const logisticsStyles = {
  // Safe Bootstrap container layout
  container: {
    className: 'container-fluid vh-100 d-flex flex-column',
    style: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      backgroundColor: '#f8f9fa',
      overflow: 'hidden'
    }
  },

  // Scrollable content areas with layout robustness
  contentArea: {
    className: 'flex-grow-1 overflow-auto',
    style: {
      padding: '16px',
      minHeight: 0
    }
  },

  // Header with responsive icons
  pageHeader: {
    className: 'mb-4',
    style: {}
  },

  headerIcon: {
    style: {
      fontSize: '24px',
      marginRight: '12px',
      color: '#007bff'
    }
  },

  headerTitle: {
    style: {
      fontSize: '1.8rem',
      fontWeight: '600',
      marginBottom: '4px',
      color: '#343a40'
    }
  },

  headerSubtitle: {
    style: {
      color: '#6c757d',
      fontSize: '0.9rem'
    }
  },

  // Statistics cards with Bootstrap + pure CSS styling
  statsGrid: {
    className: 'row g-3 mb-4',
    style: {}
  },

  statsCol: {
    className: 'col-12 col-md-6 col-lg-3',
    style: {}
  },

  statsCard: {
    className: 'card h-100 shadow-sm',
    style: {
      border: 'none',
      borderRadius: '8px'
    }
  },

  statsCardBody: {
    className: 'card-body text-center',
    style: {}
  },

  statsIcon: {
    style: {
      fontSize: '24px',
      marginBottom: '8px',
      color: '#007bff'
    }
  },

  statsNumber: {
    style: {
      fontSize: '2rem',
      fontWeight: '700',
      color: '#007bff',
      marginBottom: '4px'
    }
  },

  statsLabel: {
    style: {
      fontSize: '0.85rem',
      color: '#6c757d',
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    }
  },

  // Search and filters with safe Bootstrap layout
  searchFilterCard: {
    className: 'card mb-4',
    style: {
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }
  },

  searchFilterCardBody: {
    className: 'card-body',
    style: {}
  },

  searchFilterGrid: {
    className: 'row g-3',
    style: {}
  },

  searchCol: {
    className: 'col-12 col-md-6',
    style: {}
  },

  filterCol: {
    className: 'col-12 col-sm-6 col-md-3',
    style: {}
  },

  actionCol: {
    className: 'col-12 col-sm-6 col-md-3',
    style: {}
  },

  // Pure CSS action buttons with mandatory icons
  actionButton: {
    style: {
      padding: '6px 12px',
      borderRadius: '6px',
      border: '1px solid #ddd',
      backgroundColor: '#007bff',
      color: 'white',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '500',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      transition: 'all 0.2s ease',
      textDecoration: 'none',
      height: '32px',
      whiteSpace: 'nowrap'
    }
  },

  actionButtonHover: {
    style: {
      backgroundColor: '#0056b3',
      transform: 'translateY(-1px)',
      boxShadow: '0 2px 4px rgba(0,123,255,0.2)'
    }
  },

  buttonIcon: {
    style: {
      fontSize: '14px'
    }
  },

  // Table styling with hybrid approach
  tableCard: {
    className: 'card',
    style: {
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    }
  },

  tableCardHeader: {
    className: 'card-header',
    style: {
      backgroundColor: '#f8f9fa',
      borderBottom: '1px solid #dee2e6',
      padding: '12px 16px'
    }
  },

  tableCardHeaderTitle: {
    style: {
      fontSize: '1.1rem',
      fontWeight: '600',
      color: '#495057',
      margin: 0
    }
  },

  tableCardBody: {
    className: 'card-body',
    style: {
      padding: 0
    }
  },

  table: {
    className: 'table table-hover mb-0',
    style: {
      margin: 0
    }
  },

  tableTh: {
    style: {
      backgroundColor: '#f8f9fa',
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#495057',
      padding: '12px 16px',
      borderBottom: '2px solid #dee2e6',
      whiteSpace: 'nowrap'
    }
  },

  tableTd: {
    style: {
      padding: '12px 16px',
      fontSize: '0.875rem',
      color: '#495057'
    }
  },

  // Actions column with improved layout
  actionsCell: {
    className: 'd-flex align-items-center gap-1',
    style: {
      padding: '8px 16px',
      minWidth: '120px',
      justifyContent: 'flex-start'
    }
  },

  actionsContainer: {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      flexWrap: 'wrap',
      gap: '4px'
    }
  },

  // Primary action button (view/edit)
  primaryActionBtn: {
    style: {
      padding: '4px 8px',
      borderRadius: '4px',
      border: '1px solid #007bff',
      backgroundColor: '#007bff',
      color: 'white',
      cursor: 'pointer',
      fontSize: '11px',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      textDecoration: 'none',
      height: '24px',
      whiteSpace: 'nowrap',
      transition: 'all 0.2s ease'
    }
  },

  // Secondary action button (tracking)
  secondaryActionBtn: {
    style: {
      padding: '4px 8px',
      borderRadius: '4px',
      border: '1px solid #6c757d',
      backgroundColor: 'transparent',
      color: '#6c757d',
      cursor: 'pointer',
      fontSize: '11px',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      textDecoration: 'none',
      height: '24px',
      whiteSpace: 'nowrap',
      transition: 'all 0.2s ease'
    }
  },

  // Badge styling (hybrid with Bootstrap safe classes)
  statusBadge: {
    style: {
      padding: '2px 8px',
      borderRadius: '12px',
      fontSize: '10px',
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    }
  },

  priorityBadge: {
    style: {
      padding: '2px 8px',
      borderRadius: '12px',
      fontSize: '10px',
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    }
  },

  typeBadge: {
    style: {
      padding: '2px 8px',
      borderRadius: '12px',
      fontSize: '10px',
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      backgroundColor: '#e9ecef',
      color: '#495057'
    }
  },

  // Tab styling for main content
  tabContent: {
    className: 'card',
    style: {
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    }
  },

  tabContentBody: {
    className: 'card-body',
    style: {
      padding: '20px'
    }
  },

  // Loading states
  loadingContainer: {
    style: {
      textAlign: 'center',
      padding: '40px 20px',
      color: '#6c757d'
    }
  },

  loadingText: {
    style: {
      marginTop: '10px',
      fontSize: '0.9rem'
    }
  },

  // Error handling
  errorAlert: {
    className: 'alert mb-4',
    variant: 'danger',
    dismissible: true,
    style: {
      borderRadius: '6px'
    }
  },

  successAlert: {
    className: 'alert mb-4',
    variant: 'success',
    dismissible: true,
    style: {
      borderRadius: '6px'
    }
  },

  // Theme colors following guide's palette
  theme: {
    primary: '#007bff',
    secondary: '#6c757d',
    success: '#28a745',
    warning: '#ffc107',
    danger: '#dc3545',
    light: '#f8f9fa',
    dark: '#343a40',
    info: '#17a2b8'
  },

  shadow: {
    card: '0 1px 3px rgba(0,0,0,0.1)',
    hover: '0 2px 8px rgba(0,0,0,0.15)'
  }
};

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
    avgDeliveryTime: 18 // Mock average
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
      'PLANNING': { bg: 'secondary', text: 'Planning' },
      'BOOKED': { bg: 'info', text: 'Booked' },
      'IN_TRANSIT': { bg: 'primary', text: 'In Transit' },
      'DELIVERED': { bg: 'success', text: 'Delivered' },
      'CANCELLED': { bg: 'danger', text: 'Cancelled' },
      'ACTIVE': { bg: 'warning', text: 'Active' },
      'ACKNOWLEDGED': { bg: 'info', text: 'Acknowledged' },
      'RESOLVED': { bg: 'success', text: 'Resolved' }
    };

    const config = statusConfig[status] || { bg: 'secondary', text: status };
    return (
      <span
        className={`badge bg-${config.bg}`}
        style={{
          ...logisticsStyles.statusBadge.style,
          fontSize: '0.75rem',
          fontWeight: '500'
        }}
      >
        {config.text}
      </span>
    );
  };

  // Priority badge helper
  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      'LOW': { bg: 'secondary', text: 'Low' },
      'NORMAL': { bg: 'primary', text: 'Normal' },
      'HIGH': { bg: 'warning', text: 'High' },
      'URGENT': { bg: 'danger', text: 'Urgent' }
    };

    const config = priorityConfig[priority] || { bg: 'secondary', text: priority };
    return (
      <span
        className={`badge bg-${config.bg}`}
        style={{
          ...logisticsStyles.priorityBadge.style,
          fontSize: '0.75rem',
          fontWeight: '500'
        }}
      >
        {config.text}
      </span>
    );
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
    <div {...logisticsStyles.statsGrid}>
      <div {...logisticsStyles.statsCol}>
        <div {...logisticsStyles.statsCard}>
          <div {...logisticsStyles.statsCardBody}>
            <div style={{...logisticsStyles.statsIcon.style, color: logisticsStyles.theme.primary}}>
              <i className="bi bi-boxes"></i>
            </div>
            <div style={logisticsStyles.statsNumber}>
              {dashboardStats.totalShipments}
            </div>
            <div style={logisticsStyles.statsLabel}>
              Total Shipments
            </div>
          </div>
        </div>
      </div>
      <div {...logisticsStyles.statsCol}>
        <div {...logisticsStyles.statsCard}>
          <div {...logisticsStyles.statsCardBody}>
            <div style={{...logisticsStyles.statsIcon.style, color: logisticsStyles.theme.success}}>
              <i className="bi bi-arrow-right-circle"></i>
            </div>
            <div style={logisticsStyles.statsNumber}>
              {dashboardStats.activeShipments}
            </div>
            <div style={logisticsStyles.statsLabel}>
              Active Shipments
            </div>
          </div>
        </div>
      </div>
      <div {...logisticsStyles.statsCol}>
        <div {...logisticsStyles.statsCard}>
          <div {...logisticsStyles.statsCardBody}>
            <div style={{...logisticsStyles.statsIcon.style, color: logisticsStyles.theme.warning}}>
              <i className="bi bi-exclamation-triangle"></i>
            </div>
            <div style={logisticsStyles.statsNumber}>
              {dashboardStats.activeAlerts}
            </div>
            <div style={logisticsStyles.statsLabel}>
              Active Alerts
            </div>
          </div>
        </div>
      </div>
      <div {...logisticsStyles.statsCol}>
        <div {...logisticsStyles.statsCard}>
          <div {...logisticsStyles.statsCardBody}>
            <div style={{...logisticsStyles.statsIcon.style, color: logisticsStyles.theme.info}}>
              <i className="bi bi-clock"></i>
            </div>
            <div style={logisticsStyles.statsNumber}>
              {dashboardStats.avgDeliveryTime}
            </div>
            <div style={logisticsStyles.statsLabel}>
              Avg Delivery (Days)
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSearchAndFilters = () => (
    <div {...logisticsStyles.searchFilterCard}>
      <div {...logisticsStyles.searchFilterCardBody}>
        <div {...logisticsStyles.searchFilterGrid}>
          <div {...logisticsStyles.searchCol}>
            <div {...logisticsStyles.searchInputGroup}>
              <input
                type="text"
                className="form-control"
                placeholder={`Search ${activeTab}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  padding: '8px 40px 8px 16px',
                  border: '1px solid #ced4da',
                  borderRadius: '4px',
                  fontSize: '0.9rem'
                }}
              />
              <span style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#6c757d',
                pointerEvents: 'none'
              }}>
                <i className="bi bi-search"></i>
              </span>
            </div>
          </div>
          <div {...logisticsStyles.filterCol}>
            <Form.Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="form-select"
              style={{
                padding: '8px 12px',
                border: '1px solid #ced4da',
                borderRadius: '4px',
                fontSize: '0.9rem',
                height: '38px'
              }}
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
          </div>
          <div {...logisticsStyles.actionCol}>
            <button
              {...logisticsStyles.actionButton}
              onClick={() => handleOpenModal(`${activeTab.slice(0, -1)}`, { id: 'new' })}
              className="w-100"
              aria-label={`Add new ${activeTab.slice(0, -1)}`}
            >
              <i style={logisticsStyles.buttonIcon.style} className="bi bi-plus-circle"></i>
              Add {activeTab.slice(0, -1)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderShipmentsTable = () => (
    <div {...logisticsStyles.tableCard}>
      <div {...logisticsStyles.tableCardHeader}>
        <h5 {...logisticsStyles.tableCardHeaderTitle}>
          Shipments ({filteredShipments.length})
        </h5>
      </div>
      <div {...logisticsStyles.tableCardBody}>
        {isLoading ? (
          <div {...logisticsStyles.loadingContainer}>
            <Spinner animation="border" />
            <div {...logisticsStyles.loadingText}>Loading shipments...</div>
          </div>
        ) : (
          <table {...logisticsStyles.table}>
            <thead>
              <tr>
                <th {...logisticsStyles.tableTh}>Shipment #</th>
                <th {...logisticsStyles.tableTh}>Name</th>
                <th {...logisticsStyles.tableTh}>Type</th>
                <th {...logisticsStyles.tableTh}>Origin → Destination</th>
                <th {...logisticsStyles.tableTh}>Status</th>
                <th {...logisticsStyles.tableTh}>Priority</th>
                <th {...logisticsStyles.tableTh}>Value</th>
                <th {...logisticsStyles.tableTh}>Departure</th>
                <th {...logisticsStyles.tableTh}>Arrival</th>
                <th {...logisticsStyles.tableTh}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredShipments.map((shipment) => (
                <tr key={shipment.id}>
                  <td {...logisticsStyles.tableTd}>
                    <strong>{shipment.shipment_number}</strong>
                  </td>
                  <td {...logisticsStyles.tableTd}>{shipment.shipment_name}</td>
                  <td {...logisticsStyles.tableTd}>
                    <span {...logisticsStyles.typeBadge}>
                      {shipment.shipment_type}
                    </span>
                  </td>
                  <td {...logisticsStyles.tableTd}>
                    {shipment.origin_port} → {shipment.destination_port}
                  </td>
                  <td {...logisticsStyles.tableTd}>
                    {getStatusBadge(shipment.shipment_status)}
                  </td>
                  <td {...logisticsStyles.tableTd}>
                    {getPriorityBadge(shipment.priority_level)}
                  </td>
                  <td {...logisticsStyles.tableTd}>
                    {formatCurrency(shipment.total_value, shipment.currency)}
                  </td>
                  <td {...logisticsStyles.tableTd}>
                    {formatDate(shipment.planned_departure_date)}
                  </td>
                  <td {...logisticsStyles.tableTd}>
                    {formatDate(shipment.planned_arrival_date)}
                  </td>
                  <td {...logisticsStyles.tableTd}>
                    <div {...logisticsStyles.actionsCell}>
                      <div {...logisticsStyles.actionsContainer}>
                        <button
                          {...logisticsStyles.primaryActionBtn}
                          onClick={() => handleOpenModal('shipment', shipment)}
                          aria-label={`View details for shipment ${shipment.shipment_number}`}
                        >
                          <i {...logisticsStyles.buttonIcon} className="bi bi-eye"></i>
                          View
                        </button>
                        <button
                          {...logisticsStyles.secondaryActionBtn}
                          onClick={() => handleOpenModal('tracking', shipment)}
                          aria-label={`Track shipment ${shipment.shipment_number}`}
                        >
                          <i {...logisticsStyles.buttonIcon} className="bi bi-geo-alt"></i>
                          Track
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );

  const renderVesselsTable = () => (
    <div {...logisticsStyles.tableCard}>
      <div {...logisticsStyles.tableCardHeader}>
        <h5 {...logisticsStyles.tableCardHeaderTitle}>
          Vessels ({filteredVessels.length})
        </h5>
      </div>
      <div {...logisticsStyles.tableCardBody}>
        <table {...logisticsStyles.table}>
          <thead>
            <tr>
              <th {...logisticsStyles.tableTh}>Vessel Name</th>
              <th {...logisticsStyles.tableTh}>IMO</th>
              <th {...logisticsStyles.tableTh}>Type</th>
              <th {...logisticsStyles.tableTh}>Flag</th>
              <th {...logisticsStyles.tableTh}>Status</th>
              <th {...logisticsStyles.tableTh}>Position</th>
              <th {...logisticsStyles.tableTh}>Destination</th>
              <th {...logisticsStyles.tableTh}>ETA</th>
              <th {...logisticsStyles.tableTh}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredVessels.map((vessel) => (
              <tr key={vessel.id}>
                <td {...logisticsStyles.tableTd}>
                  <strong>{vessel.vessel_name}</strong>
                </td>
                <td {...logisticsStyles.tableTd}>{vessel.imo}</td>
                <td {...logisticsStyles.tableTd}>{vessel.vessel_type}</td>
                <td {...logisticsStyles.tableTd}>{vessel.flag_country}</td>
                <td {...logisticsStyles.tableTd}>
                  <span className="badge bg-info" {...logisticsStyles.statusBadge}>
                    {vessel.status}
                  </span>
                </td>
                <td {...logisticsStyles.tableTd}>
                  {vessel.latitude && vessel.longitude
                    ? `${vessel.latitude.toFixed(4)}, ${vessel.longitude.toFixed(4)}`
                    : 'N/A'
                  }
                </td>
                <td {...logisticsStyles.tableTd}>{vessel.destination}</td>
                <td {...logisticsStyles.tableTd}>
                  {formatDate(vessel.eta)}
                </td>
                <td {...logisticsStyles.tableTd}>
                  <div {...logisticsStyles.actionsCell}>
                    <div {...logisticsStyles.actionsContainer}>
                      <button
                        {...logisticsStyles.primaryActionBtn}
                        onClick={() => handleOpenModal('vessel', vessel)}
                        aria-label={`View details for vessel ${vessel.vessel_name}`}
                      >
                        <i {...logisticsStyles.buttonIcon} className="bi bi-eye"></i>
                        View
                      </button>
                      <button
                        {...logisticsStyles.secondaryActionBtn}
                        onClick={() => handleOpenModal('tracking', vessel)}
                        aria-label={`Track vessel ${vessel.vessel_name}`}
                      >
                        <i {...logisticsStyles.buttonIcon} className="bi bi-geo-alt"></i>
                        Track
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderContainersTable = () => (
    <div {...logisticsStyles.tableCard}>
      <div {...logisticsStyles.tableCardHeader}>
        <h5 {...logisticsStyles.tableCardHeaderTitle}>
          Containers ({filteredContainers.length})
        </h5>
      </div>
      <div {...logisticsStyles.tableCardBody}>
        <table {...logisticsStyles.table}>
          <thead>
            <tr>
              <th {...logisticsStyles.tableTh}>Container #</th>
              <th {...logisticsStyles.tableTh}>Type</th>
              <th {...logisticsStyles.tableTh}>Size</th>
              <th {...logisticsStyles.tableTh}>Status</th>
              <th {...logisticsStyles.tableTh}>Location</th>
              <th {...logisticsStyles.tableTh}>Vessel</th>
              <th {...logisticsStyles.tableTh}>Route</th>
              <th {...logisticsStyles.tableTh}>ETA</th>
              <th {...logisticsStyles.tableTh}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredContainers.map((container) => (
              <tr key={container.id}>
                <td {...logisticsStyles.tableTd}>
                  <strong>{container.container_number}</strong>
                </td>
                <td {...logisticsStyles.tableTd}>{container.container_type}</td>
                <td {...logisticsStyles.tableTd}>{container.container_size}</td>
                <td {...logisticsStyles.tableTd}>
                  <span className="badge bg-primary" {...logisticsStyles.statusBadge}>
                    {container.current_status}
                  </span>
                </td>
                <td {...logisticsStyles.tableTd}>{container.current_location}</td>
                <td {...logisticsStyles.tableTd}>{container.vessel_name}</td>
                <td {...logisticsStyles.tableTd}>
                  {container.port_of_loading} → {container.port_of_discharge}
                </td>
                <td {...logisticsStyles.tableTd}>
                  {formatDate(container.estimated_arrival)}
                </td>
                <td {...logisticsStyles.tableTd}>
                  <div {...logisticsStyles.actionsCell}>
                    <div {...logisticsStyles.actionsContainer}>
                      <button
                        {...logisticsStyles.primaryActionBtn}
                        onClick={() => handleOpenModal('container', container)}
                        aria-label={`View details for container ${container.container_number}`}
                      >
                        <i {...logisticsStyles.buttonIcon} className="bi bi-eye"></i>
                        View
                      </button>
                      <button
                        {...logisticsStyles.secondaryActionBtn}
                        onClick={() => handleOpenModal('tracking', container)}
                        aria-label={`Track container ${container.container_number}`}
                      >
                        <i {...logisticsStyles.buttonIcon} className="bi bi-geo-alt"></i>
                        Track
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAlertsTable = () => (
    <div {...logisticsStyles.tableCard}>
      <div {...logisticsStyles.tableCardHeader}>
        <h5 {...logisticsStyles.tableCardHeaderTitle}>
          Alerts ({filteredAlerts.length})
        </h5>
      </div>
      <div {...logisticsStyles.tableCardBody}>
        <table {...logisticsStyles.table}>
          <thead>
            <tr>
              <th {...logisticsStyles.tableTh}>Type</th>
              <th {...logisticsStyles.tableTh}>Severity</th>
              <th {...logisticsStyles.tableTh}>Title</th>
              <th {...logisticsStyles.tableTh}>Description</th>
              <th {...logisticsStyles.tableTh}>Status</th>
              <th {...logisticsStyles.tableTh}>Date</th>
              <th {...logisticsStyles.tableTh}>Reference</th>
              <th {...logisticsStyles.tableTh}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAlerts.map((alert) => (
              <tr key={alert.id}>
                <td {...logisticsStyles.tableTd}>
                  <span {...logisticsStyles.typeBadge}>
                    {alert.alert_type}
                  </span>
                </td>
                <td {...logisticsStyles.tableTd}>
                  {alert.severity === 'HIGH' &&
                    <span className="badge bg-warning" {...logisticsStyles.statusBadge}>
                      {alert.severity}
                    </span>
                  }
                  {alert.severity === 'MEDIUM' &&
                    <span className="badge bg-info" {...logisticsStyles.statusBadge}>
                      {alert.severity}
                    </span>
                  }
                  {alert.severity === 'LOW' &&
                    <span className="badge bg-secondary" {...logisticsStyles.statusBadge}>
                      {alert.severity}
                    </span>
                  }
                  {alert.severity === 'CRITICAL' &&
                    <span className="badge bg-danger" {...logisticsStyles.statusBadge}>
                      {alert.severity}
                    </span>
                  }
                </td>
                <td {...logisticsStyles.tableTd}>
                  <strong>{alert.alert_title}</strong>
                </td>
                <td {...logisticsStyles.tableTd}>{alert.alert_description}</td>
                <td {...logisticsStyles.tableTd}>
                  {getStatusBadge(alert.status)}
                </td>
                <td {...logisticsStyles.tableTd}>
                  {formatDate(alert.alert_timestamp)}
                </td>
                <td {...logisticsStyles.tableTd}>
                  {alert.shipment_number && (
                    <span className="badge bg-outline-secondary" {...logisticsStyles.statusBadge}>
                      {alert.shipment_number}
                    </span>
                  )}
                  {alert.container_number && (
                    <span className="badge bg-outline-secondary" {...logisticsStyles.statusBadge}>
                      {alert.container_number}
                    </span>
                  )}
                </td>
                <td {...logisticsStyles.tableTd}>
                  <div {...logisticsStyles.actionsCell}>
                    <div {...logisticsStyles.actionsContainer}>
                      <button
                        {...logisticsStyles.primaryActionBtn}
                        onClick={() => handleOpenModal('alert', alert)}
                        aria-label={`View details for alert ${alert.alert_title}`}
                      >
                        <i {...logisticsStyles.buttonIcon} className="bi bi-eye"></i>
                        View
                      </button>
                      <button
                        {...logisticsStyles.secondaryActionBtn}
                        onClick={() => handleOpenModal('alert', alert)}
                        aria-label={`Acknowledge alert ${alert.alert_title}`}
                      >
                        <i {...logisticsStyles.buttonIcon} className="bi bi-check-circle"></i>
                        Ack
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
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
    <div {...logisticsStyles.container}>
      {/* Content Area */}
      <div {...logisticsStyles.contentArea}>
        {/* Page Header */}
        <div {...logisticsStyles.pageHeader}>
          <div className="d-flex align-items-center">
            <i {...logisticsStyles.headerIcon} className="bi bi-truck"></i>
            <div>
              <h1 {...logisticsStyles.headerTitle}>
                Logistics Tracking & Management
              </h1>
              <p {...logisticsStyles.headerSubtitle}>
                Comprehensive logistics management and tracking system
              </p>
            </div>
          </div>
        </div>

        {/* Dashboard Cards */}
        {renderDashboardCards()}

        {/* Search and Filters */}
        {renderSearchAndFilters()}

        {/* Error Alert */}
        {error && (
          <Alert
            {...(error.includes('success') ? logisticsStyles.successAlert : logisticsStyles.errorAlert)}
            dismissible
            onClose={() => setError(null)}
          >
            {error}
          </Alert>
        )}

        {/* Main Content Tabs */}
        <div {...logisticsStyles.tabContent}>
          <div {...logisticsStyles.tabContentBody}>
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
          </div>
        </div>

        {/* Modal Component */}
        {renderModalComponent()}

        {/* MANDATORY: Accordion Integration */}
        {isSettingsInitialized ? (
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        ) : (
          <div style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>
            Loading Accordion...
          </div>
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
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '50px',
            height: '50px',
            cursor: 'pointer',
            fontSize: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}
        >
          <svg
            className="logout-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{ width: '20px', height: '20px' }}
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default LogisticsTrackingPage;
