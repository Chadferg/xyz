/**
 * Finance Page Component - Based on 00435 architecture pattern
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from "@components/modal/hooks/00170-useModal.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import FinancialChatbot from "./chatbots/01210-financial-chatbot.js";

// Import page-specific CSS
import "../../../common/css/pages/01200-finance/01200-pages-style.css";

const FinancePageComponent = () => {
  const [currentState, setCurrentState] = useState("agents"); // Default to agents
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal();

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[FinancePage] useEffect init started.");

      try {
        console.log("[FinancePage] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[FinancePage] AFTER settingsManager.initialize()");
        console.log("[FinancePage] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[FinancePage] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error(
          "[FinancePage] Error during settings initialization:",
          error
        );
        console.error("[FinancePage] Error Name:", error?.name);
        console.error("[FinancePage] Error Message:", error?.message);
        console.error("[FinancePage] Error Stack:", error?.stack);
        setIsSettingsInitialized(true);
      }
    };

    console.log("[FinancePage] Calling init() function...");
    init();
    console.log("[FinancePage] Called init() function.");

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
    console.log("[FinancePage] State button clicked:", newState);
    console.log("[FinancePage] Current state before change:", currentState);

    setCurrentState(newState);
    console.log("[FinancePage] State change completed to:", newState);
  };

  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[FinancePage] Attempting to open modal: ${modalId}`);
    console.log(`[FinancePage] Modal Props:`, modalProps);
    openModal(modalId, modalProps);
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path for finance
  const backgroundImagePath = getThemedImagePath("01200.png");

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
        {/* Navigation Container - Finance specific */}
        <div className="A-01200-navigation-container">
          <div className="A-01200-nav-row">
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
          <button className="nav-button primary">Financial Management</button>
        </div>

        {/* Modal Button Container - Using dynamic grid system */}
        <div className="content-wrapper-centered">
          <div
            className={`A-01200-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action Buttons based on state - Finance specific */}
            {currentState === "agents" && (
              <>
                {/* --- Financial AI Analysis Button --- */}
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
                {/* --- Financial Report Generator Button --- */}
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
            {currentState === "upserts" && (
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
            {currentState === "workspace" && (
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
        </div>
      </div>

      {/* Financial Chatbot - Finance specific */}
      <div
        className="financial-chatbot-container-wrapper"
        style={{
          position: "fixed",
          bottom: "70px",
          right: "20px",
          zIndex: 5999,
          visibility: "visible",
          opacity: 1,
          width: "auto",
          height: "auto",
        }}
      >
        <FinancialChatbot
          pageId="01200"
          disciplineCode="finance"
          userId="demo-user"
          title="Finance Assistant"
          themeColor="#FF8C00"
        />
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
    </div>
  );
};

export default FinancePageComponent;
