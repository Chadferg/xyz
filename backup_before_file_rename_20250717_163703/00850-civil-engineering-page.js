/**
 * Civil Engineering Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
import { useModal } from '@components/modal/hooks/00170-useModal.js'; // Corrected path
// Import the default background image directly using a relative path for civil engineering page
// Background image is now referenced directly via public path, no import needed

// Import the new chatbot components
// TODO: Import 0850-civil-engineering specific modal handlers/system if needed

// Import page-specific CSS
import "../../../common/css/pages/00850-civil-engineering/00850-pages-style.css"; // Added CSS import

const CivilEngineeringPageComponent = () => { // Updated component name
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[CivilEngineeringPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[CivilEngineeringPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[CivilEngineeringPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[CivilEngineeringPage DEBUG] Settings applied."); // Updated log
        console.log(
          "[CivilEngineeringPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[CivilEngineeringPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[CivilEngineeringPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[CivilEngineeringPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[CivilEngineeringPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[CivilEngineeringPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[CivilEngineeringPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[CivilEngineeringPage DEBUG] Called init() function."); // Updated log

    // TODO: Add Auth listener setup if needed for this page

    // Cleanup function
    return () => {
      // Cleanup logic if needed
      return null; // Explicitly return null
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
    console.log("TODO: Open 0850 Civil Engineering modal:", modalTarget); // Updated log
    // Add logic to handle 0850 modals later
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
  const backgroundImagePath = getThemedImagePath('00850.png');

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
      className="civil-engineering-page page-background"
      style={pageBackgroundStyle}
    >
      {/* Background Image Container - Removed */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0850-navigation-container">
            <div className="A-0850-nav-row">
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
            <button className="nav-button primary">Civil Engineering</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`A-0850-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching 2075 structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0850-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0850-01-01-modal-upsert-url") // Updated target
                  }
                  data-modal-target="A-0850-01-01-modal-upsert-url" // Updated target
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0850-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0850-01-02-modal-upsert-pdf") // Updated target
                  }
                  data-modal-target="A-0850-01-02-modal-upsert-pdf" // Updated target
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0850-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0850-03-01-modal-minutes-compile") // Updated target
                  }
                  data-modal-target="A-0850-03-01-modal-minutes-compile" // Updated target
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0850-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0850-03-02-modal-method-statmt") // Updated target
                  }
                  data-modal-target="A-0850-0850-03-02-modal-method-statmt" // Updated target
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0850-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0850-03-03-modal-risk-assess") // Updated target
                  }
                  data-modal-target="A-0850-0850-03-03-modal-risk-assess" // Updated target
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0850-modal-trigger-button"
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                To be customised
              </button>
            )}
          </div> {/* End Button container */}
        </div> {/* End main-content */}
      </div> {/* End content-wrapper */}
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
        {currentState === "workspace" && <CivilEngineeringWorkspaceChatbot pageId="0850-civil-engineering" state="workspace" />}
        {currentState === "upsert" && <CivilEngineeringUpsertChatbot pageId="0850-civil-engineering" state="upsert" />}
        {currentState === "agents" && <CivilEngineeringAgentChatbot pageId="0850-civil-engineering" state="agent" />}
      </div>

      {/* Modal container */}
      <div id="A-0850-modal-container" className="modal-container-root">
        {/* TODO: Implement modal rendering based on 0850 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div>
  );
};

// Export the component as default
export default CivilEngineeringPageComponent;
