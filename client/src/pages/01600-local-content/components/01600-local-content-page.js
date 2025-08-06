/**
 * Local Content Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import CSS
import "../../../common/css/pages/01600-local-content/01600-pages-style.css"; // Added CSS import
// Import Chatbots
// TODO: Import 1600-local-content specific modal handlers/system if needed

const LocalContentPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[LocalContentPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[LocalContentPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[LocalContentPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[LocalContentPage DEBUG] Settings applied."); // DO NOT CALL
        console.log(
          "[LocalContentPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[LocalContentPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[LocalContentPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[LocalContentPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[LocalContentPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[LocalContentPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[LocalContentPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[LocalContentPage DEBUG] Called init() function."); // Updated log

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
    console.log("TODO: Open 1600 Local Content modal:", modalTarget); // Updated log
    // Add logic to handle 1600 modals later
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
  const backgroundImagePath = getThemedImagePath('01600.png');

  return (
    <div
      className="local-content-page page-background"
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
          <div className="A-1600-navigation-container">
            <div className="A-1600-nav-row">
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
            <button className="nav-button primary">Local Content</button>
          </div>

          {/* Button container */}
          <div
            className={`A-1600-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-1600-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1600-01-01-modal-upsert-url")
                  }
                  data-modal-target="A-1600-01-01-modal-upsert-url"
                >
                  Upsert URL {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1600-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1600-01-02-modal-upsert-pdf")
                  }
                  data-modal-target="A-1600-01-02-modal-upsert-pdf"
                >
                  Upsert PDF {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-1600-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1600-03-01-modal-minutes-compile")
                  }
                  data-modal-target="A-1600-03-01-modal-minutes-compile"
                >
                  Compile Minutes {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1600-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1600-03-02-modal-method-statmt")
                  }
                  data-modal-target="A-1600-03-02-modal-method-statmt"
                >
                  Method Statement {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1600-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1600-03-03-modal-risk-assess")
                  }
                  data-modal-target="A-1600-03-03-modal-risk-assess"
                >
                  Risk Assessment {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-1600-modal-trigger-button"
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                Open Development Modal {/* Updated title */}
              </button>
            )}
          </div>
        </div>
      </div>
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
        className="A-1600-logout-button"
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
        {currentState === "workspace" && <FlowiseChatbot160001 />}
        {currentState === "upsert" && <FlowiseChatbot160002 />}
        {currentState === "agents" && <FlowiseChatbot160003 />}
      </div>

      {/* Modal container */}
      <div id="A-1600-modal-container" className="modal-container-root">
        {/* TODO: Implement modal rendering based on 1600 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div>
  );
};

// Export the component as default
export default LocalContentPageComponent;
