/**
 * Sales Page Component - Based on 2400-safety structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
import { useModal } from '@components/modal/hooks/00170-useModal'; // Import useModal using alias

// Import the default background image directly using a relative path for sales page
// Background image is now referenced directly via public path, no import needed
// Import CSS
import "../../../common/css/pages/00875-sales/00875-pages-style.css"; // Added CSS import
// Import chatbot components (assuming standard naming convention)

const SalesPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title
  useEffect(() => {
    document.title = "Sales Page";
  }, []);
 // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[SalesPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[SalesPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[SalesPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log("[SalesPage DEBUG] Settings applied."); // Updated log
        console.log(
          "[SalesPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[SalesPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[SalesPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[SalesPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[SalesPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[SalesPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[SalesPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[SalesPage DEBUG] Called init() function."); // Updated log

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
    // Toggle logic: if clicking the same button, deactivate; otherwise, activate new state.
    setCurrentState(prevState => prevState === newState ? null : newState);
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
  const backgroundImagePath = getThemedImagePath('00875.png');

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
      className="sales-page page-background page-0875"
      style={pageBackgroundStyle}
    >
      {/* Removed Background0875 component */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0875-navigation-container"> {/* Updated class name */}
            <div className="A-0875-nav-row"> {/* Updated class name */}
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
            <button className="nav-button primary">Sales</button> {/* Updated title */}
          </div>

          {/* Button container */}
          <div
            className={`A-0875-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class name
          >
            {/* Action buttons matching structure - Using placeholder modal keys */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0875-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("SalesUpsertUrlModal", { triggerPage: 'Sales' }) // Placeholder modal_key
                  }
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0875-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("SalesUpsertPdfModal", { triggerPage: 'Sales' }) // Placeholder modal_key
                  }
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                {/* Placeholder buttons for Sales Agents state */}
                <button
                  type="button"
                  className="A-0875-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("SalesAgentAction1Modal", { triggerPage: 'Sales' }) // Placeholder modal_key
                  }
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0875-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("SalesAgentAction2Modal", { triggerPage: 'Sales' }) // Placeholder modal_key
                  }
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0875-modal-trigger-button" // Updated class name
                onClick={() => openModal("developmentModal", { triggerPage: 'Sales' })} // Re-using developmentModal for now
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
        className="A-0875-logout-button" // Updated class name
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
      {/* Modal container removed - handled by ModalProvider */}
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}

      {/* Conditionally Render Chatbots based on state */}
      <div className="chatbot-container">
        {currentState === "workspace" && <WorkspaceChatbot />}
        {currentState === "upsert" && <UpsertChatbot />}
        {currentState === "agents" && <AgentChatbot />}
      </div>

    </div> 
  );
};

// Export the component as default
export default SalesPageComponent;
