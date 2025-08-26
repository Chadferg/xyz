/**
 * Procurement Page Component - Based on 00435 architecture pattern
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from "@components/modal/hooks/00170-useModal.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { createDocumentChatbot } from '@components/chatbots/chatbotService.js';

// Import page-specific CSS
import "../../../common/css/pages/01900-procurement/01900-pages-style.css";

const ProcurementPageComponent = () => {
  const [currentState, setCurrentState] = useState("agents"); // Default to agents
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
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

    return () => {
      // Cleanup function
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
    console.log("[ProcurementPage] State change completed to:", newState);
  };

  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ProcurementPage] Attempting to open modal: ${modalId}`);
    console.log(`[ProcurementPage] Modal Props:`, modalProps);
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
                {/* --- Working Procurement Details Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("WorkingProcurementDetailsModal", {
                      modalTitle: "Working Procurement Details",
                      triggerPage: "01900-procurement",
                    })
                  }
                >
                  💰 Working Procurement
                </button>
                {/* --- Procurement Comparison Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("ProcurementComparisonModal", {
                      modalTitle: "Procurement Comparison Analysis",
                      triggerPage: "01900-procurement",
                    })
                  }
                >
                  📈 Procurement Comparison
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

      {/* Procurement Chatbot - Using standardized 00435-style chatbot */}
      <div className="document-chatbot-container-wrapper" style={{
        position: 'fixed',
        bottom: '70px',
        right: '20px',
        zIndex: 5999,
        visibility: 'visible',
        opacity: 1,
        width: 'auto',
        height: 'auto'
      }}>
        {createDocumentChatbot({
          pageId: "01900-procurement",
          disciplineCode: "01900", // Use proper discipline code
          userId: "demo-user-001",
          title: "Procurement Documents",
          welcomeMessage: "Ask me anything about your procurement documents. I can help you find information, summarize content, and answer questions about your uploaded files.",
          exampleQueries: [
            "What suppliers were added today?",
            "Find contracts with specific terms",
            "Summarize the latest procurement documents",
            "Show me all vendor agreements from this month"
          ],
          autoFocus: false,
          theme: {
            primary: "#FF8C00",
            secondary: "#FFA500",
            accent: "#FF4500",
            background: "#FFF8F0",
            border: "#FFE8CC",
            text: "#333",
            welcome: "#8B4513"
          }
        })}
      </div>
    </div>
  );
};

export default ProcurementPageComponent;
