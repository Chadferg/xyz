/**
 * Health Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import CSS
import "../../../common/css/pages/01400-health/01400-pages-style.css"; // Added CSS import
// Import Chatbots
import ChatbotBase from "@components/chatbots/base/ChatbotBase.js";
// TODO: Import 1400-health specific modal handlers/system if needed

const HealthPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title
  useEffect(() => {
    document.title = "Health Page";
  }, []);
 // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[HealthPage DEBUG] useEffect init started.");
      try {
        console.log("[HealthPage DEBUG] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[HealthPage DEBUG] AFTER settingsManager.initialize()");
        console.log("[HealthPage DEBUG] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[HealthPage DEBUG] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error(
          "[HealthPage DEBUG] Error during settings initialization:",
          error
        );
        console.error("[HealthPage DEBUG] Error Name:", error?.name);
        console.error("[HealthPage DEBUG] Error Message:", error?.message);
        console.error("[HealthPage DEBUG] Error Stack:", error?.stack);
      }
    };
    console.log("[HealthPage DEBUG] Calling init() function...");
    init();
    console.log("[HealthPage DEBUG] Called init() function.");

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
    console.log("TODO: Open 1400 Health modal:", modalTarget);
    // Add logic to handle 1400 modals later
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
  const backgroundImagePath = getThemedImagePath('01400.png');

  return (
    <div
      className="health-page page-background"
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
          <div className="A-1400-navigation-container">
            <div className="A-1400-nav-row">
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
            <button className="nav-button primary">Health</button>
          </div>

          <div
            className={`A-1400-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {currentState === "upsert" ? (
              <React.Fragment>
                <button
                  type="button"
                  className="A-1400-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1400-01-01-modal-upsert-url")
                  }
                  data-modal-target="A-1400-01-01-modal-upsert-url"
                >
                  Upsert URL {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1400-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1400-01-02-modal-upsert-pdf")
                  }
                  data-modal-target="A-1400-01-02-modal-upsert-pdf"
                >
                  Upsert PDF {/* Updated title */}
                </button>
              </React.Fragment>
            ) : null}
            {currentState === "agents" ? (
              <React.Fragment>
                <button
                  type="button"
                  className="A-1400-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1400-03-01-modal-minutes-compile")
                  }
                  data-modal-target="A-1400-03-01-modal-minutes-compile"
                >
                  Compile Minutes {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1400-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1400-03-02-modal-method-statmt")
                  }
                  data-modal-target="A-1400-03-02-modal-method-statmt"
                >
                  Method Statement {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1400-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1400-03-03-modal-risk-assess")
                  }
                  data-modal-target="A-1400-03-03-modal-risk-assess"
                >
                  Risk Assessment {/* Updated title */}
                </button>
              </React.Fragment>
            ) : null}
            {currentState === "workspace" ? (
              <React.Fragment>
                <button
                  type="button"
                  className="A-1400-modal-trigger-button"
                  onClick={() => handleModalClick("developmentModal")}
                  data-modal-target="developmentModal"
                >
                  Open Development Modal {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1400-modal-trigger-button"
                  onClick={() => window.location.hash = '/inspections'}
                  data-modal-target="inspectionsModal"
                >
                  Inspections Management {/* Updated title */}
                </button>
              </React.Fragment>
            ) : null}
          </div>
        </div>
      </div>
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-1400-logout-button"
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
        {/* Use ChatbotBase for all states */}
        {currentState && (
          <ChatbotBase 
            pageId="01400-health"
            disciplineCode="01400"
            userId="user-placeholder" // TODO: Replace with actual user ID from auth context
            chatType={
              currentState === "agents" ? "agent" :
              currentState === "upsert" ? "upsert" :
              currentState === "workspace" ? "workspace" : "document"
            }
          />
        )}
      </div>

      <div id="A-1400-modal-container" className="modal-container-root">
        {/* TODO: Implement modal rendering based on 1400 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div>
  ); // Ensure return statement parenthesis is closed
}; // Ensure component function brace is closed

// Export the component as default
export default HealthPageComponent;
