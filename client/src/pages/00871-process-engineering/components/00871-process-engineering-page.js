/**
 * Process Engineering Page Component - Based on 00435-contracts-post-award structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js';

import ChatbotBase from "@components/chatbots/base/ChatbotBase";

// Import page-specific CSS
import "../../../common/css/pages/00871-process-engineering/00871-pages-style.css";

const ProcessEngineeringPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal();

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ProcessEngineeringPage DEBUG] useEffect init started.");
      try {
        console.log("[ProcessEngineeringPage DEBUG] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[ProcessEngineeringPage DEBUG] AFTER settingsManager.initialize()");
        console.log("[ProcessEngineeringPage DEBUG] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[ProcessEngineeringPage DEBUG] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error("[ProcessEngineeringPage DEBUG] Error during settings initialization:", error);
        console.error("[ProcessEngineeringPage DEBUG] Error Name:", error?.name);
        console.error("[ProcessEngineeringPage DEBUG] Error Message:", error?.message);
        console.error("[ProcessEngineeringPage DEBUG] Error Stack:", error?.stack);
      }
    };

    console.log("[ProcessEngineeringPage DEBUG] Calling init() function...");
    init();
    console.log("[ProcessEngineeringPage DEBUG] Called init() function.");

    // Cleanup function
    return () => {
      // Cleanup logic if needed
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

  const handleStateChange = (newState) => {
    setCurrentState(newState);
  };

  // Modal Trigger Handlers
  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ProcessEngineeringPage] Attempting to open modal: ${modalId}`);
    console.log(`[ProcessEngineeringPage] Modal Props:`, modalProps);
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
  const backgroundImagePath = getThemedImagePath('00871.png', 'mining');

  // Inline style for background image
  const pageBackgroundStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    backgroundImage: `url(${backgroundImagePath})`,
    backgroundSize: "cover",
    backgroundPosition: "center bottom",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: 'fixed',
    minHeight: '100vh',
    width: '100%',
    zIndex: -1,
  };

  return (
    <div
      className="process-engineering-page page-background"
      style={pageBackgroundStyle}
    >
      {/* Main Layout Structure */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0871-navigation-container">
            <div className="A-0871-nav-row">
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
            <button className="nav-button primary">Process Engineering</button>
          </div>

          {/* Button container */}
          <div
            className={`A-0871-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action Buttons based on state */}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
                  onClick={() => handleOpenModal('ProcessMinutesCompileModal', {
                    modalTitle: "Process Minutes Compilation",
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px" }}
                >
                  📋 Process Minutes
                </button>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
                  onClick={() => handleOpenModal('ProcessCorrespondenceReplyModal', {
                    modalTitle: "Process Correspondence",
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  ✉️ Process Correspondence
                </button>
              </>
            )}
            {currentState === "upserts" && (
              <>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
                  onClick={() => handleOpenModal('ProcessUpsertFileModal', {
                    modalTitle: "Upload Process Files",
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px" }}
                >
                  📄 Upload Process Files
                </button>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
                  onClick={() => handleOpenModal('ProcessUpsertUrlModal', {
                    modalTitle: "Import Process from URL",
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  🌐 Import Process URL
                </button>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
                  onClick={() => handleOpenModal('ProcessUpsertCloudModal', {
                    modalTitle: "Process Cloud Import",
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  ☁️ Process Cloud Import
                </button>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
                  onClick={() => handleOpenModal('ProcessUpsertUnstructuredModal', {
                    modalTitle: "Process Advanced/Bulk",
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  ⚙️ Process Advanced/Bulk
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
                  onClick={() => handleOpenModal('ProcessSetupModal', {
                    modalTitle: "Process Setup",
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px" }}
                >
                  📝 Process Setup
                </button>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
                  onClick={() => handleOpenModal('ProcessDetailsModal', {
                    modalTitle: "Process Details",
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  ⚙️ Process Details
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
            pageId="0871-process-engineering"
            disciplineCode="00871"
            userId={window.currentUser?.id || 'guest'}
            chatType={currentState === 'agents' ? 'agent' :
                     currentState === 'upserts' ? 'upsert' : 'workspace'}
            title={`Process Engineering ${currentState.charAt(0).toUpperCase() + currentState.slice(1)} Chat`}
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
        className="A-0871-logout-button"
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
export default ProcessEngineeringPageComponent;
