/**
 * Project Controls Page Component - Based on 00435-contracts-post-award structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { useModal } from "@components/modal/hooks/00170-useModal.js";

import ChatbotBase from "@components/chatbots/base/ChatbotBase";

// Import page-specific CSS
import "../../../common/css/pages/02000-project-controls/02000-pages-style.css";

const ProjectControlsPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal();

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ProjectControlsPage DEBUG] useEffect init started.");
      try {
        console.log(
          "[ProjectControlsPage DEBUG] BEFORE settingsManager.initialize()"
        );
        await settingsManager.initialize();
        console.log(
          "[ProjectControlsPage DEBUG] AFTER settingsManager.initialize()"
        );
        console.log(
          "[ProjectControlsPage DEBUG] BEFORE setIsSettingsInitialized(true)"
        );
        setIsSettingsInitialized(true);
        console.log(
          "[ProjectControlsPage DEBUG] AFTER setIsSettingsInitialized(true)"
        );
      } catch (error) {
        console.error(
          "[ProjectControlsPage DEBUG] Error during settings initialization:",
          error
        );
        console.error("[ProjectControlsPage DEBUG] Error Name:", error?.name);
        console.error(
          "[ProjectControlsPage DEBUG] Error Message:",
          error?.message
        );
        console.error("[ProjectControlsPage DEBUG] Error Stack:", error?.stack);
      }
    };

    console.log("[ProjectControlsPage DEBUG] Calling init() function...");
    init();
    console.log("[ProjectControlsPage DEBUG] Called init() function.");

    return () => {};
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const handleStateChange = (newState) => {
    setCurrentState(newState);
  };

  // Modal Trigger Handlers
  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ProjectControlsPage] Attempting to open modal: ${modalId}`);
    console.log(`[ProjectControlsPage] Modal Props:`, modalProps);
    openModal(modalId, modalProps);
  };

  // Logout handler
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath("02000.png", "mining");

  return (
    <div
      className="project-controls-page page-background"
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
      {/* Main Layout Structure */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-2000-navigation-container">
            <div className="A-2000-nav-row">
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
            <button className="nav-button primary">Project Controls</button>
          </div>

          {/* Button container */}
          <div
            className={`A-2000-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action Buttons based on state */}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-2000-modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("MinutesCompileModal", {
                      modalTitle: "Minutes Compilation",
                      triggerPage: "2000-project-controls",
                    })
                  }
                  style={{ marginTop: "10px" }}
                >
                  📋 Minutes Compilation
                </button>
                <button
                  type="button"
                  className="A-2000-modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("CorrespondenceReplyModal", {
                      modalTitle: "Correspondence Reply",
                      triggerPage: "2000-project-controls",
                    })
                  }
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  ✉️ Correspondence Reply
                </button>
              </>
            )}
            {currentState === "upserts" && (
              <>
                <button
                  type="button"
                  className="A-2000-modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("UpsertFileModal", {
                      modalTitle: "Upload Files",
                      triggerPage: "2000-project-controls",
                    })
                  }
                  style={{ marginTop: "10px" }}
                >
                  📄 Upload Files
                </button>
                <button
                  type="button"
                  className="A-2000-modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("UpsertUrlModal", {
                      modalTitle: "Import from URL",
                      triggerPage: "2000-project-controls",
                    })
                  }
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  🌐 Import from URL
                </button>
                <button
                  type="button"
                  className="A-2000-modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("UpsertCloudModal", {
                      modalTitle: "Cloud Import",
                      triggerPage: "2000-project-controls",
                    })
                  }
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  ☁️ Cloud Import
                </button>
                <button
                  type="button"
                  className="A-2000-modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("UpsertUnstructuredModal", {
                      modalTitle: "Advanced/Bulk Processing",
                      triggerPage: "2000-project-controls",
                    })
                  }
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  ⚙️ Advanced/Bulk
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                <button
                  type="button"
                  className="A-2000-modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("ContractSetupModal", {
                      modalTitle: "Contractor Setup",
                      triggerPage: "2000-project-controls",
                    })
                  }
                  style={{ marginTop: "10px" }}
                >
                  📝 Contractor Setup
                </button>
                <button
                  type="button"
                  className="A-2000-modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("WorkingContractorDetailsModal", {
                      modalTitle: "Working Contractor Details",
                      triggerPage: "2000-project-controls",
                    })
                  }
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  👷 Working Contractor
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Chatbot Container */}
      <div className="chatbot-container">
        {currentState && (
          <ChatbotBase
            pageId="2000-project-controls"
            disciplineCode="02000"
            userId={window.currentUser?.id || "guest"}
            chatType={
              currentState === "agents"
                ? "agent"
                : currentState === "upserts"
                  ? "upsert"
                  : "workspace"
            }
            title={`Project Controls ${currentState.charAt(0).toUpperCase() + currentState.slice(1)} Chat`}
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

      {/* Logout Button - Bottom left viewport */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-2000-logout-button"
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
    </div>
  );
};

// Export the component
export default ProjectControlsPageComponent;
