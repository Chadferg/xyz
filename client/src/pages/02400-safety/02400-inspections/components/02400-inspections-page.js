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
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import "../css/02400-inspections.css";

const InspectionsPage = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [inspections, setInspections] = useState([]);
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [facilityFilter, setFacilityFilter] = useState("all");

  // Effect to set page title and initialize settings
  useEffect(() => {
    console.log("[InspectionsPage] Component mounting - setting title and initializing settings");
    document.title = "Safety Inspections";
    
    // Set page name for Accordion system
    window.pageName = "02400-inspections-page";

    // Initialize settings manager
    const initSettings = async () => {
      try {
        console.log("[InspectionsPage] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[InspectionsPage] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[InspectionsPage] Settings manager initialized");
        try {
          await settingsManager.applySettings();
          console.log("[InspectionsPage] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[InspectionsPage] Could not apply settings, using defaults:",
            applyError
          );
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[InspectionsPage] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        setIsSettingsInitialized(true);
      }
    };

    initSettings();

    // Reset state when component mounts (ensures clean state on navigation)
    setCurrentState(null);
    setIsButtonContainerVisible(false);

    // Load mock inspection data
    loadMockInspectionData();

    // Cleanup function to reset page name when component unmounts
    return () => {
      console.log("[InspectionsPage] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const loadMockInspectionData = () => {
    // Mock inspection data
    const mockInspections = [
      {
        id: "INS-001",
        date: "2025-08-20",
        status: "Completed",
        facility: "Main Building - Floor 3",
        inspector: "John Smith",
        type: "Safety Inspection",
        findings: 2,
        priority: "High",
      },
      {
        id: "INS-002",
        date: "2025-08-19",
        status: "In Progress",
        facility: "Warehouse A",
        inspector: "Sarah Johnson",
        type: "Equipment Check",
        findings: 1,
        priority: "Medium",
      },
      {
        id: "INS-003",
        date: "2025-08-18",
        status: "Pending",
        facility: "Laboratory Complex",
        inspector: "Mike Davis",
        type: "Environmental",
        findings: 0,
        priority: "Low",
      },
      {
        id: "INS-004",
        date: "2025-08-17",
        status: "Completed",
        facility: "Electrical Room B",
        inspector: "Lisa Wilson",
        type: "Electrical Safety",
        findings: 3,
        priority: "High",
      },
      {
        id: "INS-005",
        date: "2025-08-16",
        status: "Completed",
        facility: "Fire Safety Systems",
        inspector: "Robert Brown",
        type: "Fire Safety",
        findings: 1,
        priority: "Medium",
      },
      {
        id: "INS-006",
        date: "2025-08-15",
        status: "In Progress",
        facility: "Office Complex",
        inspector: "Jennifer Lee",
        type: "Safety Inspection",
        findings: 4,
        priority: "High",
      },
      {
        id: "INS-007",
        date: "2025-08-14",
        status: "Pending",
        facility: "Storage Area",
        inspector: "David Wilson",
        type: "Equipment Check",
        findings: 0,
        priority: "Medium",
      },
    ];

    setInspections(mockInspections);
    setIsLoading(false);
  };

  const handleStateChange = (newState) => {
    setCurrentState(newState);
  };

  const handleViewDetails = (inspection) => {
    setSelectedInspection(inspection);
    setIsModalOpen(true);
  };

  const handleUpdateStatus = (inspectionId, newStatus) => {
    setInspections((prev) =>
      prev.map((inspection) =>
        inspection.id === inspectionId
          ? { ...inspection, status: newStatus }
          : inspection
      )
    );
  };

  const handleAddNew = () => {
    setSelectedInspection(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedInspection(null);
  };

  const handleSaveInspection = (inspectionData) => {
    if (selectedInspection) {
      // Update existing inspection
      setInspections((prev) =>
        prev.map((inspection) =>
          inspection.id === selectedInspection.id
            ? { ...inspection, ...inspectionData }
            : inspection
        )
      );
    } else {
      // Add new inspection
      const newInspection = {
        id: `INS-${String(inspections.length + 1).padStart(3, "0")}`,
        ...inspectionData,
        date: new Date().toISOString().split("T")[0],
        status: "Pending",
      };
      setInspections((prev) => [...prev, newInspection]);
    }
    handleCloseModal();
  };

  // Filter and sort inspections
  const filteredAndSortedInspections = inspections
    .filter((inspection) => {
      const matchesSearch =
        searchTerm === "" ||
        inspection.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inspection.facility.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inspection.inspector.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inspection.type.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        inspection.status.toLowerCase() === statusFilter;

      const matchesPriority =
        priorityFilter === "all" ||
        inspection.priority.toLowerCase() === priorityFilter;

      const matchesFacility =
        facilityFilter === "all" ||
        inspection.facility
          .toLowerCase()
          .includes(facilityFilter.toLowerCase());

      return (
        matchesSearch && matchesStatus && matchesPriority && matchesFacility
      );
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Calculate statistics
  const stats = {
    totalInspections: inspections.length,
    completed: inspections.filter((i) => i.status === "Completed").length,
    inProgress: inspections.filter((i) => i.status === "In Progress").length,
    pending: inspections.filter((i) => i.status === "Pending").length,
    highPriority: inspections.filter((i) => i.priority === "High").length,
  };

  // Get unique facilities for filter
  const facilities = [...new Set(inspections.map((i) => i.facility))];

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  if (isLoading && inspections.length === 0) {
    return (
      <div className="inspections-container">
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ minHeight: "300px" }}
        >
          <div className="text-center">
            <Spinner animation="border" role="status" className="mb-3" />
            <div>Loading Inspections...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="inspections-container">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 inspections-header">
        <div>
          <h4
            className="mb-0"
            style={{
              color: "var(--text-color)",
              fontWeight: "600",
            }}
          >
            <i className="bi bi-clipboard-check me-2"></i>Safety Inspections
          </h4>
          <p className="mb-0 text-muted small">
            Comprehensive safety inspection management and tracking system
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button
            variant="primary"
            title="Add new inspection"
            onClick={handleAddNew}
          >
            <i className="bi bi-plus-circle me-2"></i>New Inspection
          </Button>
          <Button
            variant="outline-primary"
            title="Refresh inspection list"
            onClick={loadMockInspectionData}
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
            <i className="bi bi-clipboard-check fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Inspections</h6>
            <h4 className="mb-0 text-primary">{stats.totalInspections}</h4>
            <small className="text-muted">All inspections</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">Completed</h6>
            <h4 className="mb-0 text-success">{stats.completed}</h4>
            <small className="text-muted">Finished inspections</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">In Progress</h6>
            <h4 className="mb-0 text-warning">{stats.inProgress}</h4>
            <small className="text-muted">Active inspections</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-exclamation-triangle fs-1 text-danger mb-2 d-block"></i>
            <h6 className="mb-1">High Priority</h6>
            <h4 className="mb-0 text-danger">{stats.highPriority}</h4>
            <small className="text-muted">Critical issues</small>
          </div>
        </Col>
      </Row>

      {/* Search and Filters */}
      <div className="settings-card p-3 mb-4">
        <Row className="g-3 align-items-end">
          <Col md={3}>
            <Form.Label>Search Inspections</Form.Label>
            <InputGroup>
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by ID, facility, inspector..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={2}>
            <Form.Label>Status</Form.Label>
            <Form.Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="in progress">In Progress</option>
              <option value="pending">Pending</option>
            </Form.Select>
          </Col>
          <Col md={2}>
            <Form.Label>Priority</Form.Label>
            <Form.Select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Form.Select>
          </Col>
          <Col md={3}>
            <Form.Label>Facility</Form.Label>
            <Form.Select
              value={facilityFilter}
              onChange={(e) => setFacilityFilter(e.target.value)}
            >
              <option value="all">All Facilities</option>
              {facilities.map((facility, index) => (
                <option key={index} value={facility.toLowerCase()}>
                  {facility}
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
                setStatusFilter("all");
                setPriorityFilter("all");
                setFacilityFilter("all");
              }}
            >
              Clear Filters
            </Button>
          </Col>
        </Row>
        <div className="mt-2 d-flex justify-content-between align-items-center">
          <small className="text-muted">
            Showing {filteredAndSortedInspections.length} of{" "}
            {inspections.length} inspections
          </small>
        </div>
      </div>

      {/* Inspections Table */}
      <div className="settings-card mb-4">
        <div className="p-3 border-bottom">
          <h5 className="mb-0">
            <i className="bi bi-table me-2"></i>Inspection Records
          </h5>
        </div>
        <div className="p-0">
            {isLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" role="status" className="mb-3" />
                <div>Loading inspections...</div>
              </div>
            ) : filteredAndSortedInspections.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-clipboard-check fs-1 text-muted mb-3 d-block"></i>
                <p className="text-muted">
                  No inspections found matching your criteria.
                </p>
                <Button variant="primary" onClick={handleAddNew}>
                  <i className="bi bi-plus-circle me-2"></i>Add First Inspection
                </Button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="inspections-table">
                  <thead>
                    <tr>
                      <th className="col-id">ID</th>
                      <th className="col-date">Date</th>
                      <th className="col-status">Status</th>
                      <th className="col-facility">Facility</th>
                      <th className="col-inspector">Inspector</th>
                      <th className="col-type">Type</th>
                      <th className="col-findings">Findings</th>
                      <th className="col-priority">Priority</th>
                      <th className="col-actions">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAndSortedInspections.map((inspection) => (
                      <tr
                        key={inspection.id}
                        className="inspection-row"
                        onClick={() => handleViewDetails(inspection)}
                      >
                        <td className="col-id">{inspection.id}</td>
                        <td className="col-date">{inspection.date}</td>
                        <td className="col-status">
                          <span
                            className={`status-badge ${
                              inspection.status === "Completed"
                                ? "completed"
                                : inspection.status === "In Progress"
                                  ? "in-progress"
                                  : "pending"
                            }`}
                          >
                            {inspection.status}
                          </span>
                        </td>
                        <td className="col-facility" title={inspection.facility}>
                          {inspection.facility}
                        </td>
                        <td className="col-inspector">{inspection.inspector}</td>
                        <td className="col-type">{inspection.type}</td>
                        <td className="col-findings">{inspection.findings}</td>
                        <td className="col-priority">
                          <span
                            className={`priority-badge ${inspection.priority.toLowerCase()}`}
                          >
                            {inspection.priority}
                          </span>
                        </td>
                        <td
                          className="col-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="action-buttons">
                            <button
                              className="action-btn view-btn"
                              onClick={() => handleViewDetails(inspection)}
                              title="View details"
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                            <button
                              className="action-btn edit-btn"
                              onClick={() => handleViewDetails(inspection)}
                              title="Edit inspection"
                            >
                              <i className="bi bi-pencil"></i>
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

      {/* Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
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

      {/* Inspection Modal */}
      {isModalOpen && (
        <InspectionModal
          inspection={selectedInspection}
          onClose={handleCloseModal}
          onSave={handleSaveInspection}
        />
      )}
    </div>
  );
};

// Inspection Modal Component
const InspectionModal = ({ inspection, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    facility: inspection?.facility || "",
    inspector: inspection?.inspector || "",
    type: inspection?.type || "",
    priority: inspection?.priority || "Medium",
    findings: inspection?.findings || 0,
    notes: inspection?.notes || "",
    status: inspection?.status || "Pending",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h3>{inspection ? "Edit Inspection" : "New Inspection"}</h3>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Facility:</label>
              <input
                type="text"
                name="facility"
                value={formData.facility}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>
            <div className="form-group">
              <label>Inspector:</label>
              <input
                type="text"
                name="inspector"
                value={formData.inspector}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>
            <div className="form-group">
              <label>Type:</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Safety Inspection">Safety Inspection</option>
                <option value="Equipment Check">Equipment Check</option>
                <option value="Environmental">Environmental</option>
                <option value="Electrical Safety">Electrical Safety</option>
                <option value="Fire Safety">Fire Safety</option>
                <option value="Structural">Structural</option>
                <option value="Emergency Systems">Emergency Systems</option>
              </select>
            </div>
            <div className="form-group">
              <label>Status:</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority:</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div className="form-group">
              <label>Findings:</label>
              <input
                type="number"
                name="findings"
                value={formData.findings}
                onChange={handleChange}
                className="form-input"
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Notes:</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                className="form-textarea"
                rows="4"
              />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {inspection ? "Update" : "Create"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Export the component as default
export default InspectionsPage;
