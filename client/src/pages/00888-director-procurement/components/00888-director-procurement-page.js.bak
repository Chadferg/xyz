/**
 * Director Procurement Page Component - Based on 0886 structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import the default background image directly using a relative path for procurement page
// Background image is now referenced directly via public path, no import needed
// Import Chatbots
// Import page-specific CSS
import "../../../common/css/pages/00888-director-procurement/00888-pages-style.css";
// TODO: Import 0888-director-procurement specific modal handlers/system if needed

const DirectorProcurementPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect to set page title and reset state on mount
  useEffect(() => {
    console.log("[DirectorProcurementPage DEBUG] Component mounting - setting title and resetting state");
    document.title = "Director Procurement Page";
    
    // Reset state when component mounts (ensures clean state on navigation)
    setCurrentState(null);
    setIsButtonContainerVisible(false);

    // Cleanup function (optional, but good practice for consistency)
    return () => {
      console.log("[DirectorProcurementPage DEBUG] Component unmounting");
      // Potentially reset document title or other global states if necessary
    };
  }, []); // Empty dependency array ensures this runs only on mount/unmount

  // Effect for initialization (separate from state reset)
  useEffect(() => {
    console.log("[DirectorProcurementPage DEBUG] useEffect init started."); // Updated log
    const init = async () => {
      console.log("[DirectorProcurementPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[DirectorProcurementPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[DirectorProcurementPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        console.log("[DirectorProcurementPage DEBUG] Settings applied."); // Updated log
        console.log(
          "[DirectorProcurementPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DirectorProcurementPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[DirectorProcurementPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[DirectorProcurementPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[DirectorProcurementPage DEBUG] Error Message:",
          error?.message
        ); // Updated log
        console.error("[DirectorProcurementPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };

    console.log("[DirectorProcurementPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[DirectorProcurementPage DEBUG] Called init() function."); // Updated log)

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
    setCurrentState((prevState) => (prevState === newState ? null : newState));
  };

  // Placeholder for modal click handler
  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 0888 Director Procurement modal:", modalTarget); // Updated log
    // Add logic to handle 0888 modals later
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath('00888.png');

  return (
    <div
      className="director-procurement-page page-background"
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
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0888-navigation-container"> {/* Updated class */}
            <div className="A-0888-nav-row"> {/* Updated class */}
              {/* State buttons */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents {/* Renamed as requested */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
              >
                Upsert {/* Renamed as requested */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace {/* Renamed as requested */}
              </button>
            </div>
            <button className="nav-button primary">Director Procurement</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`page-button-container ${isButtonContainerVisible ? "visible" : ""}`} /* Updated class */
          >
            {/* Updated Action Buttons (Placeholders) */}
            {currentState === "agents" && ( // Corrected state check to 'agents'
              <>
                {/* Placeholder buttons for Agents state */}
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction1")}
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction2")}
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "upsert" && ( // Corrected state check to 'upsert'
              <>
                {/* Placeholder buttons for Upsert state */}
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction1")}
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction2")}
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && ( // Corrected state check to 'workspace'
              // Placeholder button for Workspace state
              <button
                type="button"
                className="modal-trigger-button" // Updated class
                onClick={() => handleModalClick("workspaceAction1")}
              >
                To be customised
              </button>
            )}
          </div>
        </div>{" "}
        {/* Close main-content */}
      </div>{" "}
      {/* Close content-wrapper */}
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
        className="A-1300-logout-button" // Use template style
      >
        <svg
          className="icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

      {/* Chatbot Container - Renders based on currentState */}
      <div id="chatbot-container">
        {currentState === "workspace" && <DirectorProcurementWorkspaceChatbot />}
        {currentState === "upsert" && <DirectorProcurementUpsertChatbot />}
        {currentState === "agents" && <DirectorProcurementAgentChatbot />}
      </div>

      {/* Modal container */}
      <div id="A-1300-modal-container" className="modal-container-root"> {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 0888 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default DirectorProcurementPageComponent;
