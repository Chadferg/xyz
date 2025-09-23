/**
 * Procurement Page Component - Based on 00435 architecture pattern
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from "@components/modal/hooks/00170-useModal.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import ChatbotBase from "../../../components/chatbots/base/ChatbotBase.js";
import "../../../components/chatbots/base/chatbot-base.css";
import { agentConfigurations, stateConfigurations } from './chatbots/01900-agent-configs.js';

// Import page-specific CSS
import "../../../common/css/pages/01900-procurement/01900-pages-style.css";

// Import and initialize the supplier analysis agent
import SupplierAnalysisAgent from './agents/01900-supplier-analysis-agent.js';

// Import new supplier/consultant modals
import "./modals/01900-SupplierSetupModal.js";
import "./modals/01900-WorkingSupplierDetailsModal.js";

const ProcurementPageComponent = () => {
  const [currentState, setCurrentState] = useState("agents"); // Default to agents
  const [activeAgent, setActiveAgent] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [supplierAgent, setSupplierAgent] = useState(null);
  const { openModal } = useModal();

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ProcurementPage] useEffect init started.");

      try {
        console.log("[ProcurementPage] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[ProcurementPage] AFTER settingsManager.initialize()");
        console.log("[ProcurementPage] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[ProcurementPage] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error(
          "[ProcurementPage] Error during settings initialization:",
          error
        );
        console.error("[ProcurementPage] Error Name:", error?.name);
        console.error("[ProcurementPage] Error Message:", error?.message);
        console.error("[ProcurementPage] Error Stack:", error?.stack);
        setIsSettingsInitialized(true);
      }
    };

    console.log("[ProcurementPage] Calling init() function...");
    init();
    console.log("[ProcurementPage] Called init() function.");

    // Initialize supplier analysis agent
    const initializeAgent = async () => {
      try {
        const agent = new SupplierAnalysisAgent({
          pageId: '01900',
          disciplineCode: 'PROCUREMENT',
          userId: 'demo-user-001'
        });
        await agent.initialize();
        setSupplierAgent(agent);
        console.log("[ProcurementPage] Supplier analysis agent initialized");
      } catch (error) {
        console.error("[ProcurementPage] Failed to initialize supplier analysis agent:", error);
      }
    };

    initializeAgent();

    return () => {
      // Cleanup function
      if (supplierAgent) {
        supplierAgent.reset();
      }
    };
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleStateChange = (newState) => {
    console.log("[ProcurementPage] State button clicked:", newState);
    console.log("[ProcurementPage] Current state before change:", currentState);

    setCurrentState(newState);
    // Reset active agent when changing states
    if (newState !== 'agents') {
      setActiveAgent(null);
    }
    console.log("[ProcurementPage] State change completed to:", newState);
  };

  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ProcurementPage] Attempting to open modal: ${modalId}`);
    console.log(`[ProcurementPage] Modal Props:`, modalProps);
    
    // Set active agent for agent state
    if (currentState === 'agents') {
      const agentMap = {
        'ContactScraperModal': 'supplier-analysis',
        'ProcurementReportGeneratorModal': 'report-generation'
      };
      setActiveAgent(agentMap[modalId]);
    }
    
    openModal(modalId, modalProps);
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path for procurement
  const backgroundImagePath = getThemedImagePath("01900.png");

  return (
    <div
      className="procurement-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: "cover",
        backgroundPosition: "center bottom",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Main Layout Structure */}
      <div
        className="content-wrapper"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          flex: 1,
        }}
      >
        {/* Navigation Container - Procurement specific */}
        <div className="A-01900-navigation-container">
          <div className="A-01900-nav-row">
            {/* State Buttons */}
            <button
              type="button"
              className={`state-button ${currentState === "agents" ? "active" : ""}`}
              onClick={() => handleStateChange("agents")}
            >
              Agents
            </button>
            <button
              type="button"
              className={`state-button ${currentState === "upserts" ? "active" : ""}`}
              onClick={() => handleStateChange("upserts")}
            >
              Upserts
            </button>
            <button
              type="button"
              className={`state-button ${currentState === "workspace" ? "active" : ""}`}
              onClick={() => handleStateChange("workspace")}
            >
              Workspace
            </button>
          </div>
          <button className="nav-button primary">Procurement</button>
        </div>

        {/* Modal Button Container - Using dynamic grid system */}
        <div className="content-wrapper-centered">
          <div
            className={`A-01900-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action Buttons based on state - Procurement specific */}
            {currentState === "agents" && (
              <>
                {/* --- Populate Tenders via API Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("PopulateTendersModal", {
                      modalTitle: "Populate Tenders via API",
                      triggerPage: "01900-procurement",
                    })
                  }
                >
                  📡 Populate Tenders via API
                </button>
                {/* --- Supplier Scraper Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("ContactScraperModal", {
                      modalTitle: "Supplier Scraper",
                      triggerPage: "01900-procurement",
                    })
                  }
                >
                  📇 Supplier Scraper
                </button>
                {/* --- Procurement Report Generator Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("ProcurementReportGeneratorModal", {
                      modalTitle: "Report Generator",
                      triggerPage: "01900-procurement",
                    })
                  }
                >
                  📊 Report Generator
                </button>
              </>
            )}
            {currentState === "upserts" && (
              <>
                {/* --- Upload Files Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("UpsertFileModal", {
                      modalTitle: "Upload Files",
                      triggerPage: "01900-procurement",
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
                      triggerPage: "01900-procurement",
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
                      triggerPage: "01900-procurement",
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
                      triggerPage: "01900-procurement",
                    })
                  }
                >
                  ⚙️ Advanced/Bulk
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                {/* --- Supplier Setup Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("SupplierSetupModal", {
                      modalTitle: "Supplier/Consultant Setup",
                      triggerPage: "01900-procurement",
                    })
                  }
                >
                  📝 Supplier/Consultant Setup
                </button>
                {/* --- Working Supplier Details Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("WorkingSupplierDetailsModal", {
                      modalTitle: "Working Supplier/Consultant Details",
                      triggerPage: "01900-procurement",
                    })
                  }
                >
                  👷 Working Supplier/Consultant
                </button>
                {/* --- Procurement Dashboard Setup Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("ProcurementDashboardSetupModal", {
                      modalTitle: "Dashboard Setup",
                      triggerPage: "01900-procurement",
                    })
                  }
                >
                  📊 Dashboard Setup
                </button>
                {/* --- Scope of Work Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => {
                    console.log("[ProcurementPage] Opening ScopeOfWorkModal");
                    handleOpenModal("01900-ScopeOfWorkModal", {
                      modalTitle: "Scope of Work Management",
                      triggerPage: "01900-procurement",
                    });
                  }}
                >
                  📋 Scope of Work
                </button>
              </>
            )}
          </div>
        </div>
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

      {/* Dynamic Chatbot Rendering */}
      {(() => {
        if (!currentState) return null;
        
        let config;
        let chatbotProps = {
          pageId: "01900-procurement",
          disciplineCode: "01900", 
          userId: "demo-user-001",
          enableCitations: true
        };
        
        if (currentState === 'agents' && activeAgent) {
          // Agent-specific chatbot based on modal button clicked
          config = agentConfigurations[activeAgent];
          if (config) {
            chatbotProps = {
              ...chatbotProps,
              chatType: config.chatType,
              title: config.title,
              welcomeMessage: config.welcomeMessage,
              exampleQueries: config.exampleQueries,
              theme: config.theme
            };
          }
        } else if (currentState === 'upserts') {
          // Upsert-specific chatbot
          config = stateConfigurations.upsert;
          chatbotProps = {
            ...chatbotProps,
            chatType: config.chatType,
            title: config.title, 
            welcomeMessage: config.welcomeMessage,
            exampleQueries: config.exampleQueries,
            theme: config.theme,
            enableDocumentCount: true
          };
        } else if (currentState === 'workspace') {
          // Workspace-specific chatbot
          config = stateConfigurations.workspace;
          chatbotProps = {
            ...chatbotProps,
            chatType: config.chatType,
            title: config.title,
            welcomeMessage: config.welcomeMessage, 
            exampleQueries: config.exampleQueries,
            theme: config.theme
          };
        }
        
        return config ? <ChatbotBase {...chatbotProps} /> : null;
      })()}
    </div>
  );
};

export default ProcurementPageComponent;
