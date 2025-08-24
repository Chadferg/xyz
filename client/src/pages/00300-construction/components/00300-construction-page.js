/**
 * Construction Page Component - Based on 00435 architecture pattern
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js';
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import HybridChatbotWrapper from "@components/chatbots/hybrid/HybridChatbotWrapper";

// Import page-specific CSS
import "../../../common/css/pages/00300-construction/00300-pages-style.css";

const PAGE_ID = "0300-construction";

const ConstructionPageComponent = () => {
  const [currentState, setCurrentState] = useState("agents"); // Default to agents
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal();

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ConstructionPage] useEffect init started.");
      
      try {
        console.log("[ConstructionPage] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[ConstructionPage] AFTER settingsManager.initialize()");
        console.log("[ConstructionPage] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[ConstructionPage] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error("[ConstructionPage] Error during settings initialization:", error);
        console.error("[ConstructionPage] Error Name:", error?.name);
        console.error("[ConstructionPage] Error Message:", error?.message);
        console.error("[ConstructionPage] Error Stack:", error?.stack);
        setIsSettingsInitialized(true);
      }
    };

    console.log("[ConstructionPage] Calling init() function...");
    init();
    console.log("[ConstructionPage] Called init() function.");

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
    console.log('[ConstructionPage] State button clicked:', newState);
    console.log('[ConstructionPage] Current state before change:', currentState);
    
    setCurrentState(newState);
    console.log('[ConstructionPage] State change completed to:', newState);
  };

  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ConstructionPage] Attempting to open modal: ${modalId}`);
    console.log(`[ConstructionPage] Modal Props:`, modalProps);
    openModal(modalId, modalProps);
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path for construction
  const backgroundImagePath = getThemedImagePath('00300.png');

  return (
    <div
      className="construction-page page-background"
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
        {/* Navigation Container - Construction specific */}
        <div className="A-0300-navigation-container">
          <div className="A-0300-nav-row">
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
          <button className="nav-button primary">Construction</button>
        </div>

        {/* Modal Button Container - Using dynamic grid system */}
        <div className="content-wrapper-centered">
          <div
            className={`A-0300-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action Buttons based on state - Construction specific */}
            {currentState === "agents" && (
              <>
                {/* --- Method Statement Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('A-0300-03-02-modal-method-statmt', { 
                    modalTitle: "Method Statement Processing",
                    triggerPage: "0300-construction"
                  })}
                >
                  📝 Method Statement
                </button>
                {/* --- Risk Assessment Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('00300-RiskAssessmentModal', { 
                    modalTitle: "Risk Assessment",
                    triggerPage: "0300-construction"
                  })}
                >
                  ⚠️ Risk Assessment
                </button>
                {/* --- Risk Agent Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('A-0300-03-01-modal-risk-agent', { 
                    modalTitle: "Risk Agent Processing",
                    triggerPage: "0300-construction"
                  })}
                >
                  🤖 Risk Agent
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
                    triggerPage: "0300-construction"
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
                    triggerPage: "0300-construction"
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
                    triggerPage: "0300-construction"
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
                    triggerPage: "0300-construction"
                  })}
                >
                  ⚙️ Advanced/Bulk
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                {/* --- Development Info Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('A-0300-02-01-modal-development-info', { 
                    modalTitle: "Development Information",
                    triggerPage: "0300-construction"
                  })}
                >
                  ℹ️ Development Info
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Construction Chatbot - Construction specific */}
      <div className="construction-chatbot-container-wrapper" style={{
        position: 'fixed',
        bottom: '70px',
        right: '20px',
        zIndex: 5999,
        visibility: 'visible',
        opacity: 1,
        width: 'auto',
        height: 'auto'
      }}>
        <HybridChatbotWrapper
          pageId={PAGE_ID}
          disciplineCode="0300"
          userId={window.currentUserId || "guest"}
          chatType={currentState}
          title={`Construction ${currentState.charAt(0).toUpperCase() + currentState.slice(1)} Chat`}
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

export default ConstructionPageComponent;
