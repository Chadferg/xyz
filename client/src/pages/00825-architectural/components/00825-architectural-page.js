/**
 * Architectural Page Component (Following Migration Plan)
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import HybridChatbotWrapper from "@components/chatbots/hybrid/HybridChatbotWrapper";
// Import CSS
import "../../../common/css/pages/00825-architectural/00825-pages-style.css";
// TODO: Import 0825-specific modal handlers/system if needed

const ArchitecturalPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ArchitecturalPage DEBUG] useEffect init started.");
      try {
        console.log("[ArchitecturalPage DEBUG] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[ArchitecturalPage DEBUG] AFTER settingsManager.initialize()");
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[ArchitecturalPage DEBUG] Settings applied."); // DO NOT CALL
        console.log("[ArchitecturalPage DEBUG] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true); // Set state AFTER successful init
        console.log("[ArchitecturalPage DEBUG] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error("[ArchitecturalPage DEBUG] Error during settings initialization:", error);
        console.error("[ArchitecturalPage DEBUG] Error Name:", error?.name);
        console.error("[ArchitecturalPage DEBUG] Error Message:", error?.message);
        console.error("[ArchitecturalPage DEBUG] Error Stack:", error?.stack);
      }
    };

    console.log("[ArchitecturalPage DEBUG] Calling init() function...");
    init();
    console.log("[ArchitecturalPage DEBUG] Called init() function.");

    // Auth listener setup (Keep commented out as per template)
    /*
     let authSubscription = null;
     // ... auth listener logic ...
     setupAuthListener();
     return () => {
       // if (authSubscription) { authSubscription.unsubscribe(); }
     };
     */
  }, []);

  // Effect for button visibility animation
   useEffect(() => {
     setIsButtonContainerVisible(false);
     const timer = setTimeout(() => {
       setIsButtonContainerVisible(true);
     }, 100); // Short delay for transition effect
     return () => clearTimeout(timer);
   }, [currentState]);

  const handleStateChange = (newState) => {
    console.log(`[ArchitecturalPage] State changing to: ${newState}`);
    setCurrentState(newState);
  };

  // Placeholder for modal click handler
  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 0825 modal:", modalTarget);
    // Add logic to handle 0825 modals later
  };

  // Logout handler using the global function (if available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
      // Add fallback or redirect logic if needed
    }
  };

  return (
      <div
        className="architectural-page page-background" // Updated class
        style={{
          backgroundImage: `url(${getThemedImagePath('00825.png')})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center bottom',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
          minHeight: '100vh',
          width: '100%'
        }}
      >
        <div className="content-wrapper">
          <div className="main-content">
            {/* Navigation Container */}
            <div className="A-0825-navigation-container"> {/* Updated class */}
              <div className="A-0825-nav-row"> {/* Updated class */}
                {/* State Buttons */}
                <button
                  type="button"
                  className={`state-button ${currentState === "agents" ? "active" : ""}`}
                  onClick={() => handleStateChange("agents")} // Use lowercase value
                >
                  Agents
                </button>
                <button
                  type="button"
                  className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                  onClick={() => handleStateChange("upsert")} // Use lowercase value
                >
                  Upsert
                </button>
                <button
                  type="button"
                  className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                  onClick={() => handleStateChange("workspace")} // Use lowercase value
                >
                  Workspace
                </button>
              </div>
              <button className="nav-button primary">Architectural</button> {/* Updated title */}
            </div>

            {/* Button container */}
            <div
              className={`A-0825-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
            >
              {/* Action Buttons based on original HTML */}
              {currentState === "upsert" && (
                <>
                  <button type="button" id="0825-pdf-button" className="A-0825-modal-trigger-button" onClick={() => handleModalClick("0825-pdf-button")}>Upsert PDF</button>
                  <button type="button" id="0825-pdf-image-button" className="A-0825-modal-trigger-button" onClick={() => handleModalClick("0825-pdf-image-button")}>Upsert PDF:Image</button>
                  <button type="button" id="0825-text-button" className="A-0825-modal-trigger-button" onClick={() => handleModalClick("0825-text-button")}>Upsert Plain Text</button>
                </>
              )}
              {currentState === "agents" && (
                <>
                  <button type="button" id="0825-corresp-generate-button" className="A-0825-modal-trigger-button" onClick={() => handleModalClick("0825-corresp-generate-button")}>Correspondence - compose</button>
                  <button type="button" id="0825-corresp-reply-button" className="A-0825-modal-trigger-button" onClick={() => handleModalClick("0825-corresp-reply-button")}>Correspondence - reply</button>
                  <button type="button" id="0825-minutes-compile-button" className="A-0825-modal-trigger-button" onClick={() => handleModalClick("0825-minutes-compile-button")}>Minutes of meeting</button>
                </>
              )}
              {currentState === "workspace" && (
                 <>
                   <button type="button" id="0825-con-details-button" className="A-0825-modal-trigger-button" onClick={() => handleModalClick("0825-con-details-button")}>Contractor details</button>
                   <button type="button" id="0825-con-setup-button" className="A-0825-modal-trigger-button" onClick={() => handleModalClick("0825-con-setup-button")}>Contractor setup</button>
                 </>
              )}
            </div>
          </div> {/* Close main-content */}
        </div> {/* Close content-wrapper */}

        {/* Accordion Component */}
        {isSettingsInitialized ? (
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        ) : (
          <p>Loading Accordion...</p>
        )}

        {/* Logout Button */}
        <button
          id="logout-button"
          onClick={handleLogout}
          className="A-2400-logout-button" // Use template style
        >
          <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>

        {/* Chatbot Container - Renders based on currentState */}
        <div id="chatbot-container">
          <HybridChatbotWrapper
            pageId="0825-architectural"
            disciplineCode="0825"
            userId={window.currentUserId || "guest"}
            chatType={currentState}
            title={`Architectural ${currentState ? currentState.charAt(0).toUpperCase() + currentState.slice(1) : ''} Chat`}
          />
        </div>

        {/* Modal container */}
        <div id="A-0825-modal-container" className="modal-container-root"> {/* Updated ID */}
          {/* TODO: Implement modal rendering based on 0825 system */}
        </div>
        {/* Optional Error Display */}
        {/* <div id="error-display"></div> */}
      </div> 
  );
};

// Export the component as default
export default ArchitecturalPageComponent;
