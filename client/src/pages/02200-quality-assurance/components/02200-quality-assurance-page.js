/**
 * Quality Assurance Page Component - Based on 0102-administration structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
// Background image is now referenced directly via public path, no import needed
// TODO: Import 2200-specific modal handlers/system if needed

// Import chatbot components for Quality Assurance page
import { createAgentChatbot, createUpsertChatbot, createWorkspaceChatbot } from '@components/chatbots/chatbotService.js';

// Import page-specific CSS
import "../../../common/css/pages/02200-quality-assurance/02200-pages-style.css"; // Added CSS import

const QualityAssurancePageComponent = () => {
  // Renamed component
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect to set page title and reset state on mount
  useEffect(() => {
    console.log("[QualityAssurancePage DEBUG] Component mounting - setting title and resetting state");
    document.title = "Quality Assurance Page";
    
    // Reset state when component mounts (ensures clean state on navigation)
    setCurrentState(null);
    setIsButtonContainerVisible(false);

    // Cleanup function (optional, but good practice for consistency)
    return () => {
      console.log("[QualityAssurancePage DEBUG] Component unmounting");
      // Potentially reset document title or other global states if necessary
    };
  }, []); // Empty dependency array ensures this runs only on mount/unmount

  // Effect for initialization (separate from state reset)
  useEffect(() => {
    console.log("[QualityAssurancePage DEBUG] useEffect init started."); // Updated log
    const init = async () => {
      console.log("[QualityAssurancePage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[QualityAssurancePage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[QualityAssurancePage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        console.log("[QualityAssurancePage DEBUG] Settings applied."); // Updated log
        console.log(
          "[QualityAssurancePage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[QualityAssurancePage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[QualityAssurancePage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[QualityAssurancePage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[QualityAssurancePage DEBUG] Error Message:",
          error?.message
        ); // Updated log
        console.error("[QualityAssurancePage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };

    console.log("[QualityAssurancePage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[QualityAssurancePage DEBUG] Called init() function."); // Updated log)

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
    console.log("TODO: Open 2200 modal:", modalTarget); // Updated log
    // Add logic to handle 2200 modals later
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
  const backgroundImagePath = getThemedImagePath('02200.png');

  return (
    <div
      className="quality-assurance-page page-background"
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
      {" "}
      {/* Updated class and added inline style */}
      {/* Main Layout Structure */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-2200-navigation-container">
            {" "}
            {/* Updated class */}
            <div className="A-2200-nav-row">
              {" "}
              {/* Updated class */}
              {/* Define appropriate states for Quality Assurance */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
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
            <button className="nav-button primary">Quality Assurance</button>{" "}
            {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`page-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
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
        className="A-2200-logout-button" // Use 2200 class for styling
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
        {currentState === "workspace" && createWorkspaceChatbot({
          pageId: "02200-quality-assurance",
          disciplineCode: "02200",
          userId: "user123" // Should be replaced with actual user context, e.g. currentUser?.id
        })}
        {currentState === "upsert" && createUpsertChatbot({
          pageId: "02200-quality-assurance",
          disciplineCode: "02200",
          userId: "user123" // Should be replaced with actual user context, e.g. currentUser?.id
        })}
        {currentState === "agents" && createAgentChatbot({
          pageId: "02200-quality-assurance",
          disciplineCode: "02200",
          userId: "user123" // Should be replaced with actual user context, e.g. currentUser?.id
        })}
      </div>
      {/* Modal container removed - handled by ModalProvider or similar */}
    </div>
  );
};

// Export the component as default
export default QualityAssurancePageComponent;
