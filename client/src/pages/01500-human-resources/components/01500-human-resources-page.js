import React, { useState, useEffect } from "react";
import {
  Card,
  Button,
  Row,
  Col,
  Tabs,
  Tab,
  Spinner,
  Alert
} from "react-bootstrap";

// MANDATORY: Core imports for ALL pages
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Import the CV Processing component
import CVProcessingAgent from "./01500-cv-processing-agent.js";

// Page-specific CSS
import "../css/01500-hr-page-style.css";

const HumanResourcesPage = () => {
  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [activeTab, setActiveTab] = useState("cv-processing");
  
  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("[HumanResourcesPage] Component mounting - setting title and initializing settings");
    document.title = "Human Resources - CV Processing & Recruitment";
    
    // Set page name for Accordion system
    window.pageName = "01500-human-resources";

    const initSettings = async () => {
      try {
        console.log("[HumanResourcesPage] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[HumanResourcesPage] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[HumanResourcesPage] Settings manager initialized");
        try {
          await settingsManager.applySettings();
          console.log("[HumanResourcesPage] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[HumanResourcesPage] Could not apply settings, using defaults:",
            applyError
          );
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[HumanResourcesPage] Error initializing settings:", {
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
      console.log("[HumanResourcesPage] Component unmounting");
      window.pageName = null;
    };
  }, []);

  return (
    <div className="page-container">
      {/* Page Content */}
      <div className="content-wrapper">
        <Card className="page-card">
          <Card.Header 
            style={{ 
              background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)",
              borderLeft: "4px solid #FFA500"
            }}
          >
            <div className="d-flex align-items-center">
              <i className="bi bi-people-fill me-3" style={{ color: "#FFA500", fontSize: "1.5rem" }}></i>
              <div>
                <h3 className="mb-0" style={{ color: "#333", fontWeight: "600" }}>Human Resources</h3>
                <p className="mb-0 text-muted small">
                  Comprehensive candidate evaluation and hiring management system
                </p>
              </div>
            </div>
          </Card.Header>
          <Card.Body className="p-0">
            <Tabs
              id="hr-tabs"
              activeKey={activeTab}
              onSelect={(k) => setActiveTab(k)}
              className="border-bottom"
            >
              <Tab eventKey="cv-processing" title={
                <span>
                  <i className="bi bi-file-person me-2"></i>CV Processing
                </span>
              }>
                <div className="p-3">
                  <CVProcessingAgent />
                </div>
              </Tab>
              
              <Tab eventKey="employee-records" title={
                <span>
                  <i className="bi bi-person-badge me-2"></i>Employee Records
                </span>
              }>
                <div className="p-4 text-center">
                  <i className="bi bi-person-badge fs-1 text-muted mb-3 d-block"></i>
                  <h5 className="text-muted">Employee Records</h5>
                  <p className="text-muted">Employee records management system coming soon.</p>
                  <Button 
                    variant="outline-primary"
                    style={{ 
                      backgroundColor: "#FFA500", 
                      borderColor: "#FFA500", 
                      color: "#000000",
                      fontWeight: "500"
                    }}
                    disabled
                  >
                    <i className="bi bi-plus-circle me-2"></i>Add Employee Record
                  </Button>
                </div>
              </Tab>
              
              <Tab eventKey="performance" title={
                <span>
                  <i className="bi bi-graph-up me-2"></i>Performance
                </span>
              }>
                <div className="p-4 text-center">
                  <i className="bi bi-graph-up fs-1 text-muted mb-3 d-block"></i>
                  <h5 className="text-muted">Performance Management</h5>
                  <p className="text-muted">Performance evaluation and management tools coming soon.</p>
                  <Button 
                    variant="outline-primary"
                    style={{ 
                      backgroundColor: "#FFA500", 
                      borderColor: "#FFA500", 
                      color: "#000000",
                      fontWeight: "500"
                    }}
                    disabled
                  >
                    <i className="bi bi-clipboard-check me-2"></i>Create Evaluation
                  </Button>
                </div>
              </Tab>
              
              <Tab eventKey="training" title={
                <span>
                  <i className="bi bi-mortarboard me-2"></i>Training
                </span>
              }>
                <div className="p-4 text-center">
                  <i className="bi bi-mortarboard fs-1 text-muted mb-3 d-block"></i>
                  <h5 className="text-muted">Training & Development</h5>
                  <p className="text-muted">Training programs and development tracking coming soon.</p>
                  <Button 
                    variant="outline-primary"
                    style={{ 
                      backgroundColor: "#FFA500", 
                      borderColor: "#FFA500", 
                      color: "#000000",
                      fontWeight: "500"
                    }}
                    disabled
                  >
                    <i className="bi bi-plus-circle me-2"></i>Schedule Training
                  </Button>
                </div>
              </Tab>
              
              <Tab eventKey="policies" title={
                <span>
                  <i className="bi bi-file-text me-2"></i>Policies
                </span>
              }>
                <div className="p-4 text-center">
                  <i className="bi bi-file-text fs-1 text-muted mb-3 d-block"></i>
                  <h5 className="text-muted">HR Policies</h5>
                  <p className="text-muted">Human resources policies and procedures coming soon.</p>
                  <Button 
                    variant="outline-primary"
                    style={{ 
                      backgroundColor: "#FFA500", 
                      borderColor: "#FFA500", 
                      color: "#000000",
                      fontWeight: "500"
                    }}
                    disabled
                  >
                    <i className="bi bi-plus-circle me-2"></i>Add Policy
                  </Button>
                </div>
              </Tab>
            </Tabs>
          </Card.Body>
        </Card>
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

export default HumanResourcesPage;
