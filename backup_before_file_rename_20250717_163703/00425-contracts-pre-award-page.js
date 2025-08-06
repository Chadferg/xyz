/**
 * Contracts Pre-Award Page Component - Based on 2075-inspection structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js'; // Corrected path
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
// Import the default background image directly using a relative path for contracts pre-award page
// Background image is now referenced directly via public path, no import needed
// Import Chatbots

// Import page-specific CSS
import "../../../common/css/pages/00425-contracts-pre-award/00425-pages-style.css";
// TODO: Import 0425-specific modal handlers/system if needed

const ContractsPreAwardPageComponent = () => {
  // Renamed component
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ContractsPreAwardPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[ContractsPreAwardPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[ContractsPreAwardPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[ContractsPreAwardPage DEBUG] Settings applied."); // DO NOT CALL
        console.log(
          "[ContractsPreAwardPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[ContractsPreAwardPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[ContractsPreAwardPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[ContractsPreAwardPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[ContractsPreAwardPage DEBUG] Error Message:",
          error?.message
        ); // Updated log
        console.error(
          "[ContractsPreAwardPage DEBUG] Error Stack:",
          error?.stack
        ); // Updated log
      }
    };

    console.log("[ContractsPreAwardPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[ContractsPreAwardPage DEBUG] Called init() function."); // Updated log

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
    setCurrentState(newState);
  };

  // Placeholder for modal click handler
  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 0425 modal:", modalTarget); // Updated log
    // Add logic to handle 0425 modals later
  };

  // Logout handler
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Inline style for background image
  const pageBackgroundStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    zIndex: -1, // Ensure it's behind content
  };

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath('00425.png');

  return (
    <div
      className="contracts-pre-award-page page-background"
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
          <div className="A-0425-navigation-container">
            {" "}
            {/* Updated class */}
            <div className="A-0425-nav-row">
              {" "}
              {/* Updated class */}
              {/* Updated State Buttons */}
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
            <button className="nav-button primary">Contracts Pre-Award</button>{" "}
            {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`A-0425-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Updated Action Buttons (Placeholders) */}
            {currentState === "agents" && (
              <>
                {/* Placeholder buttons for Agents state */}
                <button
                  type="button"
                  className="A-0425-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction1")}
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0425-modal-trigger-button" // Updated class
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
                  className="A-0425-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction1")}
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0425-modal-trigger-button" // Updated class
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
                className="A-0425-modal-trigger-button" // Updated class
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
        className="A-2400-logout-button" // Use template style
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

      {/* Chatbot Container - Renders based on currentState */}
      <div id="chatbot-container">
        {/* Pass pageId and correct state prop */}
        {currentState === "workspace" && <ContractsPreAwardWorkspaceChatbot pageId="0425-contracts-pre-award" state="workspace" />}
        {/* Note: The state for upsert seems to be 'upserts' in this file, pass 'upsert' as state prop */}
        {currentState === "upserts" && <ContractsPreAwardUpsertChatbot pageId="0425-contracts-pre-award" state="upsert" />}
        {/* Pass 'agent' as state prop */}
        {currentState === "agents" && <ContractsPreAwardAgentChatbot pageId="0425-contracts-pre-award" state="agent" />}
      </div>

      {/* Modal container */}
      <div id="A-0425-modal-container" className="modal-container-root">
        {" "}
        {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 0425 system */}
      </div>
    </div>
  );
};

// Export the component as default
export default ContractsPreAwardPageComponent;
