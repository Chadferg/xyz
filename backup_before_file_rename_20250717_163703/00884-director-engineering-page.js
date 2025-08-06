/**
 * Director Engineering Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
// Import the default background image directly using a relative path for director engineering page
// Background image is now referenced directly via public path, no import needed
// Import Chatbots
// Import CSS
import "../../../common/css/pages/00884-director-engineering/00884-pages-style.css";
// TODO: Import 0884-director-engineering specific modal handlers/system if needed

const DirectorEngineeringPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[DirectorEngineeringPage DEBUG] useEffect init started.");
      try {
        console.log(
          "[DirectorEngineeringPage DEBUG] BEFORE settingsManager.initialize()"
        );
        await settingsManager.initialize();
        console.log(
          "[DirectorEngineeringPage DEBUG] AFTER settingsManager.initialize()"
        );
        console.log(
          "[DirectorEngineeringPage DEBUG] BEFORE setIsSettingsInitialized(true)"
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DirectorEngineeringPage DEBUG] AFTER setIsSettingsInitialized(true)"
        );
      } catch (error) {
        console.error(
          "[DirectorEngineeringPage DEBUG] Error during settings initialization:",
          error
        );
        console.error("[DirectorEngineeringPage DEBUG] Error Name:", error?.name);
        console.error(
          "[DirectorEngineeringPage DEBUG] Error Message:",
          error?.message
        );
        console.error("[DirectorEngineeringPage DEBUG] Error Stack:", error?.stack);
      }
    };
    console.log("[DirectorEngineeringPage DEBUG] Calling init() function...");
    init();
    console.log("[DirectorEngineeringPage DEBUG] Called init() function.");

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
    console.log("TODO: Open 0884 Director Engineering modal:", modalTarget);
    // Add logic to handle 0884 modals later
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
  const backgroundImagePath = getThemedImagePath('00884.png');

  // Inline style for background image
  const pageBackgroundStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    backgroundImage: `url(${backgroundImagePath})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center bottom',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    minHeight: '100vh',
    width: '100%',
    zIndex: -1, // Ensure it's behind content
  };

  return (
    <div
      className="director-engineering-page page-background"
      style={pageBackgroundStyle}
    >
      {/* Removed Background0884 component */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0884-navigation-container"> {/* Updated class */}
            <div className="A-0884-nav-row"> {/* Updated class */}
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
            <button className="nav-button primary">Director Engineering</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`A-0884-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0884-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0884-01-01-modal-upsert-url") /* Updated target */
                  }
                  data-modal-target="A-0884-01-01-modal-upsert-url"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0884-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0884-01-02-modal-upsert-pdf") /* Updated target */
                  }
                  data-modal-target="A-0884-01-02-modal-upsert-pdf"
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0884-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0884-03-01-modal-minutes-compile") /* Updated target */
                  }
                  data-modal-target="A-0884-03-01-modal-minutes-compile"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0884-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0884-03-02-modal-method-statmt") /* Updated target */
                  }
                  data-modal-target="A-0884-03-02-modal-method-statmt"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0884-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0884-03-03-modal-risk-assess") /* Updated target */
                  }
                  data-modal-target="A-0884-03-03-modal-risk-assess"
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0884-modal-trigger-button"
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
        className="A-0884-logout-button"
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
        {currentState === "workspace" && <DirectorEngineeringWorkspaceChatbot />}
        {currentState === "upsert" && <DirectorEngineeringUpsertChatbot />}
        {currentState === "agents" && <DirectorEngineeringAgentChatbot />}
      </div>

      {/* Modal container */}
      <div id="A-0884-modal-container" className="modal-container-root"> {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 0884 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default DirectorEngineeringPageComponent;
