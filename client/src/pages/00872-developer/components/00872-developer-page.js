/**
 * Developer Page Component - Based on 0300-construction structure
/**
 * Developer Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import ChatbotBase
import ChatbotBase from "@components/chatbots/base/ChatbotBase.js";

// TODO: Import 0872-developer specific modal handlers/system if needed

// Import page-specific CSS
import "../../../common/css/pages/00872-developer/00872-pages-style.css"; // Added CSS import

const DeveloperPageComponent = () => { // Renamed component
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title
  useEffect(() => {
    document.title = "Developer Page";
  }, []);
 // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[DeveloperPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[DeveloperPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[DeveloperPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[DeveloperPage DEBUG] Settings applied."); // Updated log
        console.log(
          "[DeveloperPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DeveloperPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[DeveloperPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[DeveloperPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[DeveloperPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[DeveloperPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[DeveloperPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[DeveloperPage DEBUG] Called init() function."); // Updated log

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
    console.log("TODO: Open 0872 Developer modal:", modalTarget); // Updated log
    // Add logic to handle 0872 modals later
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
  const backgroundImagePath = getThemedImagePath('00872.png');

  return (
    <div
      className="developer-page page-background"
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
      {/* Removed Background0872 component */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0872-navigation-container"> {/* Updated class */}
            <div className="A-0872-nav-row"> {/* Updated class */}
              {/* State buttons matching 2075 */}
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
            <button className="nav-button primary">Developer</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`A-0872-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching 2075 structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0872-modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-0872-01-01-modal-upsert-url") // Updated target
                  }
                  data-modal-target="A-0872-01-01-modal-upsert-url" // Updated target
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0872-modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-0872-01-02-modal-upsert-pdf") // Updated target
                  }
                  data-modal-target="A-0872-01-02-modal-upsert-pdf" // Updated target
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0872-modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-0872-03-01-modal-minutes-compile") // Updated target
                  }
                  data-modal-target="A-0872-03-01-modal-minutes-compile" // Updated target
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0872-modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-0872-03-02-modal-method-statmt") // Updated target
                  }
                  data-modal-target="A-0872-03-02-modal-method-statmt" // Updated target
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0872-modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-0872-03-03-modal-risk-assess") // Updated target
                  }
                  data-modal-target="A-0872-03-03-modal-risk-assess" // Updated target
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0872-modal-trigger-button" // Updated class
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
          xmlns="http://www.w3.org/2000/svg" // Added xmlns attribute
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

        {/* Chatbot Container - Renders based on currentState */}
        <div id="chatbot-container">
          {/* Use ChatbotBase for all states */}
          {currentState && (
            <ChatbotBase 
              pageId="0872-developer"
              disciplineCode="developer"
              userId="dev-user" // TODO: Replace with actual user ID from auth context
              chatType={
                currentState === "agents" ? "agent" :
                currentState === "upsert" ? "upsert" :
                currentState === "workspace" ? "workspace" : "document"
              }
            />
          )}
        </div>

      {/* Modal container */}
      <div id="A-0872-modal-container" className="modal-container-root"> {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 0872 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div>
  );
};

// Export the component as default
export default DeveloperPageComponent;
