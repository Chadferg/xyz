import React, { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { ModalProvider as AppModalProvider } from "@components/modal/context/00170-ModalProvider.js";
import { useModal } from "@components/modal/hooks/00170-useModal.js";
import { 
  Button, 
  Alert, 
  Card, 
  Row, 
  Col, 
  Badge, 
  Spinner, 
  Accordion 
} from 'react-bootstrap';

// Import services for fetching/managing data
import {
  fetchModalConfigurations,
  deleteModalConfiguration,
} from "@services/modalConfigService.js";

import "../css/00170-modal-management.css";

// Lazy load modal components
const AddNewModal = lazy(() => import(/* webpackChunkName: "AddNewModal" */ '@pages/00170-modal-management/components/00170-AddNewModal.js'));
const EditModal = lazy(() => import(/* webpackChunkName: "EditModal" */ '@pages/00170-modal-management/components/00170-EditModal.js'));
const DuplicateModal = lazy(() => import(/* webpackChunkName: "DuplicateModal" */ '@pages/00170-modal-management/components/00170-DuplicateModal.js'));
const ViewModalDetails = lazy(() => import(/* webpackChunkName: "ViewModalDetails" */ '@pages/00170-modal-management/components/00170-ViewModalDetails.js'));

// Import the Generate Modal Form component
import GenerateModalForm from '@pages/00170-modal-management/components/00170-GenerateModalForm.js';

// --- Page Prefix to Name Mapping ---
const pageNameMapping = {
  // Handle both 4-digit and 5-digit prefixes
  '0100': 'Home/Login', '00100': 'Home/Login',
  '0102': 'Administration', '00102': 'Administration', 
  '0150': 'User Signup', '00150': 'User Signup', 
  '0155': 'User Management', '00155': 'User Management',
  '0165': 'Settings/Debug', '00165': 'Settings/Debug', 
  '0170': 'Modal Management', '00170': 'Modal Management', 
  '0175': 'Auth', '00175': 'Auth', 
  '0200': 'Commercial', '00200': 'Commercial',
  '0300': 'Construction', '00300': 'Construction', 
  '0425': 'Contracts Pre-Award', '00425': 'Contracts Pre-Award', 
  '0435': 'Contracts Post-Award', '00435': 'Contracts Post-Award',
  '0825': 'Architectural', '00825': 'Architectural', 
  '0835': 'Chemical Engineering', '00835': 'Chemical Engineering', 
  '0850': 'Civil Engineering', '00850': 'Civil Engineering',
  '0860': 'Electrical Engineering', '00860': 'Electrical Engineering', 
  '0870': 'Mechanical Engineering', '00870': 'Mechanical Engineering', 
  '0872': 'Developer', '00872': 'Developer',
  '0875': 'Sales', '00875': 'Sales', 
  '0877': 'Sundry', '00877': 'Sundry', 
  '0880': 'Board of Directors', '00880': 'Board of Directors', 
  '0882': 'Director Construction', '00882': 'Director Construction',
  '0883': 'Director Contracts', '00883': 'Director Contracts', 
  '0884': 'Director Engineering', '00884': 'Director Engineering', 
  '0884-1': 'Director Finance', '00884-1': 'Director Finance',
  '0885': 'Director HSE', '00885': 'Director HSE', 
  '0886': 'Director Logistics', '00886': 'Director Logistics', 
  '0888': 'Director Procurement', '00888': 'Director Procurement', 
  '0890': 'Director Projects', '00890': 'Director Projects', 
  '0895': 'Director Project', '00895': 'Director Project', 
  '0900': 'Document Control', '00900': 'Document Control', 
  '1000': 'Environmental', '01000': 'Environmental', 
  '1100': 'Ethics', '01100': 'Ethics', 
  '1200': 'Finance', '01200': 'Finance', 
  '1300': 'Governance', '01300': 'Governance', 
  '1400': 'Health', '01400': 'Health', 
  '1500': 'Human Resources', '01500': 'Human Resources', 
  '1600': 'Local Content', '01600': 'Local Content', 
  '1700': 'Logistics', '01700': 'Logistics', 
  '1750': 'Legal', '01750': 'Legal', 
  '1800': 'Operations', '01800': 'Operations', 
  '1850': 'Other Parties', '01850': 'Other Parties', 
  '1900': 'Procurement', '01900': 'Procurement',
  '2000': 'Human Resources', '02000': 'Human Resources', 
  '2025': 'Quantity Surveying', '02025': 'Quantity Surveying', 
  '2035': 'Scheduling', '02035': 'Scheduling', 
  '2050': 'Information Technology', '02050': 'Information Technology', 
  '2075': 'Inspection', '02075': 'Inspection', 
  '2100': 'Public Relations', '02100': 'Public Relations', 
  '2200': 'Quality Assurance', '02200': 'Quality Assurance', 
  '2250': 'Quality Control', '02250': 'Quality Control', 
  '2400': 'Safety', '02400': 'Safety', 
  '2500': 'Security', '02500': 'Security', 
  '2600': 'Quality Assurance', '02600': 'Quality Assurance', 
  '2900': 'Quality Control', '02900': 'Quality Control', 
  '3000': 'Landscaping', '03000': 'Landscaping',
  '4500': 'Ethics', '04500': 'Ethics', 
  '4600': 'Finance', '04600': 'Finance', 
  '4700': 'Governance', '04700': 'Governance', 
  '4800': 'Health', '04800': 'Health'
};

// Helper function to convert page identifier to standardized prefix
const getPagePrefix = (pageId) => {
  if (!pageId) return 'N/A';
  const match = pageId.match(/^(\d+)/);
  if (match) {
    const numericPart = match[1];
    return numericPart.padStart(5, '0');
  }
  return pageId;
};

const getPageName = (prefix) => {
  // Try exact match first
  if (pageNameMapping[prefix]) {
    return pageNameMapping[prefix];
  }
  
  // Try without leading zeros (4-digit version)
  const shortPrefix = prefix.replace(/^0+/, '');
  if (pageNameMapping[shortPrefix]) {
    return pageNameMapping[shortPrefix];
  }
  
  // Try with leading zeros (5-digit version)
  const longPrefix = prefix.padStart(5, '0');
  if (pageNameMapping[longPrefix]) {
    return pageNameMapping[longPrefix];
  }
  
  // Fallback to a descriptive name instead of showing numbers
  return `Discipline ${prefix}`;
};

const ModalManagementPage = () => {
  // State management
  const [modals, setModals] = useState([]);
  const [modalLoading, setModalLoading] = useState(true);
  const [modalError, setModalError] = useState(null);
  const [modalStatusMessage, setModalStatusMessage] = useState({ message: "", type: "info" });
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal();

  // --- Combined Data Fetching ---
  const fetchData = useCallback(async () => {
    console.log("[ModalManagementPage] Fetching modal data...");
    setModalLoading(true);
    setModalError(null);
    setModalStatusMessage({ message: "", type: "info" });

    try {
      const fetchedModals = await fetchModalConfigurations();
      setModals(fetchedModals);
      console.log("[ModalManagementPage] Modals fetched:", fetchedModals);
    } catch (err) {
      console.error("[ModalManagementPage] Error fetching modals:", err);
      setModalError(new Error("Failed to load modal data."));
      setModals([]);
      setModalStatusMessage({ message: `Error loading modals: ${err.message}`, type: "error" });
    } finally {
      setModalLoading(false);
    }
  }, []);

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        await settingsManager.initialize();
        await settingsManager.applySettings();
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[ModalManagementPage] Error initializing settings:", err);
        setModalError(new Error("Failed to initialize UI settings."));
      }
    };
    initSettings();
  }, []);

  // Fetch initial data
  useEffect(() => {
    if (isSettingsInitialized) {
      fetchData();
    }
  }, [isSettingsInitialized, fetchData]);

  // --- Modal Management Handlers ---
  const handleAddNewModalClick = useCallback(() => {
    openModal("AddNewModal", { onSuccess: fetchData });
  }, [openModal, fetchData]);

  const handleDuplicateModalClick = useCallback((modalConfig) => {
    if (modalConfig.is_legacy) { 
      alert("Duplicating is only supported for non-legacy (React) modals."); 
      return; 
    }
    openModal("DuplicateModal", { initialData: modalConfig, existingModals: modals, onSuccess: fetchData });
  }, [openModal, fetchData, modals]);

  const handleEditModalClick = useCallback((modalConfig) => {
    if (modalConfig.is_legacy) { 
      alert("Editing is only supported for non-legacy (React) modals."); 
      return; 
    }
    openModal("EditModal", { initialData: modalConfig, onSuccess: fetchData });
  }, [openModal, fetchData]);

  const handleRemoveModalClick = useCallback(async (modalKey, displayName) => {
    if (!window.confirm(`Are you sure you want to remove the configuration for modal "${displayName}" (${modalKey})?`)) return;
    setModalStatusMessage({ message: `Removing modal ${modalKey}...`, type: "info" });
    try {
      await deleteModalConfiguration(modalKey);
      setModalStatusMessage({ message: `Successfully removed modal configuration for ${modalKey}.`, type: "success" });
      fetchData();
    } catch (err) {
      console.error(`[ModalManagementPage] Error removing modal ${modalKey}:`, err);
      setModalStatusMessage({ message: `Error removing modal ${modalKey}: ${err.message}`, type: "error" });
    }
  }, [fetchData]);

  const handleViewModalClick = useCallback((modalConfig) => {
    openModal("ViewModalDetails", { modalData: modalConfig });
  }, [openModal]);

  // Calculate statistics
  const totalModals = modals.length;
  const reactModals = modals.filter(m => !m.is_legacy).length;
  const legacyModals = modals.filter(m => m.is_legacy).length;
  const uniquePages = new Set(modals.map(m => m.target_page_prefix)).size;

  // Group modals by page for better organization
  const modalsByPage = modals.reduce((acc, modal) => {
    const pagePrefix = modal.target_page_prefix || 'Unknown';
    const pageName = getPageName(pagePrefix);
    
    if (!acc[pagePrefix]) {
      acc[pagePrefix] = {
        pageName,
        modals: []
      };
    }
    acc[pagePrefix].modals.push(modal);
    return acc;
  }, {});

  if (!isSettingsInitialized || modalLoading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "300px" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Modal Management Console...</div>
        </div>
      </div>
    );
  }

  if (modalError && !modals.length) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-exclamation-triangle fs-1 text-warning mb-3 d-block"></i>
        <h4>Error Loading Modal Data</h4>
        <p className="text-muted">{modalError.message}</p>
        <Button variant="primary" onClick={fetchData}>
          <i className="bi bi-arrow-clockwise me-2"></i>Retry
        </Button>
      </div>
    );
  }

  return (
    <div
      style={{
        "--primary-color": "#FFA500",
        "--secondary-color": "#FF8C00",
        "--text-color": "#1f2937",
        "--bg-color": "#f9fafb",
        "--card-bg": "#ffffff",
        "--border-color": "#e5e7eb",
        marginTop: "2rem",
        paddingTop: "1rem",
        paddingLeft: "2rem",
        paddingRight: "2rem",
        position: "relative",
        zIndex: 1,
      }}
    >
      <style>{`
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
          background: #FFA500;
          color: black;
          border-radius: 8px 8px 0 0;
        }
        .form-label {
          font-weight: 500;
          color: var(--text-color);
          margin-bottom: 8px;
        }
        .btn-primary {
          background: #FFA500;
          border-color: #FF8C00;
          color: #000000 !important;
        }
        .btn-primary:hover {
          background: #FF8C00;
          border-color: #FF8C00;
          color: #000000 !important;
        }
        /* Ensure all text is black */
        * {
          color: #000000 !important;
        }
        .text-muted {
          color: #6c757d !important;
        }
        .text-primary {
          color: #FFA500 !important;
        }
        .text-success {
          color: #28a745 !important;
        }
        .text-warning {
          color: #ffc107 !important;
        }
        .text-info {
          color: #17a2b8 !important;
        }
        .text-danger {
          color: #dc3545 !important;
        }
        .modal-body, .modal-header, .modal-footer {
          color: #000000 !important;
        }
        .form-control, .form-select {
          color: #000000 !important;
        }
        .table {
          color: #000000 !important;
        }
        .accordion-body {
          color: #000000 !important;
        }
        /* Lighten Bootstrap badge backgrounds for better readability */
        .badge.bg-secondary {
          background-color: #d6d8db !important;
        }
        .badge.bg-info {
          background-color: #b3e5fc !important;
        }
        .badge.bg-success {
          background-color: #c8e6c9 !important;
        }
        .badge.bg-warning {
          background-color: #fff3cd !important;
        }
      `}</style>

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
            <i className="bi bi-window-stack me-2"></i>Modal Management Console
          </h4>
          <p className="mb-0 text-muted small">
            Manage and configure application modal components across all disciplines
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button
            variant="outline-primary"
            title="Refresh modal data"
            onClick={fetchData}
            disabled={modalLoading}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            {modalLoading ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button
            variant="primary"
            title="Add a new modal configuration"
            onClick={handleAddNewModalClick}
            disabled={modalLoading}
          >
            <i className="bi bi-plus-circle me-2"></i>New Modal
          </Button>
        </div>
      </div>

      {/* Status Messages */}
      {modalStatusMessage.message && (
        <Alert
          variant={modalStatusMessage.type === 'error' ? 'danger' : modalStatusMessage.type}
          dismissible
          onClose={() => setModalStatusMessage({ message: "", type: "info" })}
          className="mb-4"
        >
          {modalStatusMessage.message}
        </Alert>
      )}

      {/* Quick Stats Summary */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-window-stack fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Modals</h6>
            <h4 className="mb-0 text-primary">{totalModals}</h4>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-collection fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">Disciplines</h6>
            <h4 className="mb-0 text-info">{uniquePages}</h4>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">React Modals</h6>
            <h4 className="mb-0 text-success">{reactModals}</h4>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-exclamation-triangle fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Legacy Modals</h6>
            <h4 className="mb-0 text-warning">{legacyModals}</h4>
          </div>
        </Col>
      </Row>

      {/* Modal Type Summary */}
      <Row className="g-4 mb-4">
        <Col md={12}>
          <div className="settings-card p-4">
            <h5 className="mb-3">
              <i className="bi bi-pie-chart me-2"></i>Modal Types Distribution
            </h5>
            <Row className="g-3">
              {(() => {
                const typeCount = modals.reduce((acc, modal) => {
                  const type = modal.is_legacy ? 'Legacy' : 'React';
                  acc[type] = (acc[type] || 0) + 1;
                  return acc;
                }, {});

                return Object.entries(typeCount).map(([type, count]) => (
                  <Col md={6} key={type}>
                    <div className="text-center p-3 border rounded">
                      <i className={`${type === 'React' ? 'bi-check-circle text-success' : 'bi-exclamation-triangle text-warning'} fs-3 mb-2 d-block`}></i>
                      <h6 className="mb-1">{type} Modals</h6>
                      <Badge bg={type === 'React' ? 'success' : 'warning'}>
                        {count} modal{count !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                  </Col>
                ));
              })()}
            </Row>
          </div>
        </Col>
      </Row>

      {/* Modal Configurations by Discipline */}
      <Accordion defaultActiveKey="0" className="mb-4">
        <Accordion.Item eventKey="0" className="settings-card">
          <Accordion.Header>
            <h5 className="mb-0" style={{ textAlign: "center", width: "100%" }}>
              <i className="bi bi-list-ul me-2"></i>Modal Configurations by Discipline
            </h5>
          </Accordion.Header>
          <Accordion.Body>
            {modalLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" role="status" className="mb-3" />
                <div>Loading modal configurations...</div>
              </div>
            ) : modalError ? (
              <div className="text-center py-4">
                <i className="bi bi-exclamation-triangle fs-1 text-warning mb-3 d-block"></i>
                <p className="text-danger">Error loading modal data: {modalError.message}</p>
                <Button variant="outline-primary" onClick={fetchData}>
                  <i className="bi bi-arrow-clockwise me-2"></i>Retry
                </Button>
              </div>
            ) : !modals || modals.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-window-stack fs-1 text-muted mb-3 d-block"></i>
                <p className="text-muted">No modal configurations found.</p>
                <Button variant="primary" onClick={handleAddNewModalClick}>
                  <i className="bi bi-plus-circle me-2"></i>Add First Modal
                </Button>
              </div>
            ) : (
              <Row className="g-3">
                {Object.entries(modalsByPage)
                  .sort(([a, aData], [b, bData]) => aData.pageName.localeCompare(bData.pageName))
                  .map(([pagePrefix, pageData]) => (
                    <Col key={pagePrefix} md={6} lg={4}>
                      <Card className="h-100">
                        <Card.Header className="d-flex justify-content-between align-items-center">
                          <div>
                            <strong>{pageData.pageName}</strong>
                            <Badge bg="secondary" className="mt-1 small">
                              {pageData.modals.length} modal{pageData.modals.length !== 1 ? 's' : ''}
                            </Badge>
                          </div>
                        </Card.Header>
                        <Card.Body>
                          <div className="d-flex flex-column gap-2">
                            {pageData.modals.map((modal) => (
                              <div
                                key={modal.id}
                                className="d-flex justify-content-between align-items-start p-2 border rounded"
                                style={{ backgroundColor: "#f8f9fa" }}
                              >
                                <div className="flex-grow-1">
                                  <div className="fw-bold small">{modal.display_name}</div>
                                  <div className="small text-muted mb-1">
                                    State: <code>{modal.target_state || "N/A"}</code>
                                  </div>
                                  <div className="small text-muted mb-2">
                                    Key: <code>{modal.modal_key}</code>
                                  </div>
                                  <Badge
                                    bg={modal.is_legacy ? "warning" : "success"}
                                    className="small"
                                  >
                                    {modal.is_legacy ? "Legacy" : "React"}
                                  </Badge>
                                </div>
                                <div className="d-flex flex-column gap-1 ms-2">
                                  <Button
                                    variant="outline-info"
                                    size="sm"
                                    title="View details"
                                    onClick={() => handleViewModalClick(modal)}
                                    style={{ fontSize: "10px", padding: "0.2rem 0.4rem" }}
                                  >
                                    <i className="bi bi-eye"></i>
                                  </Button>
                                  <Button
                                    variant="outline-primary"
                                    size="sm"
                                    title="Edit configuration"
                                    onClick={() => handleEditModalClick(modal)}
                                    disabled={modal.is_legacy}
                                    style={{ fontSize: "10px", padding: "0.2rem 0.4rem" }}
                                  >
                                    <i className="bi bi-pencil"></i>
                                  </Button>
                                  <Button
                                    variant="outline-warning"
                                    size="sm"
                                    title="Duplicate/Move"
                                    onClick={() => handleDuplicateModalClick(modal)}
                                    disabled={modal.is_legacy}
                                    style={{ fontSize: "10px", padding: "0.2rem 0.4rem" }}
                                  >
                                    <i className="bi bi-files"></i>
                                  </Button>
                                  <Button
                                    variant="outline-danger"
                                    size="sm"
                                    title="Delete configuration"
                                    onClick={() => handleRemoveModalClick(modal.modal_key, modal.display_name)}
                                    disabled={modal.is_legacy}
                                    style={{ fontSize: "10px", padding: "0.2rem 0.4rem" }}
                                  >
                                    <i className="bi bi-trash"></i>
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
              </Row>
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      {/* Generate Modal Form Section */}
      <GenerateModalForm existingModals={modals} />

      {/* Accordion Component */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}
    </div>
  );
};

// Wrap the main component in the provider and suspense for lazy loading modals
const ModalManagementPageWithProvider = () => (
  <AppModalProvider>
    <Suspense fallback={<div>Loading Modal Component...</div>}>
      <ModalManagementPage />
    </Suspense>
  </AppModalProvider>
);

export default ModalManagementPageWithProvider;
