/**
 * Director Project Page Component - Based on 0888 structure
 */

import React, { useState, useEffect } from "react";

import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
// Import Chatbots
// TODO: Import 0890-director-project specific modal handlers/system if needed

const DirectorProjectPageComponent = () => { // Updated component name
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[DirectorProjectPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[DirectorProjectPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[DirectorProjectPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        await settingsManager.applySettings();
        console.log("[DirectorProjectPage DEBUG] Settings applied."); // Updated log
        console.log(
          "[DirectorProjectPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DirectorProjectPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[DirectorProjectPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[DirectorProjectPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[DirectorProjectPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[DirectorProjectPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[DirectorProjectPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[DirectorProjectPage DEBUG] Called init() function."); // Updated log

    // TODO: Add Auth listener setup if needed for this page

    // Cleanup function
    return () => {
      // Cleanup logic if needed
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
    console.log("TODO: Open 0890 Director Project modal:", modalTarget); // Updated log
    // Add logic to handle 0890 modals later
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  return (
    <div className="director-project-page"> {/* Updated class */}
      {/* Background component removed as 0890-background.js is missing. */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0890-navigation-container"> {/* Updated class */}
            <div className="A-0890-nav-row"> {/* Updated class */}
              {/* State buttons */}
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
            <button className="nav-button primary">Director Project</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`A-0890-button-container ${isButtonContainerVisible ? "visible" : ""}`} /* Updated class */
          >
            {/* Action buttons */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0890-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0890-01-01-modal-upsert-url") /* Updated target */
                  }
                  data-modal-target="A-0890-01-01-modal-upsert-url" /* Updated target */
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0890-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0890-01-02-modal-upsert-pdf") /* Updated target */
                  }
                  data-modal-target="A-0890-01-02-modal-upsert-pdf" /* Updated target */
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0890-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0890-03-01-modal-minutes-compile") /* Updated target */
                  }
                  data-modal-target="A-0890-03-01-modal-minutes-compile" /* Updated target */
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0890-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0890-03-02-modal-method-statmt") /* Updated target */
                  }
                  data-modal-target="A-0890-03-02-modal-method-statmt" /* Updated target */
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0890-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0890-03-03-modal-risk-assess") /* Updated target */
                  }
                  data-modal-target="A-0890-03-03-modal-risk-assess" /* Updated target */
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0890-modal-trigger-button" /* Updated class */
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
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
        {currentState === "workspace" && <DirectorProjectWorkspaceChatbot />}
        {currentState === "upsert" && <DirectorProjectUpsertChatbot />}
        {currentState === "agents" && <DirectorProjectAgentChatbot />}
      </div>

      {/* Modal container */}
      <div id="A-0890-modal-container" className="modal-container-root"> {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 0890 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default DirectorProjectPageComponent;
