/**
 * Ethics Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
// Import Chatbots
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import page-specific CSS
import "../../../common/css/pages/01100-ethics/01100-pages-style.css";
// TODO: Import 1100-ethics specific modal handlers/system if needed

const EthicsPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect to set page title and reset state on mount
  useEffect(() => {
    console.log("[EthicsPageComponent] Component mounting - setting title and resetting state");
    document.title = "Ethics Page";
    
    // Reset state when component mounts (ensures clean state on navigation)
    setCurrentState(null);
    setIsButtonContainerVisible(false);
    
    // Cleanup function to reset title when component unmounts
    return () => {
      console.log("[EthicsPageComponent] Component unmounting");
    };
  }, []); // Empty dependency array ensures this runs only on mount/unmount

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[EthicsPage DEBUG] useEffect init started.");
      try {
        console.log("[EthicsPage DEBUG] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[EthicsPage DEBUG] AFTER settingsManager.initialize()");
        console.log("[EthicsPage DEBUG] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[EthicsPage DEBUG] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error("[EthicsPage DEBUG] Error during settings initialization:", error);
        console.error("[EthicsPage DEBUG] Error Name:", error?.name);
        console.error("[EthicsPage DEBUG] Error Message:", error?.message);
        console.error("[EthicsPage DEBUG] Error Stack:", error?.stack);
      }
    };
    console.log("[EthicsPage DEBUG] Calling init() function...");
    init();
    console.log("[EthicsPage DEBUG] Called init() function.");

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
    console.log("TODO: Open 1100 Ethics modal:", modalTarget);
    // Add logic to handle 1100 modals later
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  const backgroundImagePath = getThemedImagePath('01100.png');

  return (
    <div
      className="ethics-page page-background"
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
          <div className="A-1100-navigation-container">
            <div className="A-1100-nav-row">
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
            {/* Page Title */}
            <button className="nav-button primary">Ethics</button>
          </div>

          {/* Button container */}
          <div
            className={`A-1100-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-1100-modal-trigger-button"
                  onClick={() => handleModalClick("A-1100-01-01-modal-upsert-url")}
                  data-modal-target="A-1100-01-01-modal-upsert-url"
                >
                  Upsert URL {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1100-modal-trigger-button"
                  onClick={() => handleModalClick("A-1100-01-02-modal-upsert-pdf")}
                  data-modal-target="A-1100-01-02-modal-upsert-pdf"
                >
                  Upsert PDF {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-1100-modal-trigger-button"
                  onClick={() => handleModalClick("A-1100-03-01-modal-minutes-compile")}
                  data-modal-target="A-1100-03-01-modal-minutes-compile"
                >
                  Compile Minutes {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1100-modal-trigger-button"
                  onClick={() => handleModalClick("A-1100-03-02-modal-method-statmt")}
                  data-modal-target="A-1100-03-02-modal-method-statmt"
                >
                  Method Statement {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1100-modal-trigger-button"
                  onClick={() => handleModalClick("A-1100-03-03-modal-risk-assess")}
                  data-modal-target="A-1100-03-03-modal-risk-assess"
                >
                  Risk Assessment {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-1100-modal-trigger-button"
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                Open Development Modal {/* Updated title */}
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
        {currentState === "workspace" && <EthicsWorkspaceChatbot />}
        {currentState === "upsert" && <EthicsUpsertChatbot />}
        {currentState === "agents" && <EthicsAgentChatbot />}
      </div>

      {/* Modal container */}
      <div id="A-1100-modal-container" className="modal-container-root">
        {/* TODO: Implement modal rendering based on 1100 system */}
      </div>

      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div>
  );
};

// Export the component as default
export default EthicsPageComponent;
