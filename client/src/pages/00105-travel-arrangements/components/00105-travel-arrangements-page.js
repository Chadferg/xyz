import React, { useState, useEffect } from "react";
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
  Tabs,
  Tab,
  OverlayTrigger,
  Popover,
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import "../../../../common/css/pages/00105-travel-arrangements/00105-travel-arrangements.css";

const TravelArrangementsPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Travel booking states
  const [travelRequests, setTravelRequests] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    purpose: "",
    destination: "",
    startDate: "",
    endDate: "",
    travelers: [],
    transportMode: "domestic",
    domesticTransport: "",
    internationalTransport: "",
    projectTransport: "",
    accommodation: "",
    specialRequirements: "",
    citizenship: "",
    securityClearance: "",
    frequentTraveler: false,
    frequentFlyerNumbers: [],
    projectSite: "",
    visaRequired: false,
    visaCheckCompleted: false,
    departureLocation: "",
    arrivalLocation: "",
    routePreferences: [],
  });
  
  // Routing system states
  const [airports, setAirports] = useState([]);
  const [helipads, setHelipads] = useState([]);
  const [groundRoutes, setGroundRoutes] = useState([]);
  const [hazardAlerts, setHazardAlerts] = useState([]);
  const [equipmentFilters, setEquipmentFilters] = useState([]);
  const [selectedRouteType, setSelectedRouteType] = useState('air');
  const [availableRoutes, setAvailableRoutes] = useState([]);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  
  // Toast notifications
  const [toasts, setToasts] = useState([]);
  
  // Show toast notification
  const showToast = (message, variant = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 5000);
  };
  
  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        console.log("[TravelArrangements] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[TravelArrangements] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[TravelArrangements] Settings manager initialized");
        await settingsManager.applySettings();
        console.log("[TravelArrangements] Settings applied successfully");
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error(
          "[TravelArrangements] Error initializing settings:",
          {
            message: err.message,
            stack: err.stack,
            name: err.name
          }
        );
        // Even if settings fail, we can still show the page with default settings
        setIsSettingsInitialized(true);
      }
    };
    initSettings();
  }, []);
  
  // Initialize user data
  useEffect(() => {
    const initializeUser = async () => {
      try {
        // In a real implementation, this would fetch user data from a service
        const mockUser = {
          id: 'user-123',
          name: 'John Doe',
          email: 'john.doe@company.com',
          role: 'Project Manager',
          projectSite: 'Site A',
          citizenship: 'US',
          securityClearance: 'Level 3',
          frequentTraveler: true,
          frequentFlyerNumbers: ['AA123456789', 'DL987654321']
        };
        
        setCurrentUser(mockUser);
        
        // Auto-populate form with user data
        setFormData(prev => ({
          ...prev,
          citizenship: mockUser.citizenship,
          securityClearance: mockUser.securityClearance,
          frequentTraveler: mockUser.frequentTraveler,
          frequentFlyerNumbers: mockUser.frequentFlyerNumbers,
          projectSite: mockUser.projectSite,
        }));
        
        setIsLoading(false);
      } catch (error) {
        console.error("[TravelArrangements] Error initializing user:", error);
        setError("Failed to load user data");
        setIsLoading(false);
      }
    };
    
    initializeUser();
  }, []);
  
  // Fetch routing data
  useEffect(() => {
    const fetchRoutingData = async () => {
      try {
        // Mock routing data - would be API calls in production
        setAirports([
          { id: 'air-001', name: 'OR Tambo International', code: 'JNB', hazards: [] },
          { id: 'air-002', name: 'Cape Town International', code: 'CPT', hazards: ['high winds'] }
        ]);
        
        setHelipads([
          { id: 'hel-001', name: 'Site A Helipad', coordinates: '-26.123,28.456', equipment: ['night_vision'] },
          { id: 'hel-002', name: 'Emergency Landing Zone', coordinates: '-26.234,28.567', equipment: [] }
        ]);
        
        setGroundRoutes([
          { id: 'grd-001', name: 'N1 Highway', type: 'road', hazards: ['construction'] },
          { id: 'grd-002', name: 'Mining Access Road', type: 'dirt', hazards: ['unstable_ground'] }
        ]);
        
        setHazardAlerts([
          { id: 'haz-001', type: 'weather', message: 'Sandstorm warning in Northern Cape', routes: ['grd-002'] },
          { id: 'haz-002', type: 'security', message: 'Increased activity in Gauteng region', routes: ['air-001'] }
        ]);
        
        setEquipmentFilters([
          { id: 'eq-001', name: 'Night Vision Goggles', requiredFor: ['hel-001'] },
          { id: 'eq-002', name: 'All-Terrain Vehicles', requiredFor: ['grd-002'] }
        ]);
      } catch (error) {
        console.error("[TravelArrangements] Error loading routing data:", error);
      }
    };
    
    fetchRoutingData();
  }, []);

  // Fetch travel requests
  useEffect(() => {
    const fetchTravelRequests = async () => {
      try {
        // In a real implementation, this would fetch from a database or API
        const mockRequests = [
          {
            id: "req-001",
            purpose: "Site Inspection",
            destination: "New York",
            startDate: "2025-09-15",
            endDate: "2025-09-20",
            travelers: ["John Doe", "Jane Smith"],
            status: "approved",
            transportMode: "domestic",
            domesticTransport: "regional_flight",
            accommodation: "Hotel ABC",
            submittedDate: "2025-08-01",
            approvedDate: "2025-08-03",
            citizenship: "US",
            securityClearance: "Level 3",
            frequentTraveler: true,
            frequentFlyerNumbers: ["AA123456789"],
            projectSite: "Site A",
          },
          {
            id: "req-002",
            purpose: "Client Meeting",
            destination: "London",
            startDate: "2025-10-05",
            endDate: "2025-10-12",
            travelers: ["John Doe"],
            status: "pending",
            transportMode: "international",
            internationalTransport: "flight",
            accommodation: "Pending",
            submittedDate: "2025-08-05",
            approvedDate: null,
            citizenship: "US",
            securityClearance: "Level 3",
            frequentTraveler: true,
            frequentFlyerNumbers: ["DL987654321"],
            projectSite: "Site A",
            visaRequired: true,
            visaCheckCompleted: false,
          }
        ];
        
        setTravelRequests(mockRequests);
      } catch (error) {
        console.error("[TravelArrangements] Error fetching travel requests:", error);
        setError("Failed to load travel requests");
      }
    };
    
    if (currentUser) {
      fetchTravelRequests();
    }
  }, [currentUser]);
  
  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real implementation, this would submit to a backend service
    console.log("[TravelArrangements] Submitting travel request:", formData);
    showToast("Travel request submitted successfully!", "success");
    setShowBookingModal(false);
    // Reset form
    setFormData({
      purpose: "",
      destination: "",
      startDate: "",
      endDate: "",
      travelers: [],
      transportMode: "domestic",
      domesticTransport: "",
      internationalTransport: "",
      projectTransport: "",
      accommodation: "",
      specialRequirements: "",
      citizenship: currentUser?.citizenship || "",
      securityClearance: currentUser?.securityClearance || "",
      frequentTraveler: currentUser?.frequentTraveler || false,
      frequentFlyerNumbers: currentUser?.frequentFlyerNumbers || [],
      projectSite: currentUser?.projectSite || "",
      visaRequired: false,
      visaCheckCompleted: false,
    });
  };
  
  // Handle view details
  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };
  
  // Handle edit request
  const handleEditRequest = (request) => {
    setFormData({
      purpose: request.purpose,
      destination: request.destination,
      startDate: request.startDate,
      endDate: request.endDate,
      travelers: request.travelers,
      transportMode: request.transportMode,
      domesticTransport: request.domesticTransport || "",
      internationalTransport: request.internationalTransport || "",
      projectTransport: request.projectTransport || "",
      accommodation: request.accommodation,
      specialRequirements: request.specialRequirements || "",
      citizenship: request.citizenship || currentUser?.citizenship || "",
      securityClearance: request.securityClearance || currentUser?.securityClearance || "",
      frequentTraveler: request.frequentTraveler || currentUser?.frequentTraveler || false,
      frequentFlyerNumbers: request.frequentFlyerNumbers || currentUser?.frequentFlyerNumbers || [],
      projectSite: request.projectSite || currentUser?.projectSite || "",
      visaRequired: request.visaRequired || false,
      visaCheckCompleted: request.visaCheckCompleted || false,
    });
    setShowBookingModal(true);
  };
  
  // Filter travel requests
  const getFilteredRequests = () => {
    return travelRequests.filter(request => {
      // Search term filter
      const matchesSearch = searchTerm === "" || 
        request.purpose.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.destination.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Status filter
      const matchesStatus = statusFilter === "all" || request.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  };
  
  const filteredRequests = getFilteredRequests();
  
  // Calculate statistics
  const stats = {
    totalRequests: travelRequests.length,
    approvedRequests: travelRequests.filter(r => r.status === "approved").length,
    pendingRequests: travelRequests.filter(r => r.status === "pending").length,
    rejectedRequests: travelRequests.filter(r => r.status === "rejected").length,
  };
  
  if (isLoading) {
    return (
      <div className="travel-arrangements-page">
        <div className="d-flex justify-content-center align-items-center" style={{ height: "100vh" }}>
          <Spinner animation="border" variant="primary" />
          <span className="ms-2">Loading travel arrangements...</span>
        </div>
      </div>
    );
  }
  
  return (
    <div className="travel-arrangements-page">
      <style>{`
        .travel-arrangements-page {
          --primary-color: #4A89DC;
          --secondary-color: #5D9CEC;
          --text-color: #1f2937;
          --bg-color: #f9fafb;
          --card-bg: #ffffff;
          --border-color: #e5e7eb;
          margin-top: 2rem;
          padding-top: 1rem;
          padding-left: 2rem;
          padding-right: 2rem;
          position: relative;
          z-index: 1;
        }
        
        .settings-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
          transition: all 0.2s ease;
        }
        .settings-card:hover {
          box-shadow: 0 4px 6px rgba(0,0,0,0.03);
        }
        .settings-header {
          background: #4A89DC;
          color: white;
          border-radius: 8px 8px 0 0;
        }
        .form-label {
          font-weight: 500;
          color: var(--text-color);
          margin-bottom: 8px;
        }
        .btn-primary {
          background: #4A89DC;
          border-color: #5D9CEC;
          color: #ffffff !important;
        }
        .btn-primary:hover {
          background: #5D9CEC;
          border-color: #5D9CEC;
          color: #ffffff !important;
        }
        .card-body, .card-header, .card-title, .card-text {
          color: #000000 !important;
        }
        .text-muted {
          color: #6c757d !important;
        }
        .text-primary {
          color: #4A89DC !important;
        }
        .travel-card {
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .travel-card:hover {
          box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        .travel-card.pending {
          border-left: 4px solid #ffc107;
          background-color: #fffef7;
        }
        .travel-card.approved {
          border-left: 4px solid #28a745;
          background-color: #f8fff8;
        }
        .travel-card.rejected {
          border-left: 4px solid #dc3545;
          background-color: #fff8f8;
        }
        .nav-tabs .nav-link.active {
          background-color: #4A89DC;
          border-color: #4A89DC;
          color: white;
        }
        .nav-tabs .nav-link {
          color: #4A89DC;
        }
        h4, h5, h6 {
          color: #4A89DC !important;
        }
        
        @media (max-width: 768px) {
          .travel-arrangements-page {
            padding-left: 1rem;
            padding-right: 1rem;
          }
        }
      `}</style>
      
      {/* Accordion Component */}
      {isSettingsInitialized && settingsManager ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <div className="settings-card p-3 mb-4">
          <p className="text-muted">Settings not initialized. Accordion menu unavailable.</p>
        </div>
      )}
      
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 settings-card">
        <div>
          <h4
            className="mb-0"
            style={{
              color: "var(--text-color)",
              fontWeight: "600",
            }}
          >
            <i className="bi bi-airplane me-2"></i>Travel Arrangements
          </h4>
          <p className="mb-0 text-muted small">
            Secure, role-based travel booking platform for international construction project teams
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button
            variant="primary"
            title="Book new travel"
            onClick={() => setShowBookingModal(true)}
          >
            <i className="bi bi-plus-circle me-2"></i>Book Travel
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
      
      {/* Travel Summary Cards */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="settings-card p-3 text-center position-relative">
            <i className="bi bi-airplane fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Requests</h6>
            <h4 className="mb-0 text-primary">{stats.totalRequests}</h4>
            <small className="text-muted">All travel requests</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center position-relative">
            <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">Approved</h6>
            <h4 className="mb-0 text-success">{stats.approvedRequests}</h4>
            <small className="text-muted">Confirmed bookings</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center position-relative">
            <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Pending</h6>
            <h4 className="mb-0 text-warning">{stats.pendingRequests}</h4>
            <small className="text-muted">Awaiting approval</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center position-relative">
            <i className="bi bi-x-circle fs-1 text-danger mb-2 d-block"></i>
            <h6 className="mb-1">Rejected</h6>
            <h4 className="mb-0 text-danger">{stats.rejectedRequests}</h4>
            <small className="text-muted">Declined requests</small>
          </div>
        </Col>
      </Row>
      
      {/* Filters and Controls */}
      <div className="settings-card p-3 mb-4">
        <Row className="g-2">
          <Col md={6}>
            <InputGroup size="sm">
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search travel requests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={3}>
            <Form.Select
              size="sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </Form.Select>
          </Col>
          <Col md={3}>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
              }}
              className="w-100"
            >
              Clear Filters
            </Button>
          </Col>
        </Row>
      </div>
      
      {/* Travel Requests List */}
      <div className="settings-card mb-4">
        <div className="p-3">
          <h5 className="mb-3">
            <i className="bi bi-list-ul me-2"></i>Travel Requests
          </h5>
          
          {filteredRequests.length === 0 ? (
            <div className="text-center py-4">
              <i className="bi bi-airplane fs-1 text-muted mb-3 d-block"></i>
              <p className="text-muted">No travel requests found.</p>
              <Button variant="primary" onClick={() => setShowBookingModal(true)}>
                <i className="bi bi-plus-circle me-2"></i>Book Your First Travel
              </Button>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Purpose</th>
                    <th>Destination</th>
                    <th>Dates</th>
                    <th>Travelers</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map((request) => (
                    <tr key={request.id} className={`travel-card ${request.status}`}>
                      <td>
                        <strong>{request.purpose}</strong>
                        <br />
                        <small className="text-muted">{request.transportMode}</small>
                      </td>
                      <td>{request.destination}</td>
                      <td>
                        {request.startDate} to {request.endDate}
                      </td>
                      <td>
                        {request.travelers.join(", ")}
                      </td>
                      <td>
                        <Badge 
                          bg={
                            request.status === "approved" ? "success" : 
                            request.status === "pending" ? "warning" : 
                            "danger"
                          }
                        >
                          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                        </Badge>
                      </td>
                      <td>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleViewDetails(request)}
                          className="me-2"
                        >
                          <i className="bi bi-eye"></i>
                        </Button>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => handleEditRequest(request)}
                        >
                          <i className="bi bi-pencil"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </div>
      </div>
      
      {/* Toast Notifications */}
      <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 1050 }}>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast show mb-2 bg-${toast.variant} text-white`}
            role="alert"
          >
            <div className="toast-body">
              {toast.message}
            </div>
          </div>
        ))}
      </div>
      
      {/* Booking Modal */}
      <Modal
        show={showBookingModal}
        onHide={() => setShowBookingModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-airplane me-2"></i>
            {formData.purpose ? "Edit Travel Request" : "New Travel Request"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            {/* Routing Configuration */}
            <div className="mb-4 p-3 border rounded">
              <h6 className="mb-3">
                <i className="bi bi-signpost-split me-2"></i>
                Route Configuration
              </h6>
              
              <Form.Group className="mb-3">
                <Form.Label>Transport Type</Form.Label>
                <Form.Select
                  value={selectedRouteType}
                  onChange={(e) => setSelectedRouteType(e.target.value)}
                >
                  <option value="air">Air Transport</option>
                  <option value="ground">Ground Transport</option>
                  <option value="special">Specialized Transport</option>
                </Form.Select>
              </Form.Group>

              {selectedRouteType === 'air' && (
                <Form.Group className="mb-3">
                  <Form.Label>Select Airport/Helipad</Form.Label>
                  <Form.Select
                    name="airRoute"
                    value={formData.airRoute || ''}
                    onChange={handleInputChange}
                  >
                    <option value="">Select airport/helipad</option>
                    {airports.map(airport => (
                      <option key={airport.id} value={airport.id}>
                        {airport.name} ({airport.code})
                      </option>
                    ))}
                    {helipads.map(helipad => (
                      <option key={helipad.id} value={helipad.id}>
                        {helipad.name} (Helipad)
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              )}

              {selectedRouteType === 'ground' && (
                <Form.Group className="mb-3">
                  <Form.Label>Select Ground Route</Form.Label>
                  <Form.Select
                    name="groundRoute"
                    value={formData.groundRoute || ''}
                    onChange={handleInputChange}
                  >
                    <option value="">Select ground route</option>
                    {groundRoutes.map(route => (
                      <option key={route.id} value={route.id}>
                        {route.name} ({route.type})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              )}

              <Form.Group className="mb-3">
                <Form.Label>Hazard Alerts</Form.Label>
                {hazardAlerts.map(hazard => (
                  <Form.Check 
                    key={hazard.id}
                    type="checkbox"
                    label={`${hazard.type}: ${hazard.message}`}
                    checked={formData.routePreferences.includes(hazard.id)}
                    onChange={(e) => {
                      const preferences = e.target.checked
                        ? [...formData.routePreferences, hazard.id]
                        : formData.routePreferences.filter(id => id !== hazard.id);
                      setFormData(prev => ({ ...prev, routePreferences: preferences }));
                    }}
                  />
                ))}
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Required Equipment</Form.Label>
                {equipmentFilters.map(equipment => (
                  <Form.Check
                    key={equipment.id}
                    type="checkbox"
                    label={equipment.name}
                    checked={formData.routePreferences.includes(equipment.id)}
                    onChange={(e) => {
                      const preferences = e.target.checked
                        ? [...formData.routePreferences, equipment.id]
                        : formData.routePreferences.filter(id => id !== equipment.id);
                      setFormData(prev => ({ ...prev, routePreferences: preferences }));
                    }}
                  />
                ))}
              </Form.Group>
            </div>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Purpose of Travel</Form.Label>
                  <Form.Select
                    name="purpose"
                    value={formData.purpose}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select purpose</option>
                    <option value="site-inspection">Site Inspection</option>
                    <option value="client-meeting">Client Meeting</option>
                    <option value="training">Training</option>
                    <option value="conference">Conference</option>
                    <option value="equipment-delivery">Equipment Delivery</option>
                    <option value="other">Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Transport Mode</Form.Label>
                  <Form.Select
                    name="transportMode"
                    value={formData.transportMode}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="domestic">Domestic</option>
                    <option value="international">International</option>
                    <option value="project-specific">Project Specific</option>
                  </Form.Select>
                </Form.Group>
                
                {/* Domestic Transport Options */}
                {formData.transportMode === "domestic" && (
                  <Form.Group className="mb-3">
                    <Form.Label>Domestic Transport Type</Form.Label>
                    <Form.Select
                      name="domesticTransport"
                      value={formData.domesticTransport}
                      onChange={handleInputChange}
                    >
                      <option value="">Select domestic transport</option>
                      <option value="rental_vehicle">Rental Vehicle</option>
                      <option value="heavy_machinery_transport">Heavy Machinery Transport</option>
                      <option value="regional_flight">Regional Flight</option>
                      <option value="rail">Rail</option>
                    </Form.Select>
                  </Form.Group>
                )}
                
                {/* International Transport Options */}
                {formData.transportMode === "international" && (
                  <>
                    <Form.Group className="mb-3">
                      <Form.Label>International Transport Type</Form.Label>
                      <Form.Select
                        name="internationalTransport"
                        value={formData.internationalTransport}
                        onChange={handleInputChange}
                      >
                        <option value="">Select international transport</option>
                        <option value="flight">Flight (with visa check)</option>
                        <option value="maritime">Maritime</option>
                        <option value="cross_border_rail">Cross-border Rail</option>
                      </Form.Select>
                    </Form.Group>
                    
                    {/* Visa Check Section */}
                    <Form.Group className="mb-3">
                      <Form.Label>Visa Requirements</Form.Label>
                      <Form.Check
                        type="checkbox"
                        label="Visa Required"
                        name="visaRequired"
                        checked={formData.visaRequired}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          visaRequired: e.target.checked
                        }))}
                      />
                      {formData.visaRequired && (
                        <Form.Check
                          type="checkbox"
                          label="Visa Check Completed"
                          name="visaCheckCompleted"
                          checked={formData.visaCheckCompleted}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            visaCheckCompleted: e.target.checked
                          }))}
                        />
                      )}
                    </Form.Group>
                  </>
                )}
                
                {/* Project Transport Options */}
                {formData.transportMode === "project-specific" && (
                  <Form.Group className="mb-3">
                    <Form.Label>Project Transport Type</Form.Label>
                    <Form.Select
                      name="projectTransport"
                      value={formData.projectTransport}
                      onChange={handleInputChange}
                    >
                      <option value="">Select project transport</option>
                      <option value="charter_flight">Charter Flight</option>
                      <option value="helipad">Helipad Transport</option>
                      <option value="barge">Barge Transport</option>
                      <option value="convoy">Convoy Details</option>
                    </Form.Select>
                  </Form.Group>
                )}
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Destination</Form.Label>
                  <Form.Control
                    type="text"
                    name="destination"
                    value={formData.destination}
                    onChange={handleInputChange}
                    placeholder="Enter destination"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Accommodation</Form.Label>
                  <Form.Control
                    type="text"
                    name="accommodation"
                    value={formData.accommodation}
                    onChange={handleInputChange}
                    placeholder="Enter accommodation details"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Travelers</Form.Label>
              <Form.Control
                type="text"
                name="travelers"
                value={formData.travelers.join(", ")}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  travelers: e.target.value.split(",").map(t => t.trim()).filter(t => t)
                }))}
                placeholder="Enter names separated by commas"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Citizenship</Form.Label>
              <Form.Control
                type="text"
                name="citizenship"
                value={formData.citizenship}
                onChange={handleInputChange}
                placeholder="Enter citizenship"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Security Clearance</Form.Label>
              <Form.Control
                type="text"
                name="securityClearance"
                value={formData.securityClearance}
                onChange={handleInputChange}
                placeholder="Enter security clearance level"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Frequent Traveler"
                name="frequentTraveler"
                checked={formData.frequentTraveler}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  frequentTraveler: e.target.checked
                }))}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Frequent Flyer Numbers</Form.Label>
              <Form.Control
                type="text"
                name="frequentFlyerNumbers"
                value={formData.frequentFlyerNumbers.join(", ")}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  frequentFlyerNumbers: e.target.value.split(",").map(n => n.trim()).filter(n => n)
                }))}
                placeholder="Enter frequent flyer numbers separated by commas"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Special Requirements</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="specialRequirements"
                value={formData.specialRequirements}
                onChange={handleInputChange}
                placeholder="Any special requirements for this trip (security, accessibility, etc.)"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowBookingModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            Submit Request
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Details Modal */}
      <Modal
        show={showDetailsModal}
        onHide={() => setShowDetailsModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-info-circle me-2"></i>
            Travel Request Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRequest && (
            <div>
              <Row>
                <Col md={6}>
                  <h6>Purpose</h6>
                  <p>{selectedRequest.purpose}</p>
                  
                  <h6>Destination</h6>
                  <p>{selectedRequest.destination}</p>
                  
                  <h6>Dates</h6>
                  <p>{selectedRequest.startDate} to {selectedRequest.endDate}</p>
                  
                  <h6>Transport Mode</h6>
                  <p>{selectedRequest.transportMode}</p>
                  
                  <h6>Citizenship</h6>
                  <p>{selectedRequest.citizenship || "Not specified"}</p>
                  
                  <h6>Security Clearance</h6>
                  <p>{selectedRequest.securityClearance || "Not specified"}</p>
                  
                  <h6>Frequent Traveler</h6>
                  <p>{selectedRequest.frequentTraveler ? "Yes" : "No"}</p>
                </Col>
                <Col md={6}>
                  <h6>Status</h6>
                  <Badge
                    bg={
                      selectedRequest.status === "approved" ? "success" :
                      selectedRequest.status === "pending" ? "warning" :
                      "danger"
                    }
                  >
                    {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                  </Badge>
                  
                  <h6 className="mt-3">Travelers</h6>
                  <p>{selectedRequest.travelers.join(", ")}</p>
                  
                  <h6>Accommodation</h6>
                  <p>{selectedRequest.accommodation || "Not specified"}</p>
                  
                  <h6>Frequent Flyer Numbers</h6>
                  <p>{selectedRequest.frequentFlyerNumbers && selectedRequest.frequentFlyerNumbers.length > 0
                    ? selectedRequest.frequentFlyerNumbers.join(", ")
                    : "Not specified"}</p>
                  
                  <h6>Routing Configuration</h6>
                  <div className="mb-3">
                    {selectedRequest.routePreferences.map(pref => {
                      const route = [...airports, ...helipads, ...groundRoutes]
                        .find(r => r.id === pref);
                      const hazard = hazardAlerts.find(h => h.id === pref);
                      const equipment = equipmentFilters.find(e => e.id === pref);
                      
                      return (
                        <div key={pref} className="mb-2 p-2 border rounded">
                          {route && (
                            <div>
                              <strong>{route.name}</strong> ({route.code || route.type})
                              {route.hazards?.length > 0 && (
                                <span className="ms-2 text-danger">
                                  <i className="bi bi-exclamation-triangle"></i>
                                  Hazards: {route.hazards.join(', ')}
                                </span>
                              )}
                            </div>
                          )}
                          {hazard && (
                            <div className="text-warning">
                              <i className="bi bi-exclamation-octagon"></i>
                              {hazard.message}
                            </div>
                          )}
                          {equipment && (
                            <div className="text-info">
                              <i className="bi bi-gear"></i>
                              Required: {equipment.name}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <h6>Transport Details</h6>
                  <p>
                    {selectedRequest.transportMode === "domestic" && selectedRequest.domesticTransport
                      ? `Domestic: ${selectedRequest.domesticTransport}`
                      : selectedRequest.transportMode === "international" && selectedRequest.internationalTransport
                      ? `International: ${selectedRequest.internationalTransport}`
                      : selectedRequest.transportMode === "project-specific" && selectedRequest.projectTransport
                      ? `Project: ${selectedRequest.projectTransport}`
                      : "Not specified"}
                  </p>
                  
                  {selectedRequest.transportMode === "international" && (
                    <>
                      <h6>Visa Required</h6>
                      <p>{selectedRequest.visaRequired ? "Yes" : "No"}</p>
                      <h6>Visa Check Completed</h6>
                      <p>{selectedRequest.visaCheckCompleted ? "Yes" : "No"}</p>
                    </>
                  )}
                  
                  <h6>Submitted</h6>
                  <p>{selectedRequest.submittedDate}</p>
                  
                  {selectedRequest.approvedDate && (
                    <>
                      <h6>Approved</h6>
                      <p>{selectedRequest.approvedDate}</p>
                    </>
                  )}
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => {
            handleEditRequest(selectedRequest);
            setShowDetailsModal(false);
          }}>
            Edit Request
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default TravelArrangementsPage;
