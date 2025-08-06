/**
 * Legal Page Component - Based on 0102-administration structure
 */

import React, { useState, useEffect } from "react";
// Assume a background component exists or will be created for 1750
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
// TODO: Import 1750-specific modal handlers/system if needed

// Import chatbot components for Legal page

// Import page-specific CSS
import "../../../common/css/pages/01750-legal/01750-pages-style.css"; // Added CSS import

// Renamed component
const LegalPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Effect to set page title and reset state on mount
  useEffect(() => {
    console.log("[LegalPage DEBUG] Component mounting - setting title and resetting state");
    document.title = "Legal Page";
    
    // Reset state when component mounts (ensures clean state on navigation)
    setCurrentState(null);
    setIsButtonContainerVisible(false);

    // Cleanup function (optional, but good practice for consistency)
    return () => {
      console.log("[LegalPage DEBUG] Component unmounting");
      // Potentially reset document title or other global states if necessary
    };
  }, []); // Empty dependency array ensures this runs only on mount/unmount
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[LegalPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[LegalPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[LegalPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[LegalPage DEBUG] Settings applied."); // DO NOT CALL
        console.log(
          "[LegalPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[LegalPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[LegalPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[LegalPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[LegalPage DEBUG] Error Message:",
          error?.message
        ); // Updated log
        console.error("[LegalPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };

    console.log("[LegalPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[LegalPage DEBUG] Called init() function."); // Updated log

    // Auth listener setup (Keep commented out for now)
    /* ... */

    // Cleanup function
    return () => {
      /* ... */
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
    // Toggle logic: if clicking the same button, deactivate; otherwise, activate new state.
    setCurrentState(prevState => prevState === newState ? null : newState);
  };

  // Placeholder for modal click handler
  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 1750 modal:", modalTarget); // Updated log
    // Add logic to handle 1750 modals later
  };

  // Logout handler
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  const backgroundImagePath = getThemedImagePath('01750.png');

  return (
    <div
      className="legal-page page-background" // Updated class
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
          {/* Navigation Container */}
          <div className="A-1750-navigation-container">
            {" "}
            {/* Updated class */}
            <div className="A-1750-nav-row">
              {" "}
              {/* Updated class */}
              {/* Define appropriate states for Legal */}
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
                Upsert
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace
              </button>
            </div>
            <button className="nav-button primary">Legal</button>{" "}
            {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`A-1750-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Updated Action Buttons (Placeholders) */}
            {currentState === "agents" && (
              <>
                {/* Placeholder buttons for Agents state */}
                <button
                  type="button"
                  className="A-1750-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction1")}
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-1750-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction2")}
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "upserts" && (
              <>
                {/* Placeholder buttons for Upserts state */}
                <button
                  type="button"
                  className="A-1750-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction1")}
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-1750-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction2")}
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              // Placeholder button for Workspace state
              <button
                type="button"
                className="A-1750-modal-trigger-button" // Updated class
                onClick={() => handleModalClick("workspaceAction1")}
              >
                To be customised
              </button>
            )}
          </div>
        </div>
      </div>
      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <AccordionComponent settingsManager={settingsManager} />
      ) : (
        <p>Loading Accordion...</p>
      )}
      {/* Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-2400-logout-button" // Use 2400 class for styling (as per previous task)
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
      {/* Conditionally Render Chatbots based on state */}
      <div className="chatbot-container">
        {/* Pass pageId and state instead of flowId, use updated component name and full pageId */}
        {currentState === "workspace" && (
          <WorkspaceChatbot pageId="01750-legal" state="workspace" />
        )}
        {currentState === "upserts" && (
          <UpsertChatbot pageId="01750-legal" state="upsert" />
        )}
        {currentState === "agents" && (
          <AgentChatbot pageId="01750-legal" state="agent" />
        )}
      </div>
      {/* Modal container removed - handled by ModalProvider or similar */}
    </div>
  );
};

// Export the component as named export
export const LegalPage = LegalPageComponent;
