import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Form,
  InputGroup,
  Spinner,
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import "../css/02400-inspections.css";

const InspectionsPage = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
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

  useEffect(() => {
    console.log("[InspectionsPage] Component mounting - setting title and initializing settings");
    document.title = "Safety Inspections";

    window.pageName = "02400-inspections-page";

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
          console.warn("[InspectionsPage] Could not apply settings, using defaults:", applyError);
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

    setCurrentState(null);
    setIsButtonContainerVisible(false);

    loadMockInspectionData();

    return () => {
      console.log("[InspectionsPage] Component unmounting");
      window.pageName = null;
    };
  }, []);

  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const loadMockInspectionData = () => {
    console.log("[InspectionsPage] Refresh button clicked - reloading data");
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
    console.log("[InspectionsPage] View Details clicked for inspection:", inspection.id);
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
    console.log("[InspectionsPage] New Inspection button clicked");
    setSelectedInspection(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    console.log("[InspectionsPage] Modal close button clicked");
    setIsModalOpen(false);
    setSelectedInspection(null);
  };

  const handleSaveInspection = (inspectionData) => {
    console.log("[InspectionsPage] Save Inspection button clicked", { selectedInspection, inspectionData });
    if (selectedInspection) {
      setInspections((prev) =>
        prev.map((inspection) =>
          inspection.id === selectedInspection.id
            ? { ...inspection, ...inspectionData }
            : inspection
        )
      );
    } else {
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

  const stats = {
    totalInspections: inspections.length,
    completed: inspections.filter((i) => i.status === "Completed").length,
    inProgress: inspections.filter((i) => i.status === "In Progress").length,
    pending: inspections.filter((i) => i.status === "Pending").length,
    highPriority: inspections.filter((i) => i.priority === "High").length,
  };

  const facilities = [...new Set(inspections.map((i) => i.facility))];

  const handleLogout = () => {
    console.log("[InspectionsPage] Logout button clicked");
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

  console.log("🔥 INSPECTIONS PAGE RENDERING WITH EXTERNAL STYLES");
  console.log("Current component state:", { isSettingsInitialized, inspections: inspections.length });

  return (
    <div className="inspections-container">
      {/* HEADER - WHITE BACKGROUND WITH ORANGE BORDER */}
      <div
        className=""
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
          padding: "24px",
          backgroundColor: "white !important",
          border: "3px solid orange !important",
          borderRadius: "8px",
          color: "black !important"
        }}
      >
        <div style={{ color: "black !important" }}>
          <h4
            className=""
            style={{
              color: "black !important",
              fontWeight: "600 !important",
              fontSize: "1.8em !important",
              margin: "0 0 8px 0 !important",
              backgroundColor: "white !important",
              padding: "4px 8px !important",
              display: "inline-block !important",
              borderRadius: "4px !important"
            }}
          >
            <i className="bi bi-clipboard-check"
               style={{
                 color: "black !important",
                 marginRight: "8px"
               }}
            ></i>
            <span style={{
              color: "black !important",
              backgroundColor: "rgba(255,255,255,0.8) !important",
              padding: "2px 4px !important",
              borderRadius: "3px !important"
            }}>
              Safety Inspections
            </span>
          </h4>
          <p className=""
            style={{
              color: "black !important",
              fontSize: "0.875rem !important",
              backgroundColor: "white !important",
              padding: "2px 4px !important",
              display: "inline-block !important",
              borderRadius: "3px !important"
            }}>
            Comprehensive safety inspection management and tracking system
          </p>
        </div>

        <div
          className="d-flex gap-3"
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap"
          }}
        >
          <button
            style={{
              padding: "8px 16px",
              backgroundColor: "#007bff",
              color: "white",
              border: "1px solid #007bff",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "500",
              fontSize: "14px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              textDecoration: "none"
            }}
            title="Add new inspection"
            onClick={handleAddNew}
          >
            <i className="bi bi-plus-circle"></i>
            New Inspection
          </button>

          <button
            style={{
              padding: "8px 16px",
              backgroundColor: "white",
              color: "#007bff",
              border: "1px solid #007bff",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "500",
              fontSize: "14px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              textDecoration: "none"
            }}
            title="Refresh inspection list"
            onClick={loadMockInspectionData}
            disabled={isLoading}
          >
            <i className="bi bi-arrow-clockwise"></i>
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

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
          <Col md={6}>
            <Form.Label>Find Inspections:</Form.Label>
            <InputGroup>
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by ID, facility, or inspector..."
                value={searchTerm}
                onChange={(e) => {
                  console.log("[InspectionsPage] Search term changed:", e.target.value);
                  setSearchTerm(e.target.value);
                }}
              />
            </InputGroup>
          </Col>
          <Col md={3}>
            <Form.Label>Status:</Form.Label>
            <Form.Select
              value={statusFilter}
              onChange={(e) => {
                console.log("[InspectionsPage] Status filter changed:", e.target.value);
                setStatusFilter(e.target.value);
              }}
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="in progress">In Progress</option>
              <option value="pending">Pending</option>
            </Form.Select>
          </Col>
          <Col md={3}>
            <button
              style={{
                padding: "8px 16px",
                backgroundColor: "white",
                color: "#6c757d",
                border: "1px solid #6c757d",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "500",
                fontSize: "14px"
              }}
              onClick={() => {
                console.log("[InspectionsPage] Clear Filters button clicked");
                setSearchTerm("");
                setStatusFilter("all");
                setPriorityFilter("all");
                setFacilityFilter("all");
              }}
            >
              Clear Filters
            </button>
          </Col>
        </Row>
        <div className="mt-2">
          <small className="text-muted">
            Showing {filteredAndSortedInspections.length} of {inspections.length} inspections
          </small>
        </div>
      </div>

      {/* Inspection Table */}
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
                <p className="text-muted">No inspections found matching your criteria.</p>
                <button
                  style={{
                    padding: "8px 16px",
                    backgroundColor: "#007bff",
                    color: "white",
                    border: "1px solid #007bff",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: "500",
                    fontSize: "14px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                  onClick={handleAddNew}
                >
                  <i className="bi bi-plus-circle"></i>
                  Add First Inspection
                </button>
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
                              View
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

      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}

      <button id="logout-button" onClick={handleLogout} className="logout-button">
        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3>{selectedInspection ? "Edit Inspection" : "New Inspection"}</h3>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={(e) => { e.preventDefault(); handleSaveInspection({}); }}>
                <p>{selectedInspection ? "Edit mode" : "New inspection mode"}</p>
                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={handleCloseModal}>Cancel</button>
                  <button type="submit" className="btn-primary">Save</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InspectionsPage;
