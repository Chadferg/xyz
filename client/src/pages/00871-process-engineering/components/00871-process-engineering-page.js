/**
<<<<<<< HEAD
 * Process Engineering Page Component - Based on 00435-contracts-post-award structure
=======
 * Process Engineering Page Component - Based on 0435-contracts-post-award structure
>>>>>>> contrib-chadferg-epcm-00102-administration-general
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js';
<<<<<<< HEAD

=======
>>>>>>> contrib-chadferg-epcm-00102-administration-general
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

<<<<<<< HEAD
    return () => {};
=======
    // Cleanup function
    return () => {
      // Cleanup logic if needed
    };
>>>>>>> contrib-chadferg-epcm-00102-administration-general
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
<<<<<<< HEAD
  const backgroundImagePath = getThemedImagePath('00871.png', 'mining');
=======
  const backgroundImagePath = getThemedImagePath('00871.png');
>>>>>>> contrib-chadferg-epcm-00102-administration-general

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
<<<<<<< HEAD
    <div
      className="process-engineering-page page-background"
      style={pageBackgroundStyle}
    >
=======
    <div className="process-engineering-page page-background" style={pageBackgroundStyle}>
>>>>>>> contrib-chadferg-epcm-00102-administration-general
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
<<<<<<< HEAD
          <div
            className={`A-0871-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
=======
          <div className={`A-0871-button-container ${isButtonContainerVisible ? "visible" : ""}`}>
>>>>>>> contrib-chadferg-epcm-00102-administration-general
            {/* Action Buttons based on state */}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
<<<<<<< HEAD
                  onClick={() => handleOpenModal('MinutesCompileModal', { 
                    modalTitle: "Minutes Compilation",
=======
                  onClick={() => handleOpenModal('ProcessMinutesCompileModal', {
                    modalTitle: "Process Minutes Compilation",
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px" }}
                >
<<<<<<< HEAD
                  📋 Minutes Compilation
=======
                  📋 Process Minutes
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                </button>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
<<<<<<< HEAD
                  onClick={() => handleOpenModal('CorrespondenceReplyModal', { 
                    modalTitle: "Correspondence Reply",
=======
                  onClick={() => handleOpenModal('ProcessCorrespondenceReplyModal', {
                    modalTitle: "Process Correspondence",
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
<<<<<<< HEAD
                  ✉️ Correspondence Reply
=======
                  ✉️ Process Correspondence
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                </button>
              </>
            )}
            {currentState === "upserts" && (
              <>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
<<<<<<< HEAD
                  onClick={() => handleOpenModal('UpsertFileModal', {
                    modalTitle: "Upload Files",
=======
                  onClick={() => handleOpenModal('ProcessUpsertFileModal', {
                    modalTitle: "Upload Process Files",
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px" }}
                >
<<<<<<< HEAD
                  📄 Upload Files
=======
                  📄 Upload Process Files
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                </button>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
<<<<<<< HEAD
                  onClick={() => handleOpenModal('UpsertUrlModal', { 
                    modalTitle: "Import from URL",
=======
                  onClick={() => handleOpenModal('ProcessUpsertUrlModal', {
                    modalTitle: "Import Process from URL",
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
<<<<<<< HEAD
                  🌐 Import from URL
=======
                  🌐 Import Process URL
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                </button>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
<<<<<<< HEAD
                  onClick={() => handleOpenModal('UpsertCloudModal', { 
                    modalTitle: "Cloud Import",
=======
                  onClick={() => handleOpenModal('ProcessUpsertCloudModal', {
                    modalTitle: "Process Cloud Import",
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
<<<<<<< HEAD
                  ☁️ Cloud Import
=======
                  ☁️ Process Cloud Import
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                </button>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
<<<<<<< HEAD
                  onClick={() => handleOpenModal('UpsertUnstructuredModal', { 
                    modalTitle: "Advanced/Bulk Processing",
=======
                  onClick={() => handleOpenModal('ProcessUpsertUnstructuredModal', {
                    modalTitle: "Process Advanced/Bulk",
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
<<<<<<< HEAD
                  ⚙️ Advanced/Bulk
=======
                  ⚙️ Process Advanced/Bulk
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
<<<<<<< HEAD
                  onClick={() => handleOpenModal('ContractSetupModal', { 
                    modalTitle: "Contractor Setup",
=======
                  onClick={() => handleOpenModal('ProcessSetupModal', {
                    modalTitle: "Process Setup",
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px" }}
                >
<<<<<<< HEAD
                  📝 Contractor Setup
=======
                  📝 Process Setup
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                </button>
                <button
                  type="button"
                  className="A-0871-modal-trigger-button"
<<<<<<< HEAD
                  onClick={() => handleOpenModal('WorkingContractorDetailsModal', { 
                    modalTitle: "Working Contractor Details",
=======
                  onClick={() => handleOpenModal('ProcessDetailsModal', {
                    modalTitle: "Process Details",
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                    triggerPage: "0871-process-engineering"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
<<<<<<< HEAD
                  👷 Working Contractor
=======
                  ⚙️ Process Details
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                </button>
              </>
            )}
          </div>
        </div>
      </div>
<<<<<<< HEAD
      
      {/* Chatbot Container */}
      <div className="chatbot-container">
        {currentState && (
          <ChatbotBase 
            pageId="0871-process-engineering"
            disciplineCode="00871"
            userId={window.currentUser?.id || 'guest'}
            chatType={currentState === 'agents' ? 'agent' : 
=======

      {/* Chatbot Container */}
      <div className="chatbot-container">
        {currentState && (
          <ChatbotBase
            pageId="0871-process-engineering"
            disciplineCode="00871"
            userId={window.currentUser?.id || 'guest'}
            chatType={currentState === 'agents' ? 'agent' :
>>>>>>> contrib-chadferg-epcm-00102-administration-general
                     currentState === 'upserts' ? 'upsert' : 'workspace'}
            title={`Process Engineering ${currentState.charAt(0).toUpperCase() + currentState.slice(1)} Chat`}
          />
        )}
      </div>
<<<<<<< HEAD
      
=======

>>>>>>> contrib-chadferg-epcm-00102-administration-general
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
<<<<<<< HEAD
      
      {/* Logout Button - Bottom left viewport */}
=======

      {/* Logout Button */}
>>>>>>> contrib-chadferg-epcm-00102-administration-general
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
