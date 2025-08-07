/**
 * Contracts Post-Award Page Component - Based on 2075-inspection structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js';
// Import the default background image directly using a relative path for contracts post-award page
// Background image is now referenced directly via public path, no import needed

import ChatbotBase from "@components/chatbots/base/ChatbotBase";

// Import page-specific CSS
import "../../../common/css/pages/00435-contracts-post-award/00435-pages-style.css"; // Added CSS import
// Import chatbot base styles
import "../../../components/chatbots/base/chatbot-base.css";
const ContractsPostAwardPageComponent = () => {
  // Add comprehensive logging for Render debugging
  console.log("[ContractsPostAwardPage] Component function called - RENDER DEBUG");
  
  // Renamed component
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Log initial state
  console.log("[ContractsPostAwardPage] Initial state:", {
    currentState,
    isButtonContainerVisible,
    isSettingsInitialized
  });

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ContractsPostAwardPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[ContractsPostAwardPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[ContractsPostAwardPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[ContractsPostAwardPage DEBUG] Settings applied."); // Updated log
        console.log(
          "[ContractsPostAwardPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[ContractsPostAwardPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[ContractsPostAwardPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error(
          "[ContractsPostAwardPage DEBUG] Error Name:",
          error?.name
        ); // Updated log
        console.error(
          "[ContractsPostAwardPage DEBUG] Error Message:",
          error?.message
        ); // Updated log
        console.error(
          "[ContractsPostAwardPage DEBUG] Error Stack:",
          error?.stack
        ); // Updated log
      }
    };

    console.log("[ContractsPostAwardPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[ContractsPostAwardPage DEBUG] Called init() function."); // Updated log)

    // Auth listener setup (Keep commented out for now)
    /* ... */

    // Cleanup function
    return () => {
      /* ... */
    };
  }, []); // Empty dependency array ensures this runs only once on mount

  // Add viewport resize handler for background image
  useEffect(() => {
    const handleResize = () => {
      // Force background image refresh on viewport changes
      const pageElement = document.querySelector('.contracts-post-award-page');
      if (pageElement) {
        // Trigger repaint by temporarily changing a style
        pageElement.style.transform = 'translateZ(0)';
        setTimeout(() => {
          pageElement.style.transform = '';
        }, 10);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Effect for button visibility animation (remains the same)
  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const handleStateChange = (newState) => {
    console.log("[ContractsPostAwardPage] handleStateChange called:", {
      from: currentState,
      to: newState,
      timestamp: new Date().toISOString()
    });
    setCurrentState(newState);
    console.log("[ContractsPostAwardPage] State change completed");
  };

  // --- Modal Trigger Handlers ---
  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ContractsPostAwardPage] Attempting to open modal: ${modalId}`);
    console.log(`[ContractsPostAwardPage] Modal Props:`, modalProps);
    openModal(modalId, modalProps);
  };

  // --- End Modal Trigger Handlers ---
  // Logout handler
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath('00435.png', 'mining');

  // Inline style for background image
  const pageBackgroundStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    backgroundImage: `url(${backgroundImagePath})`, // Use direct public path
    backgroundSize: "cover",
    backgroundPosition: "center bottom",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: 'fixed', // Added this for consistency with other pages
    minHeight: '100vh', // Added this for consistency with other pages
    width: '100%', // Added this for consistency with other pages
    zIndex: -1, // Ensure it's behind content
  };

  // Log render attempt
  console.log("[ContractsPostAwardPage] About to render component:", {
    currentState,
    isButtonContainerVisible,
    isSettingsInitialized,
    backgroundImagePath
  });

  return (
    <div
      className="contracts-post-award-page page-background"
      style={pageBackgroundStyle}
    >
      {/* RENDER DEBUG - Visible status indicator */}
      <div style={{
        position: 'fixed',
        top: '10px',
        left: '10px',
        background: 'red',
        color: 'white',
        padding: '10px',
        zIndex: 9999,
        fontSize: '12px',
        borderRadius: '4px'
      }}>
        RENDER DEBUG: State={currentState || 'null'} | Settings={isSettingsInitialized ? 'OK' : 'LOADING'}
      </div>
      {/* Main Layout Structure */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0435-navigation-container">
            {" "}
            {/* Updated class */}
            <div className="A-0435-nav-row">
              {" "}
              {/* Updated class */}
              {/* Updated State Buttons */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => {
                  console.log("[ContractsPostAwardPage] Agents button clicked - RENDER DEBUG");
                  handleStateChange("agents");
                }}
                >
                  Agents
                </button>
                <button
                  type="button"
                  className={`state-button ${currentState === "upserts" ? "active" : ""}`}
                onClick={() => {
                  console.log("[ContractsPostAwardPage] Upserts button clicked - RENDER DEBUG");
                  handleStateChange("upserts");
                }}
              >
                Upserts
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => {
                  console.log("[ContractsPostAwardPage] Workspace button clicked - RENDER DEBUG");
                  handleStateChange("workspace");
                }}
              >
                Workspace
              </button>
            </div>
            <button className="nav-button primary">Contracts Post-Award</button>{" "}
            {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`A-0435-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Action Buttons based on state */}
            {currentState === "agents" && (
              <>
                {/* --- Minutes Compile Button --- */}
                <button
                  type="button"
                  className="A-0435-modal-trigger-button"
                  onClick={() => handleOpenModal('MinutesCompileModal', { 
                    modalTitle: "Minutes Compilation",
                    triggerPage: "0435-contracts-post-award"
                  })}
                  style={{ marginTop: "10px" }}
                >
                  📋 Minutes Compilation
                </button>
                {/* --- Correspondence Reply Button --- */}
                <button
                  type="button"
                  className="A-0435-modal-trigger-button"
                  onClick={() => handleOpenModal('CorrespondenceReplyModal', { 
                    modalTitle: "Correspondence Reply",
                    triggerPage: "0435-contracts-post-award"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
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
                  className="A-0435-modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertFileModal', {
                    modalTitle: "Upload Files",
                    triggerPage: "0435-contracts-post-award"
                  })}
                  style={{ marginTop: "10px" }}
                >
                  📄 Upload Files
                </button>
                {/* --- Import from URL Button --- */}
                <button
                  type="button"
                  className="A-0435-modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertUrlModal', { 
                    modalTitle: "Import from URL",
                    triggerPage: "0435-contracts-post-award"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  🌐 Import from URL
                </button>
                {/* --- Cloud Import Button --- */}
                <button
                  type="button"
                  className="A-0435-modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertCloudModal', { 
                    modalTitle: "Cloud Import",
                    triggerPage: "0435-contracts-post-award"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  ☁️ Cloud Import
                </button>
                {/* --- Advanced/Bulk Button --- */}
                <button
                  type="button"
                  className="A-0435-modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertUnstructuredModal', { 
                    modalTitle: "Advanced/Bulk Processing",
                    triggerPage: "0435-contracts-post-award"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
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
                  className="A-0435-modal-trigger-button"
                  onClick={() => handleOpenModal('ContractSetupModal', { 
                    modalTitle: "Contractor Setup",
                    triggerPage: "0435-contracts-post-award"
                  })}
                  style={{ marginTop: "10px" }}
                >
                  📝 Contractor Setup
                </button>
                {/* --- Working Contractor Details Button --- */}
                <button
                  type="button"
                  className="A-0435-modal-trigger-button"
                  onClick={() => handleOpenModal('WorkingContractorDetailsModal', { 
                    modalTitle: "Working Contractor Details",
                    triggerPage: "0435-contracts-post-award"
                  })}
                  style={{ marginTop: "10px", marginLeft: "10px" }}
                >
                  👷 Working Contractor
                </button>
                  {/* WorkspaceChatbot moved outside */}
                </>
             )}
             {/* AgentChatbot moved outside */}
             {/* UpsertChatbot moved outside */}
           </div>
         </div>
       </div>
      {/* RENDER DEBUG - ChatbotBase status */}
      <div style={{
        position: 'fixed',
        top: '50px',
        left: '10px',
        background: 'blue',
        color: 'white',
        padding: '10px',
        zIndex: 9999,
        fontSize: '12px',
        borderRadius: '4px'
      }}>
        RENDER DEBUG: About to render ChatbotBase
      </div>
      
      {/* ChatbotBase renders its own fixed-position container; do not wrap it */}
      {(() => {
        const userId = window.currentUser?.id ? String(window.currentUser.id) : 'guest';
        try {
          return (
            <ChatbotBase
              pageId="0435-contracts-post-award"
              disciplineCode="00435"
              userId={userId}
              chatType="document"
              title="Contracts Post-Award Chat"
              theme={{
                primary: "#FF8C00",
                secondary: "#FFA500",
                accent: "#FF4500",
                background: "#FFF8F0",
                border: "#FFE8CC",
                text: "#333",
                welcome: "#8B4513"
              }}
            />
          );
        } catch (error) {
          return (
            <div style={{
              position: 'fixed',
              top: '90px',
              left: '10px',
              background: 'red',
              color: 'white',
              padding: '10px',
              zIndex: 9999,
              fontSize: '12px',
              borderRadius: '4px'
            }}>
              RENDER DEBUG: ChatbotBase ERROR: {error.message}
            </div>
          );
        }
      })()}
      
      {/* RENDER DEBUG - Post ChatbotBase */}
      <div style={{
        position: 'fixed',
        top: '130px',
        left: '10px',
        background: 'green',
        color: 'white',
        padding: '10px',
        zIndex: 9999,
        fontSize: '12px',
        borderRadius: '4px'
      }}>
        RENDER DEBUG: ChatbotBase rendered successfully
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
        onClick={handleLogout}
        className="A-0435-logout-button" // Updated class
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
      {/* Modal container removed - handled by ModalProvider */}
    </div>
  );
};

// Export the component as named export
export const ContractsPostAwardPage = ContractsPostAwardPageComponent;
