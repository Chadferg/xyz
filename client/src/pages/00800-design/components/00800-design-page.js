/**
 * Design Page Component - Based on 00435-contracts-post-award structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js';
import { createDocumentChatbot } from '@components/chatbots/chatbotService.js';

// Import page-specific CSS
import "../../../common/css/pages/00800-design/00800-pages-style.css";

const DesignPageComponent = () => {
  const [currentState, setCurrentState] = useState("agents"); // Default to agents
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal();

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[DesignPage] useEffect init started.");
      try {
        console.log("[DesignPage] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[DesignPage] AFTER settingsManager.initialize()");
        console.log("[DesignPage] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[DesignPage] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error("[DesignPage] Error during settings initialization:", error);
        console.error("[DesignPage] Error Name:", error?.name);
        console.error("[DesignPage] Error Message:", error?.message);
        console.error("[DesignPage] Error Stack:", error?.stack);
        setIsSettingsInitialized(true);
      }
    };

    console.log("[DesignPage] Calling init() function...");
    init();
    console.log("[DesignPage] Called init() function.");

    return () => {};
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleStateChange = (newState) => {
    console.log("[DesignPage] State button clicked:", newState);
    console.log("[DesignPage] Current state before change:", currentState);
    setCurrentState(newState);
    console.log("[DesignPage] State change completed to:", newState);
  };

  // Modal Trigger Handlers
  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[DesignPage] Attempting to open modal: ${modalId}`);
    console.log(`[DesignPage] Modal Props:`, modalProps);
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
  const backgroundImagePath = getThemedImagePath('00800.png');

  return (
    <div
      className="design-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%'
      }}
    >
      {/* Main Layout Structure */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container - Design specific */}
          <div className="A-0800-navigation-container">
            <div className="A-0800-nav-row">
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
            <button className="nav-button primary">Design</button>
          </div>

          {/* Modal Button Container - Using dynamic grid system */}
          <div
            className={`A-0800-button-container ${isButtonContainerVisible ? "visible" : ""}`}
            style={{ pointerEvents: 'auto' }}
          >
            {/* Action Buttons based on state - Design specific */}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('MinutesCompileModal', { 
                    modalTitle: "Minutes Compilation",
                    triggerPage: "0800-design"
                  })}
                >
                  📋 Minutes Compilation
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('CorrespondenceReplyModal', { 
                    modalTitle: "Correspondence Reply",
                    triggerPage: "0800-design"
                  })}
                >
                  ✉️ Correspondence Reply
                </button>
              </>
            )}
            {currentState === "upserts" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertFileModal', {
                    modalTitle: "Upload Files",
                    triggerPage: "0800-design"
                  })}
                >
                  📄 Upload Files
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertUrlModal', { 
                    modalTitle: "Import from URL",
                    triggerPage: "0800-design"
                  })}
                >
                  🌐 Import from URL
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertCloudModal', { 
                    modalTitle: "Cloud Import",
                    triggerPage: "0800-design"
                  })}
                >
                  ☁️ Cloud Import
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertUnstructuredModal', { 
                    modalTitle: "Advanced/Bulk Processing",
                    triggerPage: "0800-design"
                  })}
                >
                  ⚙️ Advanced/Bulk
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('ContractSetupModal', { 
                    modalTitle: "Contractor Setup",
                    triggerPage: "0800-design"
                  })}
                >
                  📝 Contractor Setup
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('WorkingContractorDetailsModal', { 
                    modalTitle: "Working Contractor Details",
                    triggerPage: "0800-design"
                  })}
                >
                  👷 Working Contractor
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Design Chatbot - Always available for document-related operations */}
      <div className="design-chatbot-container-wrapper" style={{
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
          pageId: "0800-design",
          disciplineCode: "00800",
          userId: window.currentUser?.id || 'guest',
          title: "Design Documents",
          chatType: currentState === 'agents' ? 'agent' : 
                   currentState === 'upserts' ? 'upsert' : 'workspace'
        })}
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

// Export the component
export default DesignPageComponent;
