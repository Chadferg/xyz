/**
 * Procurement Page Component - Based on 0102-administration structure
 */

import React, { useState, useEffect } from "react";
// Assume a background component exists or will be created for 1900
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
// TODO: Import 1900-specific modal handlers/system if needed

// Import chatbot components for Procurement page

// Import CSS
import "../../../common/css/pages/01900-procurement/01900-pages-style.css";

// Renamed component
const ProcurementPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title
  useEffect(() => {
    document.title = "Procurement Page";
  }, []);
 // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ProcurementPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[ProcurementPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[ProcurementPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[ProcurementPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[ProcurementPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[ProcurementPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[ProcurementPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[ProcurementPage DEBUG] Error Message:",
          error?.message
        ); // Updated log
        console.error("[ProcurementPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };

    console.log("[ProcurementPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[ProcurementPage DEBUG] Called init() function."); // Updated log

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
    console.log("TODO: Open 1900 modal:", modalTarget); // Updated log
    // Add logic to handle 1900 modals later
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
  const backgroundImagePath = getThemedImagePath('01900.png');

  return (
    <div
      className="procurement-page page-background" // Updated class
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%',
        zIndex: -1, // Ensure it's behind content
      }}
    >
      {/* Main Layout Structure */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-1900-navigation-container"> {/* Updated class */}
            <div className="A-1900-nav-row"> {/* Updated class */}
              {/* Define appropriate states for Procurement */}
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
            {/* Page Title */}
            <button className="nav-button primary">Procurement</button>
          </div>

          {/* Button container */}
          <div
            className={`A-1900-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Updated Action Buttons (Placeholders) */}
            {currentState === "agents" && (
              <>
                {/* Placeholder buttons for Agents state */}
                <button
                  type="button"
                  className="A-1900-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction1")}
                >
                  Agent Action 1 {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1900-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction2")}
                >
                  Agent Action 2 {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "upserts" &&
              <>
                {/* Placeholder buttons for Upserts state */}
                <button
                  type="button"
                  className="A-1900-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction1")}
                >
                  Upsert Action 1 {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1900-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction2")}
                >
                  Upsert Action 2 {/* Updated title */}
                </button>
              </>
            }
            {currentState === "workspace" && (
              // Placeholder button for Workspace state
              <button
                type="button"
                className="A-1900-modal-trigger-button" // Updated class
                onClick={() => handleModalClick("workspaceAction1")}
              >
                Workspace Action 1 {/* Updated title */}
              </button>
            )}
          </div>
        </div>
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
        className="A-1900-logout-button" // Use page-specific class for styling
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
      <div id="chatbot-container">
        {currentState === "workspace" && <WorkspaceChatbot />}
        {currentState === "upserts" && <UpsertChatbot />}
        {currentState === "agents" && <AgentChatbot />}
      </div>
      {/* Modal container removed - handled by ModalProvider or similar */}
    </div>
  );
};

// Export the component as default
export default ProcurementPageComponent;
