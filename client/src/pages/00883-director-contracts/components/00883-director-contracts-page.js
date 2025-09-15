/**
 * Director Contracts Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import the default background image directly using a relative path for director contracts page
// Background image is now referenced directly via public path, no import needed
// Import Chatbots
import DirectorContractsWorkspaceChatbot from './0883-DirectorContractsWorkspaceChatbot.js';
import DirectorContractsUpsertChatbot from './0883-DirectorContractsUpsertChatbot.js';
import DirectorContractsAgentChatbot from './0883-DirectorContractsAgentChatbot.js';
// Import CSS
import "../../../common/css/pages/00883-director-contracts/00883-pages-style.css";
// TODO: Import 0883-director-contracts specific modal handlers/system if needed

const DirectorContractsPageComponent = () => { // Updated component name
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[DirectorContractsPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[DirectorContractsPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[DirectorContractsPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[DirectorContractsPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DirectorContractsPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[DirectorContractsPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[DirectorContractsPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[DirectorContractsPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[DirectorContractsPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[DirectorContractsPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[DirectorContractsPage DEBUG] Called init() function."); // Updated log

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
    console.log("TODO: Open 0883 Director Contracts modal:", modalTarget); // Updated log
    // Add logic to handle 0883 modals later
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
  const backgroundImagePath = getThemedImagePath('00883.png');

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
    backgroundAttachment: 'fixed', // Added for consistency
    minHeight: '100vh', // Added for consistency
    width: '100%', // Added for consistency
    zIndex: -1, // Ensure it's behind content
  };

  return (
    <div
      className="director-contracts-page page-background"
      style={pageBackgroundStyle}
    >
      {/* Removed Background0883 component */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0883-navigation-container"> {/* Updated class */}
            <div className="A-0883-nav-row"> {/* Updated class */}
              {/* State buttons matching 2075 */}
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
            <button className="nav-button primary">Director Contracts</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`A-0883-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Action buttons matching 2075 structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0883-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0883-01-01-modal-upsert-url")
                  }
                  data-modal-target="A-0883-01-01-modal-upsert-url"
                >
                  To be customised {/* Updated title as requested */}
                </button>
                <button
                  type="button"
                  className="A-0883-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0883-01-02-modal-upsert-pdf")
                  }
                  data-modal-target="A-0883-01-02-modal-upsert-pdf"
                >
                  To be customised {/* Updated title as requested */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0883-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0883-03-01-modal-minutes-compile")
                  }
                  data-modal-target="A-0883-03-01-modal-minutes-compile"
                >
                  To be customised {/* Updated title as requested */}
                </button>
                <button
                  type="button"
                  className="A-0883-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0883-03-02-modal-method-statmt")
                  }
                  data-modal-target="A-0883-03-02-modal-method-statmt"
                >
                  To be customised {/* Updated title as requested */}
                </button>
                <button
                  type="button"
                  className="A-0883-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0883-03-03-modal-risk-assess")
                  }
                  data-modal-target="A-0883-03-03-modal-risk-assess"
                >
                  To be customised {/* Updated title as requested */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0883-modal-trigger-button"
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                To be customised {/* Updated title as requested */}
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
        className="A-0883-logout-button"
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
        {currentState === "workspace" && <DirectorContractsWorkspaceChatbot />}
        {currentState === "upsert" && <DirectorContractsUpsertChatbot />}
        {currentState === "agents" && <DirectorContractsAgentChatbot />}
      </div>

      {/* Modal container */}
      <div id="A-0883-modal-container" className="modal-container-root"> {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 0883 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default DirectorContractsPageComponent;
