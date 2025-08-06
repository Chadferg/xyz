/**
 * Director HSE Page Component - Based on 0884-1 structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import the default background image directly using a relative path for director hse page
// Background image is now referenced directly via public path, no import needed
// Import Chatbots
// Import CSS
import "../../../common/css/pages/00885-director-hse/00885-pages-style.css";
// TODO: Import 0885-director-hse specific modal handlers/system if needed

const DirectorHSEPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title
  useEffect(() => {
    document.title = "Director HSE Page";
  }, []);
 // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[DirectorHSEPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[DirectorHSEPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[DirectorHSEPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[DirectorHSEPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DirectorHSEPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[DirectorHSEPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[DirectorHSEPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[DirectorHSEPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[DirectorHSEPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[DirectorHSEPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[DirectorHSEPage DEBUG] Called init() function."); // Updated log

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
    console.log("TODO: Open 0885 Director HSE modal:", modalTarget); // Updated log
    // Add logic to handle 0885 modals later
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
  const backgroundImagePath = getThemedImagePath('00885.png');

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
      className="director-hse-page page-background"
      style={pageBackgroundStyle}
    >
      {/* Removed Background0885 component */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0885-navigation-container"> {/* Updated class */}
            <div className="A-0885-nav-row"> {/* Updated class */}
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
            <button className="nav-button primary">Director HSE</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`A-0885-button-container ${isButtonContainerVisible ? "visible" : ""}`} /* Updated class */
          >
            {/* Action buttons */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0885-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0885-01-01-modal-upsert-url") /* Updated target */
                  }
                  data-modal-target="A-0885-01-01-modal-upsert-url" /* Updated target */
                >
                  To be customised {/* Updated title as requested */}
                </button>
                <button
                  type="button"
                  className="A-0885-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0885-01-02-modal-upsert-pdf") /* Updated target */
                  }
                  data-modal-target="A-0885-01-02-modal-upsert-pdf" /* Updated target */
                >
                  To be customised {/* Updated title as requested */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0885-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0885-03-01-modal-minutes-compile") /* Updated target */
                  }
                  data-modal-target="A-0885-03-01-modal-minutes-compile" /* Updated target */
                >
                  To be customised {/* Updated title as requested */}
                </button>
                <button
                  type="button"
                  className="A-0885-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0885-03-02-modal-method-statmt") /* Updated target */
                  }
                  data-modal-target="A-0885-03-02-modal-method-statmt" /* Updated target */
                >
                  To be customised {/* Updated title as requested */}
                </button>
                <button
                  type="button"
                  className="A-0885-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0885-03-03-modal-risk-assess") /* Updated target */
                  }
                  data-modal-target="A-0885-03-03-modal-risk-assess" /* Updated target */
                >
                  To be customised {/* Updated title as requested */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0885-modal-trigger-button" /* Updated class */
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
        className="A-0885-logout-button"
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
        {currentState === "workspace" && <DirectorHSEWorkspaceChatbot />}
        {currentState === "upsert" && <DirectorHSEUpsertChatbot />}
        {currentState === "agents" && <DirectorHSEAgentChatbot />}
      </div>

      {/* Modal container */}
      <div id="A-0885-modal-container" className="modal-container-root"> {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 0885 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default DirectorHSEPageComponent;
