/**
 * Chemical Engineering Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import Hybrid Chatbot Wrapper
import HybridChatbotWrapper from "@components/chatbots/hybrid/HybridChatbotWrapper";
// Import the default background image directly using a relative path for chemical engineering page
// Background image is now referenced directly via public path, no import needed
// Import Chatbots
// TODO: Import 0835-chemical-engineering specific modal handlers/system if needed

// Import page-specific CSS
import "../../../common/css/pages/00835-chemical-engineering/00835-pages-style.css"; // Added CSS import

const ChemicalEngineeringPageComponent = () => { // Renamed component
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ChemicalEngineeringPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[ChemicalEngineeringPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[ChemicalEngineeringPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[ChemicalEngineeringPage DEBUG] Settings applied."); // Updated log
        console.log(
          "[ChemicalEngineeringPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[ChemicalEngineeringPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[ChemicalEngineeringPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[ChemicalEngineeringPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[ChemicalEngineeringPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[ChemicalEngineeringPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[ChemicalEngineeringPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[ChemicalEngineeringPage DEBUG] Called init() function."); // Updated log)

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
    console.log("TODO: Open 0835 Chemical Engineering modal:", modalTarget); // Updated log
    // Add logic to handle 0835 modals later
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  const backgroundImagePath = getThemedImagePath('00835.png');

  return (
    // Updated class name
    <div
      className="chemical-engineering-page page-background"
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
      {/* Updated component */}
      {/* Removed Background0835 component */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          {/* Updated class name */}
          <div className="A-0835-navigation-container">
            {/* Updated class name */}
            <div className="A-0835-nav-row">
              {/* State buttons */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                {/* Renamed as requested */}
                Agents
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
              >
                {/* Renamed as requested */}
                Upsert
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                {/* Renamed as requested */}
                Workspace
              </button>
            </div>
            {/* Updated text */}
            <button className="nav-button primary">Chemical Engineering</button>
          </div>

          {/* Button container */}
          {/* Updated class name */}
          <div
            className={`A-0835-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0835-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0835-01-01-modal-upsert-url")
                  }
                  data-modal-target="A-0835-0835-01-01-modal-upsert-url"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0835-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0835-01-02-modal-upsert-pdf")
                  }
                  data-modal-target="A-0835-0835-01-02-modal-upsert-pdf"
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0835-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0835-03-01-modal-minutes-compile")
                  }
                  data-modal-target="A-0835-0835-03-01-modal-minutes-compile"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0835-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0835-03-02-modal-method-statmt")
                  }
                  data-modal-target="A-0835-0835-03-02-modal-method-statmt"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0835-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0835-03-03-modal-risk-assess")
                  }
                  data-modal-target="A-0835-0835-03-03-modal-risk-assess"
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0835-modal-trigger-button"
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                To be customised
              </button>
            )}
          </div>
        </div> {/* Close main-content */}
      </div> {/* Close content-wrapper */}
      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
      {/* Logout Button */}
      {/* Use template style */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-2400-logout-button"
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

      {/* Chatbot Container - Using hybrid wrapper */}
      <div className="chatbot-container">
        {currentState && (
          <HybridChatbotWrapper
            pageId="0835-chemical-engineering"
            disciplineCode="0835"
            userId={window.currentUserId || "guest"}
            chatType={currentState}
            title={`Chemical Engineering ${currentState.charAt(0).toUpperCase() + currentState.slice(1)} Chat`}
          />
        )}
      </div>

      {/* Modal container */}
      {/* Updated ID */}
      <div id="A-0835-modal-container" className="modal-container-root">
        {/* TODO: Implement modal rendering based on 0835 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component
// Updated export name
// Export the component as default
export default ChemicalEngineeringPageComponent;
