/**
 * Contracts Page Component - Based on 00435 architecture pattern
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js';
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import ContractsChatbot from "./chatbots/00400-contracts-chatbot.js";

// Import page-specific CSS
import "../../../common/css/pages/00400-contracts/00400-pages-style.css";

const ContractsPageComponent = () => {
  const [currentState, setCurrentState] = useState("agents"); // Default to agents
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal();

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ContractsPage] useEffect init started.");
      
      try {
        console.log("[ContractsPage] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[ContractsPage] AFTER settingsManager.initialize()");
        console.log("[ContractsPage] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[ContractsPage] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error("[ContractsPage] Error during settings initialization:", error);
        console.error("[ContractsPage] Error Name:", error?.name);
        console.error("[ContractsPage] Error Message:", error?.message);
        console.error("[ContractsPage] Error Stack:", error?.stack);
        setIsSettingsInitialized(true);
      }
    };

    console.log("[ContractsPage] Calling init() function...");
    init();
    console.log("[ContractsPage] Called init() function.");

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
    console.log('[ContractsPage] State button clicked:', newState);
    console.log('[ContractsPage] Current state before change:', currentState);
    
    setCurrentState(newState);
    console.log('[ContractsPage] State change completed to:', newState);
  };

  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ContractsPage] Attempting to open modal: ${modalId}`);
    console.log(`[ContractsPage] Modal Props:`, modalProps);
    openModal(modalId, modalProps);
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path for contracts
  const backgroundImagePath = getThemedImagePath('00400.png');

  return (
    <div
      className="contracts-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}
    >
      {/* Main Layout Structure */}
      <div className="content-wrapper" style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        alignItems: 'center',
        width: '100%',
        flex: 1
      }}>
        {/* Navigation Container - Contracts specific */}
        <div className="A-0400-navigation-container">
          <div className="A-0400-nav-row">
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
          <button className="nav-button primary">Contracts</button>
        </div>

        {/* Modal Button Container - Using dynamic grid system */}
        <div className="content-wrapper-centered">
          <div
            className={`A-0400-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action Buttons based on state - Contracts specific */}
            {currentState === "agents" && (
              <>
                {/* --- Minutes Compilation Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('MinutesCompileModal', { 
                    modalTitle: "Minutes Compilation",
                    triggerPage: "0400-contracts"
                  })}
                >
                  📋 Minutes Compilation
                </button>
                {/* --- Correspondence Reply Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('CorrespondenceReplyModal', { 
                    modalTitle: "Correspondence Reply",
                    triggerPage: "0400-contracts"
                  })}
                >
                  ✉️ Correspondence Reply
                </button>
              </>
            )}
            {currentState === "upserts" && (
              <>
                {/* --- Upload Files Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertFileModal', {
                    modalTitle: "Upload Files",
                    triggerPage: "0400-contracts"
                  })}
                >
                  📄 Upload Files
                </button>
                {/* --- Import from URL Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertUrlModal', { 
                    modalTitle: "Import from URL",
                    triggerPage: "0400-contracts"
                  })}
                >
                  🌐 Import from URL
                </button>
                {/* --- Cloud Import Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertCloudModal', { 
                    modalTitle: "Cloud Import",
                    triggerPage: "0400-contracts"
                  })}
                >
                  ☁️ Cloud Import
                </button>
                {/* --- Advanced/Bulk Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertUnstructuredModal', { 
                    modalTitle: "Advanced/Bulk Processing",
                    triggerPage: "0400-contracts"
                  })}
                >
                  ⚙️ Advanced/Bulk
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                {/* --- Contractor Setup Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('ContractSetupModal', { 
                    modalTitle: "Contractor Setup",
                    triggerPage: "0400-contracts"
                  })}
                >
                  📝 Contractor Setup
                </button>
                {/* --- Working Contractor Details Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('WorkingContractorDetailsModal', { 
                    modalTitle: "Working Contractor Details",
                    triggerPage: "0400-contracts"
                  })}
                >
                  👷 Working Contractor
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Chatbot Container - Contracts specific */}
      <div className="contracts-chatbot-container-wrapper" style={{
        position: 'fixed',
        bottom: '70px',
        right: '20px',
        zIndex: 5999,
        visibility: 'visible',
        opacity: 1,
        width: 'auto',
        height: 'auto'
      }}>
        <ContractsChatbot 
          pageId="0400-contracts"
          disciplineCode="00400"
          userId={window.currentUser?.id || 'guest'}
          title="Contracts Assistant"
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

export default ContractsPageComponent;
