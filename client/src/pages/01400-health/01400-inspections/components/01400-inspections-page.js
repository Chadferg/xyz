import React, { useState, useEffect } from "react";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import "../../../../common/css/pages/01400-health/01400-pages-style.css";

const InspectionsPage = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [inspections, setInspections] = useState([]);
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Effect to set page name and reset state on mount
  useEffect(() => {
    console.log("[InspectionsPage] Component mounting - setting page name and resetting state");
    // Set page name for Accordion system
    window.pageName = "01400-inspections-page";
    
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
        priority: "High"
      },
      {
        id: "INS-002",
        date: "2025-08-19",
        status: "In Progress",
        facility: "Warehouse A",
        inspector: "Sarah Johnson",
        type: "Equipment Check",
        findings: 1,
        priority: "Medium"
      },
      {
        id: "INS-003",
        date: "2025-08-18",
        status: "Pending",
        facility: "Laboratory Complex",
        inspector: "Mike Davis",
        type: "Environmental",
        findings: 0,
        priority: "Low"
      },
      {
        id: "INS-004",
        date: "2025-08-17",
        status: "Completed",
        facility: "Electrical Room B",
        inspector: "Lisa Wilson",
        type: "Electrical Safety",
        findings: 3,
        priority: "High"
      },
      {
        id: "INS-005",
        date: "2025-08-16",
        status: "Completed",
        facility: "Fire Safety Systems",
        inspector: "Robert Brown",
        type: "Fire Safety",
        findings: 1,
        priority: "Medium"
      }
    ];
    
    setInspections(mockInspections);
  };

  const handleStateChange = (newState) => {
    setCurrentState(newState);
  };

  const handleViewDetails = (inspection) => {
    setSelectedInspection(inspection);
    setIsModalOpen(true);
  };

  const handleUpdateStatus = (inspectionId, newStatus) => {
    setInspections(prev => 
      prev.map(inspection => 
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
      setInspections(prev => 
        prev.map(inspection => 
          inspection.id === selectedInspection.id 
            ? { ...inspection, ...inspectionData }
            : inspection
        )
      );
    } else {
      // Add new inspection
      const newInspection = {
        id: `INS-${String(inspections.length + 1).padStart(3, '0')}`,
        ...inspectionData,
        date: new Date().toISOString().split('T')[0],
        status: "Pending"
      };
      setInspections(prev => [...prev, newInspection]);
    }
    handleCloseModal();
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  return (
    <div className="health-page">
      <div className="content-wrapper">
        <div className="main-content">
          {/* State Navigation - Simplified version */}
          <div className="A-1400-navigation-container">
            <div className="A-1400-nav-row">
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
              >
                Upsert
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace
              </button>
            </div>
            <button className="nav-button primary">Inspections</button>
          </div>

          {/* Inspections Summary Cards */}
          <div className="financial-summary-container">
            <div className="summary-card">
              <h3>Total Inspections</h3>
              <p className="summary-value">{inspections.length}</p>
              <span className="summary-label">This period</span>
            </div>
            <div className="summary-card">
              <h3>Completed</h3>
              <p className="summary-value">{inspections.filter(i => i.status === 'Completed').length}</p>
              <span className="summary-label">Finished</span>
            </div>
            <div className="summary-card">
              <h3>In Progress</h3>
              <p className="summary-value">{inspections.filter(i => i.status === 'In Progress').length}</p>
              <span className="summary-label">Active</span>
            </div>
            <div className="summary-card">
              <h3>Pending</h3>
              <p className="summary-value">{inspections.filter(i => i.status === 'Pending').length}</p>
              <span className="summary-label">To be started</span>
            </div>
          </div>

          {/* Button container */}
          <div
            className={isButtonContainerVisible ? "A-01400-button-container visible" : "A-01400-button-container"}
          >
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={handleAddNew}
                >
                  Add New Inspection
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => console.log("Bulk upload clicked")}
                >
                  Bulk Upload
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => console.log("Generate report clicked")}
                >
                  Generate Report
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => console.log("Risk assessment clicked")}
                >
                  Risk Assessment
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => console.log("Analytics clicked")}
                >
                  Inspection Analytics
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => console.log("Settings clicked")}
                >
                  Inspection Settings
                </button>
              </>
            )}
          </div>

          {/* Inspections Table */}
          <div className="transactions-container">
            <div className="table-header">
              <h3>Inspection Records</h3>
              <div className="table-actions">
                <input
                  type="text"
                  placeholder="Search inspections..."
                  className="search-input"
                  onChange={(e) => console.log("Search:", e.target.value)}
                />
              </div>
            </div>
            <div className="table-responsive">
              <table className="transactions-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Facility</th>
                    <th>Inspector</th>
                    <th>Type</th>
                    <th>Findings</th>
                    <th>Priority</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inspections.map((inspection) => (
                    <tr key={inspection.id}>
                      <td>{inspection.id}</td>
                      <td>{inspection.date}</td>
                      <td>
                        <span className={`status-badge ${inspection.status.toLowerCase().replace(' ', '-')}`}>
                          {inspection.status}
                        </span>
                      </td>
                      <td className="facility-cell">
                        <div className="facility-text" title={inspection.facility}>
                          {inspection.facility}
                        </div>
                      </td>
                      <td>{inspection.inspector}</td>
                      <td>{inspection.type}</td>
                      <td>{inspection.findings}</td>
                      <td>
                        <span className={`priority-badge ${inspection.priority.toLowerCase()}`}>
                          {inspection.priority}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <div className="action-buttons">
                          <button 
                            className="action-button view"
                            onClick={() => handleViewDetails(inspection)}
                            title="View details"
                          >
                            View
                          </button>
                          <button 
                            className="action-button edit"
                            onClick={() => handleViewDetails(inspection)}
                            title="Edit inspection"
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Table Summary */}
            <div className="transactions-summary">
              <div className="summary-row">
                <span className="summary-label">Total Records:</span>
                <span className="summary-value">{inspections.length}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">High Priority:</span>
                <span className="summary-value">
                  {inspections.filter(i => i.priority === 'High').length}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Requires Action:</span>
                <span className="summary-value">
                  {inspections.filter(i => i.status !== 'Completed').length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Accordion Integration */}
      <AccordionProvider>
        <div>Accordion would load here</div>
      </AccordionProvider>
      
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
    facility: inspection?.facility || '',
    inspector: inspection?.inspector || '',
    type: inspection?.type || '',
    priority: inspection?.priority || 'Medium',
    findings: inspection?.findings || 0,
    notes: inspection?.notes || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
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
          <h3>{inspection ? 'Edit Inspection' : 'New Inspection'}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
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
                {inspection ? 'Update' : 'Create'}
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
