console.log("[GovernancePage DEBUG] Top of 1300-governance-page.js file."); // Added log

/**
 * Governance Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Corrected import path for getThemedImagePath
// Import CSS
import "../../../common/css/pages/01300-governance/01300-pages-style.css"; // Added CSS import
// Import Chatbots
// TODO: Import 1300-governance specific modal handlers/system if needed

const GovernancePageComponent = () => { // Renamed component
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title
  useEffect(() => {
    document.title = "Governance Page";
  }, []);
 // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    console.log("[GovernancePage DEBUG] Component mounted. useEffect running."); // Added log
    const init = async () => {
      console.log("[GovernancePage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[GovernancePage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[GovernancePage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[GovernancePage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[GovernancePage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
        console.log("[GovernancePage DEBUG] Initialization complete."); // Added log
      } catch (error) {
        console.error(
          "[GovernancePage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[GovernancePage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[GovernancePage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[GovernancePage DEBUG] Error Stack:", error?.stack); // Updated log
        // Consider adding state to show an error message to the user
      }
    };
    console.log("[GovernancePage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[GovernancePage DEBUG] Called init() function."); // Updated log)

    // TODO: Add Auth listener setup if needed for this page

    // Cleanup function
    return () => {
      console.log("[GovernancePage DEBUG] Component unmounted. Cleanup running."); // Added log
      // Cleanup logic if needed
    };
  }, []); // Empty dependency array means this effect runs once on mount and cleans up on unmount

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
    console.log("TODO: Open 1300 Governance modal:", modalTarget); // Updated log
    // Add logic to handle 1300 modals later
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
  const backgroundImagePath = getThemedImagePath('01300.png');

  return (
    <div
      className="governance-page page-background" // Updated class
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
          <div className="A-1300-navigation-container"> {/* Updated class */}
            <div className="A-1300-nav-row"> {/* Updated class */}
              {/* State buttons */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents {/* Renamed */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
              >
                Upsert {/* Renamed */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace {/* Renamed */}
              </button>
            </div>
            <button className="nav-button primary">Governance</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`page-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Action buttons matching structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-1300-01-01-modal-upsert-url") // Updated target
                  }
                  data-modal-target="A-1300-01-01-modal-upsert-url" // Updated target
                >
                  Upsert URL {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-1300-01-02-modal-upsert-pdf") // Updated target
                  }
                  data-modal-target="A-1300-01-02-modal-upsert-pdf" // Updated target
                >
                  Upsert PDF {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-1300-03-01-modal-minutes-compile") // Updated target
                  }
                  data-modal-target="A-1300-03-01-modal-minutes-compile" // Updated target
                >
                  Compile Minutes {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-1300-03-02-modal-method-statmt") // Updated target
                  }
                  data-modal-target="A-1300-03-02-modal-method-statmt" // Updated target
                >
                  Method Statement {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-1300-03-03-modal-risk-assess") // Updated target
                  }
                  data-modal-target="A-1300-03-03-modal-risk-assess" // Updated target
                >
                  Risk Assessment {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="modal-trigger-button" // Updated class
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                Open Development Modal {/* Updated title */}
                </button>
            )}
          </div>
        </div>{" "}
        {/* Close main-content */}
      </div>{" "}
      {/* Close content-wrapper */}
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
        className="A-1300-logout-button" // Updated class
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
        {currentState === "workspace" && <FlowiseChatbot130001 />}
        {currentState === "upsert" && <FlowiseChatbot130002 />}
        {currentState === "agents" && <FlowiseChatbot130003 />}
      </div>

      {/* Modal container */}
      <div id="A-1300-modal-container" className="modal-container-root"> {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 1300 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default GovernancePageComponent;
