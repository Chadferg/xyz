/**
 * Chemical Engineering Page Component - Based on 00435 architecture pattern
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from "@components/modal/hooks/00170-useModal.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import Hybrid Chatbot Wrapper
import HybridChatbotWrapper from "@components/chatbots/hybrid/HybridChatbotWrapper";
// Import page-specific CSS
import "../../../common/css/pages/00835-chemical-engineering/00835-pages-style.css";

const ChemicalEngineeringPageComponent = () => {
  const [currentState, setCurrentState] = useState("agents"); // Default to agents
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal();

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ChemicalEngineeringPage] useEffect init started.");

      try {
        console.log("[ChemicalEngineeringPage] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[ChemicalEngineeringPage] AFTER settingsManager.initialize()");
        console.log("[ChemicalEngineeringPage] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[ChemicalEngineeringPage] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error(
          "[ChemicalEngineeringPage] Error during settings initialization:",
          error
        );
        console.error("[ChemicalEngineeringPage] Error Name:", error?.name);
        console.error("[ChemicalEngineeringPage] Error Message:", error?.message);
        console.error("[ChemicalEngineeringPage] Error Stack:", error?.stack);
        setIsSettingsInitialized(true);
      }
    };

    console.log("[ChemicalEngineeringPage] Calling init() function...");
    init();
    console.log("[ChemicalEngineeringPage] Called init() function.");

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
    console.log("[ChemicalEngineeringPage] State button clicked:", newState);
    console.log("[ChemicalEngineeringPage] Current state before change:", currentState);

    setCurrentState(newState);
    console.log("[ChemicalEngineeringPage] State change completed to:", newState);
  };

  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ChemicalEngineeringPage] Attempting to open modal: ${modalId}`);
    console.log(`[ChemicalEngineeringPage] Modal Props:`, modalProps);
    openModal(modalId, modalProps);
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path for chemical engineering
  const backgroundImagePath = getThemedImagePath("00835.png");

  return (
    <div
      className="chemical-engineering-page page-background"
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
        {/* Navigation Container - Chemical Engineering specific */}
        <div className="A-0835-navigation-container">
          <div className="A-0835-nav-row">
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
          <button className="nav-button primary">Chemical Engineering</button>
        </div>

        {/* Modal Button Container - Using dynamic grid system */}
        <div className="content-wrapper-centered">
          <div
            className={`A-0835-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action Buttons based on state - Chemical Engineering specific */}
            {currentState === "agents" && (
              <>
                {/* --- Chemical AI Analysis Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("ChemicalAIAnalysisModal", {
                      modalTitle: "Chemical AI Analysis",
                      triggerPage: "00835-chemical-engineering",
                    })
                  }
                >
                  🤖 AI Analysis
                </button>
                {/* --- Chemical Report Generator Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("ChemicalReportGeneratorModal", {
                      modalTitle: "Report Generator",
                      triggerPage: "00835-chemical-engineering",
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
                      triggerPage: "00835-chemical-engineering",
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
                      triggerPage: "00835-chemical-engineering",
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
                      triggerPage: "00835-chemical-engineering",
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
                      triggerPage: "00835-chemical-engineering",
                    })
                  }
                >
                  ⚙️ Advanced/Bulk
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                {/* --- Chemical Dashboard Setup Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("ChemicalDashboardSetupModal", {
                      modalTitle: "Dashboard Setup",
                      triggerPage: "00835-chemical-engineering",
                    })
                  }
                >
                  📊 Dashboard Setup
                </button>
                {/* --- Working Chemical Details Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("WorkingChemicalDetailsModal", {
                      modalTitle: "Working Chemical Details",
                      triggerPage: "00835-chemical-engineering",
                    })
                  }
                >
                  ⚗️ Working Chemicals
                </button>
                {/* --- Chemical Comparison Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("ChemicalComparisonModal", {
                      modalTitle: "Chemical Comparison Analysis",
                      triggerPage: "00835-chemical-engineering",
                    })
                  }
                >
                  📈 Chemical Comparison
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Chatbot Container - Using hybrid wrapper */}
      <div className="chatbot-container">
        {currentState && (
          <HybridChatbotWrapper
            pageId="00835-chemical-engineering"
            disciplineCode="00835"
            userId={window.currentUserId || "guest"}
            chatType={currentState}
            title={`Chemical Engineering ${currentState.charAt(0).toUpperCase() + currentState.slice(1)} Chat`}
          />
        )}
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

export default ChemicalEngineeringPageComponent;
