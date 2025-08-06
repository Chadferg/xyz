/**
 * Finance Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import the background image directly
// Import CSS
import "../../../common/css/pages/01200-finance/01200-pages-style.css"; // Corrected CSS import path
// Import Chatbots
// TODO: Import 1200-finance specific modal handlers/system if needed

const FinancePageComponent = () => { // Renamed component
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect to set page title and reset state on mount
  useEffect(() => {
    console.log("[FinancePageComponent] Component mounting - setting title and resetting state");
    document.title = "Finance Page";
    
    // Reset state when component mounts (ensures clean state on navigation)
    setCurrentState(null);
    setIsButtonContainerVisible(false);
    
    // Cleanup function to reset title when component unmounts
    return () => {
      console.log("[FinancePageComponent] Component unmounting");
    };
  }, []); // Empty dependency array ensures this runs only on mount/unmount

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[FinancePage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[FinancePage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[FinancePage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[FinancePage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[FinancePage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[FinancePage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[FinancePage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[FinancePage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[FinancePage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[FinancePage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[FinancePage DEBUG] Called init() function."); // Updated log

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
    console.log("TODO: Open 1200 Finance modal:", modalTarget); // Updated log
    // Add logic to handle 1200 modals later
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  const backgroundImagePath = getThemedImagePath('01200.png');

  return (
    <div
      className="finance-page page-background" // Updated class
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
          <div className="A-1200-navigation-container"> {/* Updated class */}
            <div className="A-1200-nav-row"> {/* Updated class */}
              {/* State buttons as requested */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents {/* Renamed button */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
              >
                Upsert {/* Renamed button */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace {/* Renamed button */}
              </button>
            </div>
            <button className="nav-button primary">Finance</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={isButtonContainerVisible ? "A-1200-button-container visible" : "A-1200-button-container"}
          >
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-01-01-modal-upsert-url")
                  }
                  data-modal-target="A-1200-01-01-modal-upsert-url"
                >
                  Upsert URL {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-01-02-modal-upsert-pdf")
                  }
                  data-modal-target="A-1200-01-02-modal-upsert-pdf"
                >
                  Upsert PDF {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-03-01-modal-minutes-compile")
                  }
                  data-modal-target="A-1200-03-01-modal-minutes-compile"
                >
                  Compile Minutes {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-03-02-modal-method-statmt")
                  }
                  data-modal-target="A-1200-03-02-modal-method-statmt"
                >
                  Method Statement {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-03-03-modal-risk-assess")
                  }
                  data-modal-target="A-1200-03-03-modal-risk-assess"
                >
                  Risk Assessment {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-1200-modal-trigger-button"
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                Open Development Modal {/* Updated title */}
              </button>
            )}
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
      {/* Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-1200-logout-button"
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
        {currentState === "workspace" && <FlowiseChatbot120001 />}
        {currentState === "upsert" && <FlowiseChatbot120002 />}
        {currentState === "agents" && <FlowiseChatbot120003 />}
      </div>

      {/* Modal container */}
      <div id="A-1200-modal-container" className="modal-container-root">
        {/* TODO: Implement modal rendering based on 1200 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div>
  );
};

// Export the component as default
export default FinancePageComponent;
