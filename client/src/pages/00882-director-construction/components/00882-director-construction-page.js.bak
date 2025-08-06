/**
 * Director Construction Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import the default background image directly using a relative path for director construction page
// Background image is now referenced directly via public path, no import needed
// Import ChatbotBase
import ChatbotBase from "@components/chatbots/base/ChatbotBase";
// Import CSS
import "../../../common/css/pages/00882-director-construction/00882-pages-style.css";
// TODO: Import 0882-director-construction specific modal handlers/system if needed

const DirectorConstructionPageComponent = () => { // Updated component name
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[DirectorConstructionPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[DirectorConstructionPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[DirectorConstructionPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[DirectorConstructionPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DirectorConstructionPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[DirectorConstructionPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[DirectorConstructionPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[DirectorConstructionPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[DirectorConstructionPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[DirectorConstructionPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[DirectorConstructionPage DEBUG] Called init() function."); // Updated log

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
    console.log("TODO: Open 0882 Director Construction modal:", modalTarget); // Updated log
    // Add logic to handle 0882 modals later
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
  const backgroundImagePath = getThemedImagePath('00882.png');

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
      className="director-construction-page page-background"
      style={pageBackgroundStyle}
    >
      {/* Removed Background0882 component */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0882-navigation-container">
            <div className="A-0882-nav-row">
              {/* State buttons */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents {/* Renamed */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
              >
                Upsert {/* Renamed */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace {/* Renamed */}
              </button>
            </div>
            <button className="nav-button primary">Director Construction</button>
          </div>

          {/* Button container */}
          <div
            className={`A-0882-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0882-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0882-01-01-modal-upsert-url")
                  }
                  data-modal-target="A-0882-01-01-modal-upsert-url"
                >
                  To be customised {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-0882-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0882-01-02-modal-upsert-pdf")
                  }
                  data-modal-target="A-0882-01-02-modal-upsert-pdf"
                >
                  To be customised {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0882-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0882-03-01-modal-minutes-compile")
                  }
                  data-modal-target="A-0882-03-01-modal-minutes-compile"
                >
                  To be customised {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-0882-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0882-03-02-modal-method-statmt")
                  }
                  data-modal-target="A-0882-03-02-modal-method-statmt"
                >
                  To be customised {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-0882-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0882-03-03-modal-risk-assess")
                  }
                  data-modal-target="A-0882-03-03-modal-risk-assess"
                >
                  To be customised {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0882-modal-trigger-button"
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                To be customised {/* Updated title */}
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
        className="A-0882-logout-button"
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

      {/* Chatbot Container - Using base ChatbotBase component */}
      <div id="chatbot-container">
        {currentState && (
          <ChatbotBase 
            pageId="0882-director-construction"
            disciplineCode="0882"
            userId={window.currentUser?.id || 'guest'}
            chatType={currentState === 'agents' ? 'agent' : 
                     currentState === 'upsert' ? 'upsert' : 'workspace'}
            title={`Director Construction ${currentState.charAt(0).toUpperCase() + currentState.slice(1)} Chat`}
          />
        )}
      </div>

      {/* Modal container */}
      <div id="A-0882-modal-container" className="modal-container-root">
        {/* TODO: Implement modal rendering based on 0882 system */}
      </div>
    </div>
  );
};

// Export the component as default
export default DirectorConstructionPageComponent;
