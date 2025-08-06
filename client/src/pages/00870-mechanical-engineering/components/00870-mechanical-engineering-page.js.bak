/**
 * Mechanical Engineering Page Component - Based on 1000-electrical structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import the default background image directly using a relative path for mechanical engineering page
// Background image is now referenced directly via public path, no import needed
// Import CSS
import "../../../common/css/pages/00870-mechanical-engineering/00870-pages-style.css"; // Added CSS import
// Import Chatbots
// TODO: Import 0870-mechanical-engineering specific modal handlers/system if needed

const MechanicalEngineeringPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[MechanicalEngineeringPage DEBUG] useEffect init started.");
      try {
        console.log(
          "[MechanicalEngineeringPage DEBUG] BEFORE settingsManager.initialize()"
        );
        await settingsManager.initialize();
        console.log(
          "[MechanicalEngineeringPage DEBUG] AFTER settingsManager.initialize()"
        );
        console.log("[MechanicalEngineeringPage DEBUG] Settings applied.");
        console.log(
          "[MechanicalEngineeringPage DEBUG] BEFORE setIsSettingsInitialized(true)"
        );
        setIsSettingsInitialized(true);
        console.log(
          "[MechanicalEngineeringPage DEBUG] AFTER setIsSettingsInitialized(true)"
        );
      } catch (error) {
        console.error(
          "[MechanicalEngineeringPage DEBUG] Error during settings initialization:",
          error
        );
        console.error("[MechanicalEngineeringPage DEBUG] Error Name:", error?.name);
        console.error(
          "[MechanicalEngineeringPage DEBUG] Error Message:",
          error?.message
        );
        console.error("[MechanicalEngineeringPage DEBUG] Error Stack:", error?.stack);
      }
    };
    console.log("[MechanicalEngineeringPage DEBUG] Calling init() function...");
    init();
    console.log("[MechanicalEngineeringPage DEBUG] Called init() function.");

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
    console.log("TODO: Open 0870 Mechanical Engineering modal:", modalTarget);
    // Add logic to handle 0870 modals later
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
  const backgroundImagePath = getThemedImagePath('00870.png');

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
      className="mechanical-engineering-page page-background"
      style={pageBackgroundStyle}
    >
      {/* Removed Background0870 component */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0870-navigation-container">
            <div className="A-0870-nav-row">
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
            <button className="nav-button primary">Mechanical Engineering</button>
          </div>

          {/* Button container */}
          <div
            className={`A-0870-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching 2075 structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0870-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0870-01-01-modal-upsert-url")
                  }
                  data-modal-target="A-0870-01-01-modal-upsert-url"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0870-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0870-01-02-modal-upsert-pdf")
                  }
                  data-modal-target="A-0870-01-02-modal-upsert-pdf"
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0870-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0870-03-01-modal-minutes-compile")
                  }
                  data-modal-target="A-0870-03-01-modal-minutes-compile"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0870-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0870-03-02-modal-method-statmt")
                  }
                  data-modal-target="A-0870-03-02-modal-method-statmt"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0870-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0870-03-03-modal-risk-assess")
                  }
                  data-modal-target="A-0870-03-03-modal-risk-assess"
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0870-modal-trigger-button"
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
        {/* Pass pageId and state props */}
        {currentState === "workspace" && <MechanicalEngineeringWorkspaceChatbot pageId="0870-mechanical-engineering" state="workspace" />}
        {currentState === "upsert" && <MechanicalEngineeringUpsertChatbot pageId="0870-mechanical-engineering" state="upsert" />}
        {currentState === "agents" && <MechanicalEngineeringAgentChatbot pageId="0870-mechanical-engineering" state="agent" />}
      </div>

      {/* Modal container */}
      <div id="A-0870-modal-container" className="modal-container-root">
        {/* TODO: Implement modal rendering based on 0870 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default MechanicalEngineeringPageComponent;
