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
  Tabs,
  Tab,
  OverlayTrigger,
  Popover,
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { useModal } from "@components/modal/hooks/00170-useModal.js";

// Import page-specific components
import FinancialChatbot from "./chatbots/01210-financial-chatbot.js";
import StateNavigation from "./01200-state-navigation.js";

// Import CSS
import "../../../common/css/pages/01200-finance/01200-pages-style.css";

const FinancePageComponent = () => {
  // Core state management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [activeState, setActiveState] = useState("agents"); // Default to agents
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);

  // Financial document states
  const [documents, setDocuments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [showDocumentModal, setShowDocumentModal] = useState(false);

  // AI processing states
  const [aiProcesses, setAiProcesses] = useState([]);
  const [activeAIProcesses, setActiveAIProcesses] = useState([]);

  // Financial data states
  const [financialSummary, setFinancialSummary] = useState({
    totalInvoices: 0,
    processedInvoices: 0,
    pendingInvoices: 0,
    totalAmount: 0,
    monthlySpending: 0,
    pendingPayments: 0,
  });

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        console.log("[01200-Finance] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[01200-Finance] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[01200-Finance] Settings manager initialized");
        try {
          await settingsManager.applySettings();
          console.log("[01200-Finance] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[01200-Finance] Could not apply settings, using defaults:",
            applyError
          );
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[01200-Finance] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        setIsSettingsInitialized(true);
      }
    };
    initSettings();
  }, []);

  // Load financial data
  useEffect(() => {
    const loadFinancialData = async () => {
      try {
        setIsLoading(true);
        // TODO: Replace with actual Supabase calls
        // Mock data for demonstration
        const mockSummary = {
          totalInvoices: 156,
          processedInvoices: 142,
          pendingInvoices: 14,
          totalAmount: 2450000,
          monthlySpending: 485000,
          pendingPayments: 125000,
        };

        setFinancialSummary(mockSummary);
        setIsLoading(false);
      } catch (error) {
        console.error("[01200-Finance] Error loading financial data:", error);
        setError("Failed to load financial data");
        setIsLoading(false);
      }
    };

    if (isSettingsInitialized) {
      loadFinancialData();
    }
  }, [isSettingsInitialized]);

  // Set page title
  useEffect(() => {
    document.title = "Finance Management - ConstructAI";
    return () => {
      console.log("[01200-Finance] Component unmounting");
    };
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    // Always make the container visible after initial load
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // AI Tools Configuration for Financial Analysis
  const aiToolsConfig = [
    {
      id: "invoice-analyzer",
      name: "Invoice Analyzer",
      description: "AI-powered invoice processing and data extraction",
      icon: "bi-file-earmark-text",
      category: "analysis",
      enabled: true,
    },
    {
      id: "expense-tracker",
      name: "Expense Tracker",
      description: "Automated expense categorization and analysis",
      icon: "bi-graph-up",
      category: "tracking",
      enabled: true,
    },
    {
      id: "payment-reconciler",
      name: "Payment Reconciler",
      description: "Automated payment matching and reconciliation",
      icon: "bi-check2-circle",
      category: "reconciliation",
      enabled: true,
    },
    {
      id: "financial-reporter",
      name: "Financial Reporter",
      description: "Generate comprehensive financial reports",
      icon: "bi-file-earmark-bar-graph",
      category: "reporting",
      enabled: true,
    },
  ];

  const handleActivateAITool = useCallback((toolId, item) => {
    const newProcess = {
      id: Date.now(),
      toolId,
      itemId: item?.id || "general",
      status: "processing",
      progress: 0,
      startTime: new Date(),
    };

    setActiveAIProcesses((prev) => [...prev, newProcess]);

    // Add toast notification
    addToast({
      variant: "info",
      message: `Started ${aiToolsConfig.find((t) => t.id === toolId)?.name || toolId}`,
    });

    // Simulate progress
    const interval = setInterval(() => {
      setActiveAIProcesses((prev) =>
        prev.map((process) =>
          process.id === newProcess.id
            ? { ...process, progress: Math.min(process.progress + 10, 100) }
            : process
        )
      );
    }, 500);

    // Complete after 5 seconds
    setTimeout(() => {
      clearInterval(interval);
      setActiveAIProcesses((prev) =>
        prev.filter((p) => p.id !== newProcess.id)
      );
      addToast({
        variant: "success",
        message: `Completed ${aiToolsConfig.find((t) => t.id === toolId)?.name || toolId}`,
      });
    }, 5000);
  }, []);

  // Toast management
  const addToast = useCallback((toast) => {
    const newToast = {
      id: Date.now(),
      ...toast,
    };
    setToasts((prev) => [...prev, newToast]);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 5000);
  }, []);

  // Get the themed background image path - using single image like 00435
  const backgroundImagePath = getThemedImagePath("01200.png");

  // State-specific content rendering
  const renderAgentsContent = () => (
    <div className="agents-content">
      {/* Agent Buttons Grid - Matching 00435 styling */}
      <div
        className="modal-button-container visible"
        style={{ 
          backgroundColor: "transparent",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          padding: "1rem",
          margin: "1rem",
          justifyContent: "center",
          justifyItems: "center"
        }}
      >
        {aiToolsConfig.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className="modal-trigger-button"
            disabled={!tool.enabled}
            onClick={() => handleActivateAITool(tool.id)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 24px",
              minWidth: "200px",
              textAlign: "center",
            }}
          >
            <i className={`${tool.icon} me-2`}></i>
            {tool.name}
          </button>
        ))}
      </div>

      {/* Active AI Processes */}
      {activeAIProcesses.length > 0 && (
        <Card className="mt-4">
          <Card.Header>
            <h5 className="mb-0">Active AI Processes</h5>
          </Card.Header>
          <Card.Body>
            {activeAIProcesses.map((process) => {
              const tool = aiToolsConfig.find((t) => t.id === process.toolId);
              return (
                <div key={process.id} className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span>{tool?.name || process.toolId}</span>
                    <Badge bg="info">{process.progress}%</Badge>
                  </div>
                  <ProgressBar now={process.progress} animated />
                </div>
              );
            })}
          </Card.Body>
        </Card>
      )}
    </div>
  );

  const renderUpsertContent = () => (
    <div className="upsert-content">
      <Row className="mb-4">
        <Col>
          <h4 className="mb-3">Document Upload & Management</h4>
          <p className="text-muted">
            Upload and process financial documents using various methods
          </p>
        </Col>
      </Row>

      {/* Upsert Buttons Grid - Matching 00435 styling */}
      <div
        className="modal-button-container visible"
        style={{ 
          backgroundColor: "transparent",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          padding: "1rem",
          margin: "1rem",
          justifyContent: "center",
          justifyItems: "center"
        }}
      >
        <button
          type="button"
          className="modal-trigger-button"
          onClick={() =>
            handleOpenModal("UpsertFileModal", {
              modalTitle: "Upload Files",
              triggerPage: "01200-finance",
            })
          }
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "12px 24px",
            minWidth: "200px",
            textAlign: "center",
          }}
        >
          <i className="bi bi-file-earmark-arrow-up me-2"></i>
          📄 Upload Files
        </button>
        <button
          type="button"
          className="modal-trigger-button"
          onClick={() =>
            handleOpenModal("UpsertUrlModal", {
              modalTitle: "Import from URL",
              triggerPage: "01200-finance",
            })
          }
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "12px 24px",
            minWidth: "200px",
            textAlign: "center",
          }}
        >
          <i className="bi bi-link-45deg me-2"></i>
          🌐 Import from URL
        </button>
        <button
          type="button"
          className="modal-trigger-button"
          onClick={() =>
            handleOpenModal("UpsertCloudModal", {
              modalTitle: "Cloud Import",
              triggerPage: "01200-finance",
            })
          }
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "12px 24px",
            minWidth: "200px",
            textAlign: "center",
          }}
        >
          <i className="bi bi-cloud-arrow-up me-2"></i>
          ☁️ Cloud Import
        </button>
        <button
          type="button"
          className="modal-trigger-button"
          onClick={() =>
            handleOpenModal("UpsertUnstructuredModal", {
              modalTitle: "Advanced/Bulk Processing",
              triggerPage: "01200-finance",
            })
          }
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "12px 24px",
            minWidth: "200px",
            textAlign: "center",
          }}
        >
          <i className="bi bi-gear me-2"></i>
          ⚙️ Advanced/Bulk
        </button>
      </div>

      {/* Recent Uploads */}
      <Card>
        <Card.Header>
          <h5 className="mb-0">Recent Uploads</h5>
        </Card.Header>
        <Card.Body>
          <div className="table-responsive">
            <Table hover>
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Type</th>
                  <th>Upload Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>INV-2024-001.pdf</td>
                  <td>Invoice</td>
                  <td>2024-01-15</td>
                  <td>
                    <Badge bg="success">Processed</Badge>
                  </td>
                  <td>
                    <Button variant="outline-primary" size="sm">
                      <i className="bi bi-eye"></i>
                    </Button>
                  </td>
                </tr>
                <tr>
                  <td>EXP-2024-002.pdf</td>
                  <td>Expense Report</td>
                  <td>2024-01-14</td>
                  <td>
                    <Badge bg="warning">Processing</Badge>
                  </td>
                  <td>
                    <Button variant="outline-primary" size="sm">
                      <i className="bi bi-eye"></i>
                    </Button>
                  </td>
                </tr>
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </div>
  );

  const renderWorkspaceContent = () => (
    <div className="workspace-content">
      <Row className="mb-4">
        <Col>
          <h4 className="mb-3">Financial Workspace</h4>
          <p className="text-muted">
            Manage your financial documents and processes
          </p>
        </Col>
      </Row>

      {/* Workspace Buttons Grid - Matching 00435 styling */}
      <div
        className="modal-button-container visible"
        style={{ 
          backgroundColor: "transparent",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          padding: "1rem",
          margin: "1rem",
          justifyContent: "center",
          justifyItems: "center"
        }}
      >
        <button
          type="button"
          className="modal-trigger-button"
          onClick={() =>
            handleOpenModal("FinancialDashboardSetupModal", {
              modalTitle: "Dashboard Setup",
              triggerPage: "01200-finance",
            })
          }
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "12px 24px",
            minWidth: "200px",
            textAlign: "center",
          }}
        >
          <i className="bi bi-layout-wtf me-2"></i>
          📊 Dashboard Setup
        </button>
        <button
          type="button"
          className="modal-trigger-button"
          onClick={() =>
            handleOpenModal("WorkingFinancialDetailsModal", {
              modalTitle: "Working Financial Details",
              triggerPage: "01200-finance",
            })
          }
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "12px 24px",
            minWidth: "200px",
            textAlign: "center",
          }}
        >
          <i className="bi bi-currency-dollar me-2"></i>
          💰 Working Financials
        </button>
        <button
          type="button"
          className="modal-trigger-button"
          onClick={() =>
            handleOpenModal("FinancialComparisonModal", {
              modalTitle: "Financial Comparison Analysis",
              triggerPage: "01200-finance",
            })
          }
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "12px 24px",
            minWidth: "200px",
            textAlign: "center",
          }}
        >
          <i className="bi bi-bar-chart me-2"></i>
          📈 Financial Comparison
        </button>
      </div>

      {/* Quick Actions */}
      <Card className="mt-4">
        <Card.Header>
          <h5 className="mb-0">Quick Actions</h5>
        </Card.Header>
        <Card.Body>
          <div
            className="modal-button-container visible"
            style={{ 
              backgroundColor: "transparent",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
              padding: "1rem",
              margin: "1rem",
              justifyContent: "center",
              justifyItems: "center"
            }}
          >
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("CreateInvoiceModal", {
                  modalTitle: "Create New Invoice",
                  triggerPage: "01200-finance",
                })
              }
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "12px 24px",
                minWidth: "200px",
                textAlign: "center",
              }}
            >
              <i className="bi bi-file-plus me-2"></i>
              📄 Create New Invoice
            </button>
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("ReviewPendingItemsModal", {
                  modalTitle: "Review Pending Items",
                  triggerPage: "01200-finance",
                })
              }
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "12px 24px",
                minWidth: "200px",
                textAlign: "center",
              }}
            >
              <i className="bi bi-journal-check me-2"></i>✅ Review Pending
              Items
            </button>
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("GenerateReportsModal", {
                  modalTitle: "Generate Reports",
                  triggerPage: "01200-finance",
                })
              }
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "12px 24px",
                minWidth: "200px",
                textAlign: "center",
              }}
            >
              <i className="bi bi-graph-up me-2"></i>
              📊 Generate Reports
            </button>
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("ReviewAlertsModal", {
                  modalTitle: "Review Alerts",
                  triggerPage: "01200-finance",
                })
              }
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "12px 24px",
                minWidth: "200px",
                textAlign: "center",
              }}
            >
              <i className="bi bi-exclamation-triangle me-2"></i>
              ⚠️ Review Alerts
            </button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );

  // Modal handler
  const { openModal } = useModal();

  // Logout handler
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // --- Modal Trigger Handlers ---
  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[FinancePage] Attempting to open modal: ${modalId}`);
    console.log(`[FinancePage] Modal Props:`, modalProps);
    openModal(modalId, modalProps);
  };

  if (!isSettingsInitialized) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "100vh" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Finance Module...</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="finance-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: "cover",
        backgroundPosition: "center bottom",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      {/* Accordion Integration */}
      <AccordionProvider>
        <AccordionComponent settingsManager={settingsManager} />
      </AccordionProvider>

      {/* State Navigation */}
      <StateNavigation
        activeState={activeState}
        setActiveState={setActiveState}
      />

      {/* Modal Button Container - Using dynamic grid system */}
      <div
        className={`A-01200-button-container ${isButtonContainerVisible ? "visible" : ""}`}
        style={{ pointerEvents: "auto" }}
      >
        {/* Action Buttons based on state */}
        {activeState === "agents" && (
          <>
            {/* --- Financial AI Agent Buttons --- */}
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("FinancialAIAnalysisModal", {
                  modalTitle: "Financial AI Analysis",
                  triggerPage: "01200-finance",
                })
              }
            >
              🤖 AI Analysis
            </button>
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("FinancialReportGeneratorModal", {
                  modalTitle: "Report Generator",
                  triggerPage: "01200-finance",
                })
              }
            >
              📊 Report Generator
            </button>
          </>
        )}
        {activeState === "upsert" && (
          <>
            {/* --- Upload Files Button --- */}
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("UpsertFileModal", {
                  modalTitle: "Upload Files",
                  triggerPage: "01200-finance",
                })
              }
            >
              📄 Upload Files
            </button>
            {/* --- Import from URL Button --- */}
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("UpsertUrlModal", {
                  modalTitle: "Import from URL",
                  triggerPage: "01200-finance",
                })
              }
            >
              🌐 Import from URL
            </button>
            {/* --- Cloud Import Button --- */}
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("UpsertCloudModal", {
                  modalTitle: "Cloud Import",
                  triggerPage: "01200-finance",
                })
              }
            >
              ☁️ Cloud Import
            </button>
            {/* --- Advanced/Bulk Button --- */}
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("UpsertUnstructuredModal", {
                  modalTitle: "Advanced/Bulk Processing",
                  triggerPage: "01200-finance",
                })
              }
            >
              ⚙️ Advanced/Bulk
            </button>
          </>
        )}
        {activeState === "workspace" && (
          <>
            {/* --- Financial Dashboard Setup Button --- */}
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("FinancialDashboardSetupModal", {
                  modalTitle: "Dashboard Setup",
                  triggerPage: "01200-finance",
                })
              }
            >
              📊 Dashboard Setup
            </button>
            {/* --- Working Financial Details Button --- */}
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("WorkingFinancialDetailsModal", {
                  modalTitle: "Working Financial Details",
                  triggerPage: "01200-finance",
                })
              }
            >
              💰 Working Financials
            </button>
            {/* --- Financial Comparison Button --- */}
            <button
              type="button"
              className="modal-trigger-button"
              onClick={() =>
                handleOpenModal("FinancialComparisonModal", {
                  modalTitle: "Financial Comparison Analysis",
                  triggerPage: "01200-finance",
                })
              }
            >
              📈 Financial Comparison
            </button>
          </>
        )}
      </div>

      {/* Main Content Area */}
      <div className="content-wrapper">
        <Card className="page-card">
          <Card.Header className="d-flex justify-content-between align-items-center">
            <h3>
              {activeState === "agents" && "Financial AI Agents"}
              {activeState === "upsert" && "Document Management"}
              {activeState === "workspace" && "Financial Dashboard"}
            </h3>
            <div className="header-controls">
              <Button
                variant="primary"
                onClick={() => setShowDocumentModal(true)}
                className="me-2"
              >
                <i className="bi bi-plus-circle"></i> New
              </Button>
              <Button variant="outline-secondary">
                <i className="bi bi-search"></i> Search
              </Button>
            </div>
          </Card.Header>
          <Card.Body>
            {isLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" role="status" className="mb-3" />
                <div>Loading financial data...</div>
              </div>
            ) : error ? (
              <Alert variant="danger">{error}</Alert>
            ) : (
              <>
                {/* State-specific content */}
                {activeState === "agents" && renderAgentsContent()}
                {activeState === "upsert" && renderUpsertContent()}
                {activeState === "workspace" && renderWorkspaceContent()}
              </>
            )}
          </Card.Body>
        </Card>
      </div>

      {/* Financial Chatbot Integration */}
      <FinancialChatbot
        pageId="01200"
        disciplineCode="finance"
        userId="demo-user"
        title="Finance Assistant"
        themeColor="#FF8C00"
      />

      {/* Logout Button */}
      <button onClick={handleLogout} className="logout-button" title="Logout">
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

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <Alert
            key={toast.id}
            variant={toast.variant}
            onClose={() => setToasts(toasts.filter((t) => t.id !== toast.id))}
            dismissible
            className="toast-notification"
          >
            {toast.message}
          </Alert>
        ))}
      </div>
    </div>
  );
};

export default FinancePageComponent;
